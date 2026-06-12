import { useState, useMemo, useEffect, useRef } from "react";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Calculator, DollarSign, ArrowRight, ChevronDown, List, RefreshCw, FileSpreadsheet, Users, Filter, Flag } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import * as XLSX from 'xlsx';
import type { FlexCandidate } from "@/lib/excel-parser";
import { calculateFlexCost, getSubscriptionCost } from "@/lib/pricing-estimator";
import { candidateMatchesM2S } from "@/lib/m2s-matching";

export interface M2SConfig {
  subscription: string;
  seats: number;
  pricePerSeat: number;
}

interface FlexCandidatesProps {
  candidates: FlexCandidate[];
  selectedCandidates: Record<string, boolean>;
  onSelectionChange: (selected: Record<string, boolean>) => void;
  hideFlex?: boolean;
  onHideFlexChange?: (hide: boolean) => void;
  m2sConfig: M2SConfig;
  onM2sConfigChange: (config: M2SConfig) => void;
  onM2sAssignmentsChange?: (assignments: Map<string, number>) => void;
  onFilteredSavingsChange?: (savings: number) => void;
  totalAssets: number; // Total subscription assets - M2S seats are consumed by these first
  nonFlexMatchingCount?: number; // Count of non-Flex assets whose subscription matches the M2S product family. Defaults to (totalAssets - candidates.length) for backward compatibility.
  usageByUserProduct?: Record<string, Record<string, { days: number, firstDate: string | null, lastDate: string | null }>>; // Full usage data for pivot report
}

