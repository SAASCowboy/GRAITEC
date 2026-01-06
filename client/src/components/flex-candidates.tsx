import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExternalLink, Download, Calculator, DollarSign, ArrowRight, Filter, ChevronDown, List, Calendar } from "lucide-react";
import * as XLSX from 'xlsx';
import type { FlexCandidate } from "@/lib/excel-parser";
import { calculateFlexCost, getSubscriptionCost } from "@/lib/pricing-estimator";

interface FlexCandidatesProps {
  candidates: FlexCandidate[];
  selectedCandidates: Record<string, boolean>;
  onSelectionChange: (selected: Record<string, boolean>) => void;
  hideFlex?: boolean;
  onHideFlexChange?: (hide: boolean) => void;
}

export function FlexCandidates({ candidates, selectedCandidates, onSelectionChange, hideFlex = false, onHideFlexChange }: FlexCandidatesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [threshold, setThreshold] = useState(1);
  const [dateFilter, setDateFilter] = useState<string>("all");

  // Calculate date cutoffs
  const getDateCutoff = (filter: string): Date | null => {
    const now = new Date();
    switch (filter) {
      case "30": return new Date(now.setDate(now.getDate() - 30));
      case "60": return new Date(now.setDate(now.getDate() - 60));
      case "90": return new Date(now.setDate(now.getDate() - 90));
      case "180": return new Date(now.setDate(now.getDate() - 180));
      case "365": return new Date(now.setDate(now.getDate() - 365));
      default: return null;
    }
  };

  // Filter candidates - Always suppress Unknown/missing subscriptions
  // When hideFlex is on, hide users who are already on Flex (check subscription AND product)
  const filteredCandidates = useMemo(() => {
    const dateCutoff = getDateCutoff(dateFilter);
    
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
      // Apply date filter
      if (dateCutoff && c.lastUsageDate) {
        const candidateDate = new Date(c.lastUsageDate);
        if (candidateDate < dateCutoff) return false;
      }
      return true;
    });
  }, [candidates, hideFlex, dateFilter]);
  
  // Handlers for selection
  const toggleCandidate = (email: string) => {
    onSelectionChange({
      ...selectedCandidates,
      [email]: !selectedCandidates[email]
    });
  };

  const toggleAll = () => {
    const allSelected = filteredCandidates.every(c => selectedCandidates[c.email]);
    if (allSelected) {
      onSelectionChange({});
    } else {
      const newSelected: Record<string, boolean> = {};
      filteredCandidates.forEach(c => newSelected[c.email] = true);
      onSelectionChange(newSelected);
    }
  };

  const handleSliderChange = (values: number[]) => {
    const newVal = values[0];
    setThreshold(newVal);
    
    // Auto-select candidates under the threshold
    const newSelected: Record<string, boolean> = {};
    filteredCandidates.forEach(c => {
      if (c.daysUsed <= newVal) {
        newSelected[c.email] = true;
      }
    });
    onSelectionChange(newSelected);
  };

  const handleDownload = () => {
    const ws = XLSX.utils.json_to_sheet(filteredCandidates.map(c => {
      const subCost = getSubscriptionCost(c.currentSubscription);
      const flexCost = calculateFlexCost(c.product, c.daysUsed);
      const savings = subCost - flexCost;
      
      return {
        ...c,
        subscriptionCost: subCost,
        estimatedFlexCost: flexCost,
        potentialSavings: savings
      };
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Flex Candidates Analysis");
    XLSX.writeFile(wb, "flex_candidates_optimization.xlsx");
  };

  // Calculate summary of savings for selected users
  const calculateTotalSavings = () => {
    let totalSavings = 0;
    let totalSubscriptionCost = 0;
    let totalFlexCost = 0;

    filteredCandidates.forEach(c => {
      if (selectedCandidates[c.email]) {
        const subCost = getSubscriptionCost(c.currentSubscription);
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

  return (
    <Card className="col-span-1 lg:col-span-3">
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
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-end sm:items-center">
          <div className="flex gap-4 items-center flex-wrap">
            {/* Slider Control */}
            <div className="flex items-center gap-4 border rounded-md px-3 py-2 bg-muted/20">
              <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                Max Usage: <span className="text-foreground font-bold tabular-nums">{threshold}d</span>
              </span>
              <Slider
                value={[threshold]}
                min={1}
                max={84}
                step={1}
                onValueChange={handleSliderChange}
                className="w-[120px]"
              />
            </div>

            {/* Date Filter */}
            <div className="flex items-center gap-2 border rounded-md px-3 py-1.5 bg-muted/20">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[130px] border-0 bg-transparent h-7 text-sm">
                  <SelectValue placeholder="Last Active" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="30">Last 30 Days</SelectItem>
                  <SelectItem value="60">Last 60 Days</SelectItem>
                  <SelectItem value="90">Last 90 Days</SelectItem>
                  <SelectItem value="180">Last 6 Months</SelectItem>
                  <SelectItem value="365">Last Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>

            {/* Omit Flex Toggle */}
            {onHideFlexChange && (
              <div className="flex items-center space-x-2 bg-slate-100 p-2 rounded-lg border border-slate-200">
                <Switch 
                    id="omit-flex-candidates" 
                    checked={hideFlex} 
                    onCheckedChange={onHideFlexChange}
                    className="data-[state=checked]:bg-slate-900" 
                />
                <Label htmlFor="omit-flex-candidates" className="text-sm font-medium text-slate-700 cursor-pointer">
                    Omit Flex
                </Label>
              </div>
            )}

            <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>

            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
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
        <div className="max-h-[500px] overflow-auto rounded-md border">
          <Table>
            <TableHeader className="bg-white dark:bg-slate-950 sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox 
                    checked={filteredCandidates.length > 0 && selectedCount === filteredCandidates.length}
                    onCheckedChange={toggleAll}
                  />
                </TableHead>
                <TableHead>User Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Current Subscription</TableHead>
                <TableHead>Products Used</TableHead>
                <TableHead className="text-right">Usage</TableHead>
                <TableHead className="text-right">Last Active</TableHead>
                <TableHead className="text-right">Optimization</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCandidates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    No candidates found matching criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCandidates.map((candidate, i) => {
                  const subCost = getSubscriptionCost(candidate.currentSubscription);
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
                    <TableRow key={i} className={isSelected ? "bg-muted/30" : ""}>
                      <TableCell>
                        <Checkbox 
                          checked={isSelected}
                          onCheckedChange={() => toggleCandidate(candidate.email)}
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {candidate.firstName} {candidate.lastName}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">{candidate.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal text-xs whitespace-nowrap">
                          {candidate.currentSubscription || 'Unknown'}
                        </Badge>
                        <div className="text-[10px] text-muted-foreground mt-1">Est. ${subCost}/yr</div>
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {candidate.daysUsed}d
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {candidate.lastUsageDate || '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1 text-emerald-600 font-medium text-sm">
                            <DollarSign className="w-3 h-3" />
                            {savings > 0 ? savings.toLocaleString() : 0} savings
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Est. cost: ${flexCost.toLocaleString()}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