export function FlexCandidates({ 
  candidates, 
  selectedCandidates, 
  onSelectionChange, 
  hideFlex = false, 
  onHideFlexChange,
  m2sConfig,
  onM2sConfigChange,
  onM2sAssignmentsChange,
  onFilteredSavingsChange,
  totalAssets,
  nonFlexMatchingCount,
  usageByUserProduct
}: FlexCandidatesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [threshold, setThreshold] = useState(1);
  const [flagFilter, setFlagFilter] = useState<Array<'green' | 'lightGreen' | 'orange' | 'none'>>([]);
  const flagFilterKey = flagFilter.slice().sort().join(',');
  const [productFilter, setProductFilter] = useState<string>("all");
  const [showM2SForm, setShowM2SForm] = useState(false);
  const [sortColumn, setSortColumn] = useState<'usage' | 'daysSpan' | 'flag' | 'flexCost' | 'firstActive' | 'lastActive' | 'optimization' | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (column: 'usage' | 'daysSpan' | 'flag' | 'flexCost' | 'firstActive' | 'lastActive' | 'optimization') => {
    if (sortColumn === column) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Number of whole days spanned between first and last active dates, inclusive
  // of both endpoints. Returns null if either date is missing or unparseable.
  const getDaysSpan = (firstUsageDate?: string, lastUsageDate?: string): number | null => {
    if (!firstUsageDate || !lastUsageDate) return null;
    const first = new Date(firstUsageDate).getTime();
    const last = new Date(lastUsageDate).getTime();
    if (isNaN(first) || isNaN(last)) return null;
    return Math.floor((last - first) / 86400000) + 1;
  };

  // Map Usage / Days (as a percentage) to a colored flag. Buckets are half-open
  // at the upper bound: <8% green, 8–16% light green, 16–23% orange, >=23% no flag.
  // Returns null when span is missing/zero or the candidate is at/above 23%.
  const getFlag = (
    daysUsed: number,
    span: number | null
  ): { color: string; label: string; pct: number } | null => {
    if (!span || span <= 0) return null;
    const pct = (daysUsed / span) * 100;
    if (pct < 8) return { color: 'text-green-600', label: 'Green', pct };
    if (pct < 16) return { color: 'text-blue-500', label: 'Blue', pct };
    if (pct < 23) return { color: 'text-red-500', label: 'Red', pct };
    return { color: 'text-red-900', label: 'High Risk', pct };
  };

  // Map a candidate to one of the flag bucket keys used by both the column
  // and the toolbar Flag filter. Mirrors the thresholds in `getFlag()`.
  const getFlagKey = (
    daysUsed: number,
    span: number | null
  ): 'green' | 'lightGreen' | 'orange' | 'none' => {
    if (!span || span <= 0) return 'none';
    const pct = (daysUsed / span) * 100;
    if (pct < 8) return 'green';
    if (pct < 16) return 'lightGreen';
    if (pct < 23) return 'orange';
    return 'none';
  };

  const parseProductNames = (productSummary: string): string[] => {
    return productSummary.split(',').map(part => part.replace(/\s*\(\d+d\)\s*/g, '').trim()).filter(Boolean);
  };

  const uniqueProducts = useMemo(() => {
    const products = new Set<string>();
    candidates.forEach(c => {
      if (c.product) {
        parseProductNames(c.product).forEach(name => products.add(name));
      }
    });
    return Array.from(products).sort();
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter(c => {
      if (!c.currentSubscription || c.currentSubscription === 'Unknown') return false;
      if (hideFlex) {
        const subLower = c.currentSubscription.toLowerCase();
        const productLower = c.product.toLowerCase();
        if (subLower.includes('flex') || subLower.includes('token') ||
            productLower.includes('flex') || productLower.includes('token')) {
          return false;
        }
      }
      if (productFilter !== "all") {
        const candidateProducts = parseProductNames(c.product);
        if (candidateProducts.length !== 1 || candidateProducts[0] !== productFilter) return false;
      }
      if (flagFilter.length > 0) {
        const span = getDaysSpan(c.firstUsageDate, c.lastUsageDate);
        if (!flagFilter.includes(getFlagKey(c.daysUsed, span))) return false;
      }
      return true;
    });
  }, [candidates, hideFlex, productFilter, flagFilterKey]);

  const displayCandidates = useMemo(() => {
    if (productFilter === "all") return filteredCandidates;
    return filteredCandidates.map(c => {
      const parts = c.product.split(',').map(p => p.trim());
      const match = parts.find(p => {
        const name = p.replace(/\s*\(\d+d\)\s*$/, '').trim();
        return name === productFilter;
      });
      if (match) {
        const daysMatch = match.match(/\((\d+)d\)$/);
        const days = daysMatch ? parseInt(daysMatch[1]) : c.daysUsed;
        return { ...c, product: `${productFilter} (${days}d)`, daysUsed: days };
      }
      return c;
    }).sort((a, b) => a.daysUsed - b.daysUsed);
  }, [filteredCandidates, productFilter]);

  // Compute M2S assignments from filtered Flex candidates (only overflow seats after non-Flex assets consume their share)
  // Matching is product-family aware: only non-Flex assets and Flex candidates whose products
  // match the chosen M2S subscription (e.g., AEC Collection ↔ Revit/Civil 3D/AutoCAD/etc.) participate.
  const m2sAssignments = useMemo(() => {
    if (m2sConfig.seats <= 0 || m2sConfig.pricePerSeat <= 0) return new Map<string, number>();

    // Restrict eligible Flex candidates to those whose product usage matches the M2S product family.
    const eligibleCandidates = filteredCandidates.filter(c =>
      candidateMatchesM2S(c.product, c.currentSubscription, m2sConfig.subscription)
    );

    // Phase 1: Matching non-Flex assets consume M2S seats first.
    // Prefer the parent-provided product-aware count (already excludes matching Flex
    // candidates); fall back to the legacy product-agnostic calc for backward compatibility.
    const nonFlexCount = nonFlexMatchingCount !== undefined
      ? Math.max(0, nonFlexMatchingCount)
      : Math.max(0, totalAssets - candidates.length);

    // Phase 2: Only overflow seats go to eligible Flex candidates.
    const overflowSeats = Math.min(m2sConfig.seats, Math.max(0, m2sConfig.seats - nonFlexCount));

    if (overflowSeats <= 0) {
      // All M2S seats consumed by matching non-Flex assets, none for Flex candidates.
      return new Map<string, number>();
    }

    // Sort eligible candidates by daysUsed descending (highest usage first within Flex)
    const sortedCandidates = [...eligibleCandidates]
      .sort((a, b) => b.daysUsed - a.daysUsed || a.email.localeCompare(b.email));

    // Assign overflow M2S seats to top eligible Flex candidates by usage
    const assignments = new Map<string, number>();
    for (let i = 0; i < Math.min(overflowSeats, sortedCandidates.length); i++) {
      assignments.set(sortedCandidates[i].email, m2sConfig.pricePerSeat);
    }
    return assignments;
  }, [filteredCandidates, candidates, m2sConfig, totalAssets, nonFlexMatchingCount]);

  // Notify parent of M2S assignments changes
  useEffect(() => {
    if (onM2sAssignmentsChange) {
      onM2sAssignmentsChange(m2sAssignments);
    }
  }, [m2sAssignments, onM2sAssignmentsChange]);

  // Keep a stable ref to filteredCandidates so the flag-filter effect can
  // read the latest value without adding it to its dependency array (which
  // would cause the effect to fire on product/hide-flex changes too).
  const filteredCandidatesRef = useRef(filteredCandidates);
  filteredCandidatesRef.current = filteredCandidates;

  // Stable ref for selectedCandidates — lets the flag-filter effect read
  // current selections for merging without widening its dependency array.
  const selectedCandidatesRef = useRef(selectedCandidates);
  selectedCandidatesRef.current = selectedCandidates;

  // Stable ref for flagFilterKey — lets the product-filter effect read the
  // current flag filter state without adding it to its dependency array
  // (which would cause double-firing when both filters change together).
  const flagFilterKeyRef = useRef(flagFilterKey);
  flagFilterKeyRef.current = flagFilterKey;

  // Tracks emails the user has explicitly unchecked so their intent is preserved
  // when the flag filter or product filter changes. Cleared whenever the flag
  // filter is reset to "".
  const manuallyUnchecked = useRef<Set<string>>(new Set());

  // Smarter merge when the flag filter changes:
  //   - Start from the existing selection (preserves candidates already selected
  //     from prior filter buckets or manual checks).
  //   - Add every candidate in the newly filtered set, unless they are in
  //     manuallyUnchecked (explicit user deselections are honoured).
  //   - When the filter is cleared, reset entirely and forget manual deselections.
  // Only fires when the flag filter itself changes — product filter and hide-flex
  // changes update the refs without triggering this effect.
  useEffect(() => {
    if (flagFilterKey !== '') {
      const merged: Record<string, boolean> = { ...selectedCandidatesRef.current };
      filteredCandidatesRef.current.forEach(c => {
        if (!manuallyUnchecked.current.has(c.email)) {
          merged[c.email] = true;
        }
      });
      onSelectionChange(merged);
    } else {
      manuallyUnchecked.current = new Set();
      onSelectionChange({});
    }
  }, [flagFilterKey, onSelectionChange]);

  // When the product filter or hideFlex toggle changes while a flag filter is
  // active, apply the same merge logic so manual deselections are preserved.
  // When no flag filter is active this is a no-op (the filters just re-slice
  // the visible rows without changing the overall selection state).
  useEffect(() => {
    if (flagFilterKeyRef.current === '') return;
    const merged: Record<string, boolean> = { ...selectedCandidatesRef.current };
    filteredCandidatesRef.current.forEach(c => {
      if (!manuallyUnchecked.current.has(c.email)) {
        merged[c.email] = true;
      }
    });
    onSelectionChange(merged);
  }, [productFilter, hideFlex, onSelectionChange]);

  const sortedCandidates = useMemo(() => {
    if (!sortColumn) return displayCandidates;
    const sorted = [...displayCandidates].sort((a, b) => {
      let aVal: number, bVal: number;
      switch (sortColumn) {
        case 'usage':
          aVal = a.daysUsed;
          bVal = b.daysUsed;
          break;
        case 'daysSpan':
          aVal = getDaysSpan(a.firstUsageDate, a.lastUsageDate) ?? 0;
          bVal = getDaysSpan(b.firstUsageDate, b.lastUsageDate) ?? 0;
          break;
        case 'flexCost':
          aVal = calculateFlexCost(a.product, a.daysUsed);
          bVal = calculateFlexCost(b.product, b.daysUsed);
          break;
        case 'firstActive': {
          const aDate = a.firstUsageDate ? new Date(a.firstUsageDate).getTime() : 0;
          const bDate = b.firstUsageDate ? new Date(b.firstUsageDate).getTime() : 0;
          aVal = aDate;
          bVal = bDate;
          break;
        }
        case 'lastActive': {
          const aDate = a.lastUsageDate ? new Date(a.lastUsageDate).getTime() : 0;
          const bDate = b.lastUsageDate ? new Date(b.lastUsageDate).getTime() : 0;
          aVal = aDate;
          bVal = bDate;
          break;
        }
        case 'flag': {
          const aSpan = getDaysSpan(a.firstUsageDate, a.lastUsageDate);
          const bSpan = getDaysSpan(b.firstUsageDate, b.lastUsageDate);
          const aValid = aSpan != null && aSpan > 0;
          const bValid = bSpan != null && bSpan > 0;
          if (!aValid && !bValid) return 0;
          if (!aValid) return 1;
          if (!bValid) return -1;
          aVal = (a.daysUsed / aSpan!) * 100;
          bVal = (b.daysUsed / bSpan!) * 100;
          break;
        }
        case 'optimization': {
          const aSubCost = m2sAssignments.has(a.email) ? m2sAssignments.get(a.email)! : getSubscriptionCost(a.currentSubscription);
          const bSubCost = m2sAssignments.has(b.email) ? m2sAssignments.get(b.email)! : getSubscriptionCost(b.currentSubscription);
          aVal = aSubCost - calculateFlexCost(a.product, a.daysUsed);
          bVal = bSubCost - calculateFlexCost(b.product, b.daysUsed);
          break;
        }
        default:
          return 0;
      }
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    });
    return sorted;
  }, [displayCandidates, sortColumn, sortDirection, m2sAssignments]);
  
  // Handlers for selection
  const toggleCandidate = (email: string) => {
    const currentlyChecked = !!selectedCandidates[email];
    // Track explicit unchecks so the flag-filter effect can respect user intent.
    if (currentlyChecked) {
      manuallyUnchecked.current.add(email);
    } else {
      manuallyUnchecked.current.delete(email);
    }
    onSelectionChange({
      ...selectedCandidates,
      [email]: !currentlyChecked
    });
  };

  const toggleAll = () => {
    const allSelected = displayCandidates.every(c => selectedCandidates[c.email]);
    if (allSelected) {
      onSelectionChange({});
    } else {
      const newSelected: Record<string, boolean> = {};
      displayCandidates.forEach(c => newSelected[c.email] = true);
      onSelectionChange(newSelected);
    }
  };

  const handleSliderChange = (values: number[]) => {
    const newVal = values[0];
    setThreshold(newVal);
    
    const newSelected: Record<string, boolean> = {};
    displayCandidates.forEach(c => {
      if (c.daysUsed <= newVal) {
        newSelected[c.email] = true;
      }
    });
    onSelectionChange(newSelected);
  };

  // Returns the plain-language legend term for the Flex Flag export columns.
  // Mirrors getFlag() thresholds: <8% Safest, 8–16% Safe, 16–23% Monitor, ≥23% High Risk.
  const getFlexFlagLabel = (daysUsed: number, span: number | null): string => {
    if (!span || span <= 0) return '';
    const pct = (daysUsed / span) * 100;
    if (pct < 8) return 'Safest';
    if (pct < 16) return 'Safe';
    if (pct < 23) return 'Monitor';
    return 'High Risk';
  };

  const handleDownloadFlexCandidates = () => {
    const ws = XLSX.utils.json_to_sheet(filteredCandidates.map(c => {
      // Use M2S override price if assigned
      const isM2SAssigned = m2sAssignments.has(c.email);
      const subCost = isM2SAssigned
        ? m2sAssignments.get(c.email)!
        : getSubscriptionCost(c.currentSubscription);
      const flexCost = calculateFlexCost(c.product, c.daysUsed);
      const savings = subCost - flexCost;
      const span = getDaysSpan(c.firstUsageDate, c.lastUsageDate);

      return {
        'User Name': `${c.firstName ?? ''} ${c.lastName ?? ''}`.trim(),
        'Email': c.email,
        'Current Subscription': c.currentSubscription,
        'Products Used': c.product,
        'Usage (days)': c.daysUsed,
        'Days': span ?? '',
        'Flex Flag': getFlexFlagLabel(c.daysUsed, span),
        'Estimated Flex Cost': flexCost,
        'First Active': c.firstUsageDate ?? '',
        'Last Active': c.lastUsageDate ?? '',
        'Subscription Cost': subCost,
        'Potential Savings': savings,
        'M2S Assigned': isM2SAssigned ? 'Yes' : 'No',
      };
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Flex Candidates Analysis");
    XLSX.writeFile(wb, "flex_candidates_optimization.xlsx");
  };

  const handleDownloadUsageReport = () => {
    // Create pivot table: Users (rows) x Products (columns) showing days used
    // Use full usage data if available, otherwise fall back to candidates data
    const userProductMap: Record<string, Record<string, number>> = {};
    const userDateRange: Record<string, { firstDate: string | null, lastDate: string | null }> = {};
    const allProducts = new Set<string>();

    // Helper: merge a candidate date string into the user's overall first/last range.
    const mergeDate = (email: string, firstDate: string | null | undefined, lastDate: string | null | undefined) => {
      if (!userDateRange[email]) userDateRange[email] = { firstDate: null, lastDate: null };
      const range = userDateRange[email];
      if (firstDate) {
        const ts = new Date(firstDate).getTime();
        if (!isNaN(ts) && (!range.firstDate || ts < new Date(range.firstDate).getTime())) {
          range.firstDate = firstDate;
        }
      }
      if (lastDate) {
        const ts = new Date(lastDate).getTime();
        if (!isNaN(ts) && (!range.lastDate || ts > new Date(range.lastDate).getTime())) {
          range.lastDate = lastDate;
        }
      }
    };

    if (usageByUserProduct && Object.keys(usageByUserProduct).length > 0) {
      // Use full usage data (all users, not just Flex candidates)
      Object.entries(usageByUserProduct).forEach(([user, products]) => {
        if (!userProductMap[user]) {
          userProductMap[user] = {};
        }
        Object.entries(products).forEach(([product, data]) => {
          userProductMap[user][product] = data.days;
          allProducts.add(product);
          mergeDate(user, data.firstDate, data.lastDate);
        });
      });
    } else {
      // Fallback to candidates data
      candidates.forEach(c => {
        if (!userProductMap[c.email]) {
          userProductMap[c.email] = {};
        }
        userProductMap[c.email][c.product] = (userProductMap[c.email][c.product] || 0) + c.daysUsed;
        allProducts.add(c.product);
        mergeDate(c.email, c.firstUsageDate, c.lastUsageDate);
      });
    }

    // Sort products alphabetically
    const sortedProducts = Array.from(allProducts).sort();

    // Create pivot table data
    const pivotData = Object.entries(userProductMap).map(([email, products]) => {
      // Find user name from candidates if available
      const userCandidate = candidates.find(c => c.email === email);
      const userName = userCandidate ? `${userCandidate.firstName} ${userCandidate.lastName}`.trim() : email.split('@')[0];

      // Calculate total days across all products for this user
      const totalDays = Object.values(products).reduce((sum, days) => sum + days, 0);

      const range = userDateRange[email] || { firstDate: null, lastDate: null };
      const row: Record<string, string | number> = {
        'User Name': userName,
        'Email': email,
        'Total Days': totalDays,
        'First Active': range.firstDate ?? '',
        'Last Active': range.lastDate ?? '',
        'Flex Flag': getFlexFlagLabel(totalDays, getDaysSpan(range.firstDate ?? undefined, range.lastDate ?? undefined)),
      };

      // Add each product as a column
      sortedProducts.forEach(product => {
        row[product] = products[product] || 0;
      });

      return row;
    });
    
    // Sort by total days descending
    pivotData.sort((a, b) => (b['Total Days'] as number) - (a['Total Days'] as number));
    
    const ws = XLSX.utils.json_to_sheet(pivotData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Usage by User");
    XLSX.writeFile(wb, "usage_report_by_user.xlsx");
  };

  // Calculate summary of savings for selected users (using M2S override prices where applicable)
  const calculateTotalSavings = () => {
    let totalSavings = 0;
    let totalSubscriptionCost = 0;
    let totalFlexCost = 0;

    displayCandidates.forEach(c => {
      if (selectedCandidates[c.email]) {
        const subCost = m2sAssignments.has(c.email) 
          ? m2sAssignments.get(c.email)! 
          : getSubscriptionCost(c.currentSubscription);
        const flexCost = calculateFlexCost(c.product, c.daysUsed);
        totalSubscriptionCost += subCost;
        totalFlexCost += flexCost;
        totalSavings += (subCost - flexCost);
      }
    });

    return { totalSavings, totalSubscriptionCost, totalFlexCost };
  };

  const { totalSavings, totalSubscriptionCost, totalFlexCost } = calculateTotalSavings();
  const selectedCount = Object.values(selectedCandidates).filter(Boolean).length;

  useEffect(() => {
    if (onFilteredSavingsChange) {
      onFilteredSavingsChange(totalSavings);
    }
  }, [totalSavings, onFilteredSavingsChange]);

  return (
    <Card className="w-full">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 pb-7">
        <div className="flex items-center gap-2">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-9 h-9 p-0">
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`} />
              <span className="sr-only">Toggle</span>
            </Button>
          </CollapsibleTrigger>
          <div>
            <CardTitle>Flex Model Candidates</CardTitle>
            <CardDescription>
              Select users to calculate potential savings by switching them to Flex tokens.
            </CardDescription>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground" data-testid="flag-legend">
              <span className="inline-flex items-center gap-1">
                <Flag className="h-3 w-3 text-green-600" fill="currentColor" />
                Safest
              </span>
              <span className="inline-flex items-center gap-1">
                <Flag className="h-3 w-3 text-blue-500" fill="currentColor" />
                Safe
              </span>
              <span className="inline-flex items-center gap-1">
                <Flag className="h-3 w-3 text-red-500" fill="currentColor" />
                Monitor
              </span>
              <span className="inline-flex items-center gap-1">
                <Flag className="h-3 w-3 text-red-900" fill="currentColor" />
                High Risk
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
            {/* Slider Control - Compact */}
            <div className="flex items-center gap-2 border rounded px-2 py-1 bg-muted/20">
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                <span className="text-foreground font-bold tabular-nums">{threshold}d</span>
              </span>
              <Slider
                value={[threshold]}
                min={1}
                max={84}
                step={1}
                onValueChange={handleSliderChange}
                className="w-[80px]"
              />
              <span className="text-xs text-muted-foreground">84d</span>
            </div>

            {/* Flag Filter - Multi-select */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-[140px] h-7 text-xs px-2 justify-between font-normal"
                  data-testid="select-flag-filter"
                >
                  <span className="inline-flex items-center truncate">
                    <Flag className="h-3 w-3 mr-1 shrink-0" />
                    {flagFilter.length === 0
                      ? 'All Flags'
                      : flagFilter.length === 1
                        ? ({ green: 'Green', lightGreen: 'Blue', orange: 'Red', none: 'High Risk' }[flagFilter[0]])
                        : `${flagFilter.length} selected`}
                  </span>
                  <ChevronDown className="h-3 w-3 ml-1 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-44 p-1">
                {([
                  { key: 'green', label: 'Green', color: 'text-green-600', range: '<8%' },
                  { key: 'lightGreen', label: 'Blue', color: 'text-blue-500', range: '8–16%' },
                  { key: 'orange', label: 'Red', color: 'text-red-500', range: '16–23%' },
                  { key: 'none', label: 'High Risk', color: 'text-red-900', range: '≥23%' },
                ] as const).map(opt => {
                  const checked = flagFilter.includes(opt.key);
                  const toggle = () => {
                    setFlagFilter(prev =>
                      prev.includes(opt.key)
                        ? prev.filter(k => k !== opt.key)
                        : [...prev, opt.key]
                    );
                  };
                  return (
                    <label
                      key={opt.key}
                      className="flex items-center gap-2 text-xs px-2 py-1.5 rounded hover-elevate cursor-pointer"
                      data-testid={`option-flag-${opt.key}`}
                    >
                      <Checkbox checked={checked} onCheckedChange={toggle} />
                      <Flag className={`h-3 w-3 ${opt.color}`} fill="currentColor" />
                      <span>{opt.label}</span>
                      <span className="text-muted-foreground ml-auto">{opt.range}</span>
                    </label>
                  );
                })}
                {flagFilter.length > 0 && (
                  <button
                    type="button"
                    className="w-full text-xs text-muted-foreground hover:text-foreground px-2 py-1.5 mt-1 border-t text-left"
                    onClick={() => setFlagFilter([])}
                    data-testid="button-clear-flag-filter"
                  >
                    Clear
                  </button>
                )}
              </PopoverContent>
            </Popover>

            {/* Product Filter - Compact */}
            <Select value={productFilter} onValueChange={setProductFilter}>
              <SelectTrigger className="w-[140px] h-7 text-xs px-2" data-testid="select-product-filter">
                <Filter className="h-3 w-3 mr-1" />
                <SelectValue placeholder="Product" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                {uniqueProducts.map(product => (
                  <SelectItem key={product} value={product}>{product}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Omit Flex Toggle - Compact */}
            {onHideFlexChange && (
              <div className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                <Switch 
                    id="omit-flex-candidates" 
                    checked={hideFlex} 
                    onCheckedChange={onHideFlexChange}
                    className="data-[state=checked]:bg-slate-900 scale-75" 
                />
                <Label htmlFor="omit-flex-candidates" className="text-xs font-medium text-slate-700 cursor-pointer">
                    Omit Flex
                </Label>
              </div>
            )}

            {/* M2S Button - Compact */}
            <Popover open={showM2SForm} onOpenChange={setShowM2SForm}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 px-2 text-xs" data-testid="button-m2s">
                  <RefreshCw className="h-3 w-3 mr-1" />
                  M2S
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Move to Subscription (M2S)</h4>
                    <p className="text-xs text-muted-foreground">Configure product pricing for subscription conversion analysis.</p>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="m2s-product" className="text-xs">Subscription</Label>
                      <Select 
                        value={m2sConfig.subscription} 
                        onValueChange={(v) => onM2sConfigChange({ ...m2sConfig, subscription: v })}
                      >
                        <SelectTrigger className="h-8" data-testid="select-m2s-product">
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AutoCAD">AutoCAD</SelectItem>
                          <SelectItem value="Civil 3D">Civil 3D</SelectItem>
                          <SelectItem value="Map 3D">Map 3D</SelectItem>
                          <SelectItem value="Revit">Revit</SelectItem>
                          <SelectItem value="Inventor">Inventor</SelectItem>
                          <SelectItem value="AEC Collection">AEC Collection</SelectItem>
                          <SelectItem value="PDMC Collection">PDMC Collection</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="num-products" className="text-xs">Number of M2S Seats</Label>
                      <Input
                        id="num-products"
                        type="number"
                        min={0}
                        value={m2sConfig.seats}
                        onChange={(e) => onM2sConfigChange({ ...m2sConfig, seats: parseInt(e.target.value) || 0 })}
                        className="h-8"
                        data-testid="input-num-products"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="price-per-product" className="text-xs">Price per Product ($)</Label>
                      <Input
                        id="price-per-product"
                        type="number"
                        min={0}
                        value={m2sConfig.pricePerSeat}
                        onChange={(e) => onM2sConfigChange({ ...m2sConfig, pricePerSeat: parseInt(e.target.value) || 0 })}
                        className="h-8"
                        data-testid="input-price-per-product"
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Total M2S Cost:</span>
                      <span className="font-bold text-lg">${(m2sConfig.seats * m2sConfig.pricePerSeat).toLocaleString()}</span>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    className="w-full" 
                    onClick={() => setShowM2SForm(false)}
                    data-testid="button-m2s-apply"
                  >
                    Apply
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            {/* Export Dropdown - Compact */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 px-2 text-xs" data-testid="export-dropdown-trigger">
                  <Download className="h-3 w-3 mr-1" />
                  Export
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleDownloadFlexCandidates} data-testid="export-flex-candidates">
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Flex Candidates
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDownloadUsageReport} data-testid="export-usage-report">
                  <Users className="h-4 w-4 mr-2" />
                  Usage Report (Pivot)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
      
      <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
      <div className="px-6 pb-2 pt-0">
        {selectedCount > 0 && (
          <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 flex flex-col md:flex-row items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-800 rounded-full">
                <Calculator className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
              </div>
              <div>
                <h4 className="font-semibold text-emerald-900 dark:text-emerald-100">Optimization Summary</h4>
                <p className="text-sm text-emerald-700 dark:text-emerald-300">
                  Switching <span className="font-bold">{selectedCount}</span> users to Flex
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Current Cost</p>
                <p className="font-mono text-lg text-muted-foreground line-through decoration-red-500/50">
                  ${totalSubscriptionCost.toLocaleString()}
                </p>
              </div>
              <ArrowRight className="text-muted-foreground" />
              <div className="text-right">
                <p className="text-xs text-emerald-700 dark:text-emerald-400 uppercase tracking-wider font-semibold">New Flex Cost</p>
                <p className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400">
                  ${totalFlexCost.toLocaleString()}
                </p>
              </div>
               <div className="bg-emerald-100 dark:bg-emerald-800 px-4 py-2 rounded-md border border-emerald-200 dark:border-emerald-700">
                <p className="text-xs text-emerald-800 dark:text-emerald-200 uppercase tracking-wider font-bold">Est. Savings</p>
                <p className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  ${totalSavings.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <CardContent>
        <div className="rounded-md border">
          <div className="max-h-[500px] overflow-auto">
            <table className="w-full caption-bottom text-sm">
              <thead className="bg-white dark:bg-slate-950 sticky top-0 z-10 [&_tr]:border-b">
                <tr className="border-b transition-colors">
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground w-[50px]">
                    <Checkbox 
                      checked={displayCandidates.length > 0 && selectedCount === displayCandidates.length}
                      onCheckedChange={toggleAll}
                    />
                  </th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">User Name</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Email</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Current Subscription</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Products Used</th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => handleSort('usage')} data-testid="sort-usage">
                    <div className="flex items-center justify-end gap-1">Usage {sortColumn === 'usage' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}</div>
                  </th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => handleSort('daysSpan')} data-testid="sort-days-span">
                    <div className="flex items-center justify-end gap-1">Days {sortColumn === 'daysSpan' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}</div>
                  </th>
                  <th className="h-10 px-2 text-center align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => handleSort('flag')} data-testid="sort-flag">
                    <div className="flex items-center justify-center gap-1">Flex Flag {sortColumn === 'flag' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}</div>
                  </th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => handleSort('flexCost')} data-testid="sort-flex-cost">
                    <div className="flex items-center justify-end gap-1">Flex Cost {sortColumn === 'flexCost' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}</div>
                  </th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => handleSort('firstActive')} data-testid="sort-first-active">
                    <div className="flex items-center justify-end gap-1">First Active {sortColumn === 'firstActive' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}</div>
                  </th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => handleSort('lastActive')} data-testid="sort-last-active">
                    <div className="flex items-center justify-end gap-1">Last Active {sortColumn === 'lastActive' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}</div>
                  </th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => handleSort('optimization')} data-testid="sort-optimization">
                    <div className="flex items-center justify-end gap-1">Optimization {sortColumn === 'optimization' ? (sortDirection === 'asc' ? '▲' : '▼') : ''}</div>
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
              {sortedCandidates.length === 0 ? (
                <tr className="border-b">
                  <td colSpan={12} className="h-24 text-center p-2">
                    No candidates found matching criteria.
                  </td>
                </tr>
              ) : (
                sortedCandidates.map((candidate, i) => {
                  // Use M2S override price if this user is M2S-assigned
                  const isM2SAssigned = m2sAssignments.has(candidate.email);
                  const subCost = isM2SAssigned 
                    ? m2sAssignments.get(candidate.email)! 
                    : getSubscriptionCost(candidate.currentSubscription);
                  const flexCost = calculateFlexCost(candidate.product, candidate.daysUsed);
                  const savings = subCost - flexCost;
                  const isSelected = !!selectedCandidates[candidate.email];
                  
                  // Parse product summary for cleaner display
                  const productsList = candidate.product.split(', ').map(p => {
                    const match = p.match(/^(.*?) \((\d+)d\)$/);
                    return match ? { name: match[1], days: match[2] } : { name: p, days: '?' };
                  });
                  const showDetailed = productsList.length > 1;

                  return (
                    <tr key={i} className={`border-b transition-colors hover:bg-muted/50 ${isSelected ? "bg-muted/30" : ""} ${isM2SAssigned ? "bg-blue-50/50 dark:bg-blue-900/10" : ""}`}>
                      <td className="p-2 align-middle">
                        <Checkbox 
                          checked={isSelected}
                          onCheckedChange={() => toggleCandidate(candidate.email)}
                        />
                      </td>
                      <td className="p-2 align-middle font-medium">
                        <div className="flex items-center gap-2">
                          {candidate.firstName} {candidate.lastName}
                          {isM2SAssigned && (
                            <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300 text-[10px] px-1.5 py-0">
                              M2S
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-2 align-middle text-muted-foreground text-xs">{candidate.email}</td>
                      <td className="p-2 align-middle">
                        <Badge variant="outline" className="font-normal text-xs whitespace-nowrap">
                          {candidate.currentSubscription || 'Unknown'}
                        </Badge>
                        <div className={`text-[10px] mt-1 ${isM2SAssigned ? 'text-blue-600 font-medium' : 'text-muted-foreground'}`}>
                          {isM2SAssigned ? `M2S: $${subCost.toLocaleString()}/yr` : `Est. $${subCost.toLocaleString()}/yr`}
                        </div>
                      </td>
                      <td className="p-2 align-middle">
                        {showDetailed ? (
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="secondary" size="sm" className="h-7 text-xs font-normal">
                                <List className="mr-1.5 h-3 w-3" />
                                {productsList.length} Products
                                <ChevronDown className="ml-1.5 h-3 w-3 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-64 p-3" align="start">
                              <div className="space-y-2">
                                <h4 className="font-medium text-xs text-muted-foreground uppercase tracking-wider mb-2">Usage Breakdown</h4>
                                {productsList.map((p, idx) => (
                                  <div key={idx} className="flex justify-between items-center text-sm">
                                    <span className="truncate mr-2" title={p.name}>{p.name}</span>
                                    <Badge variant="outline" className="ml-auto font-mono text-[10px]">{p.days}d</Badge>
                                  </div>
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>
                        ) : (
                          <Badge variant="secondary" className="font-normal text-xs">
                            {candidate.product}
                          </Badge>
                        )}
                      </td>
                      <td className="p-2 align-middle text-right font-mono text-sm">
                        {candidate.daysUsed}d
                      </td>
                      <td className="p-2 align-middle text-right font-mono text-sm" data-testid={`text-days-span-${candidate.email}`}>
                        {(() => {
                          const span = getDaysSpan(candidate.firstUsageDate, candidate.lastUsageDate);
                          return span === null ? '-' : `${span}d`;
                        })()}
                      </td>
                      <td className="p-2 align-middle text-center" data-testid={`flag-cell-${candidate.email}`}>
                        {(() => {
                          const span = getDaysSpan(candidate.firstUsageDate, candidate.lastUsageDate);
                          const flag = getFlag(candidate.daysUsed, span);
                          if (!flag) return null;
                          return (
                            <span
                              title={`${flag.pct.toFixed(1)}% — ${flag.label}`}
                              aria-label={`${flag.label} flag — ${flag.pct.toFixed(1)}% utilization`}
                              className="inline-flex"
                            >
                              <Flag
                                className={`h-4 w-4 ${flag.color}`}
                                fill="currentColor"
                                strokeWidth={1.5}
                              />
                            </span>
                          );
                        })()}
                      </td>
                      <td className="p-2 align-middle text-right font-mono text-sm text-amber-600">
                        ${flexCost.toLocaleString()}
                      </td>
                      <td className="p-2 align-middle text-right font-mono text-xs text-muted-foreground" data-testid={`text-first-active-${candidate.email}`}>
                        {candidate.firstUsageDate || '-'}
                      </td>
                      <td className="p-2 align-middle text-right font-mono text-xs text-muted-foreground">
                        {candidate.lastUsageDate || '-'}
                      </td>
                      <td className="p-2 align-middle text-right">
                        <div className="flex items-center justify-end gap-1 text-emerald-600 font-medium text-sm">
                          <DollarSign className="w-3 h-3" />
                          {savings > 0 ? savings.toLocaleString() : 0} savings
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            </table>
          </div>
        </div>
      </CardContent>
      </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
