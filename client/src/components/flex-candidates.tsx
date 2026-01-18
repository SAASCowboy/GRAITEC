import { useState, useMemo } from "react";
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
import { Download, Calculator, DollarSign, ArrowRight, ChevronDown, List, Calendar, RefreshCw } from "lucide-react";
import * as XLSX from 'xlsx';
import type { FlexCandidate, AnalysisResult } from "@/lib/excel-parser";
import { calculateFlexCost, getSubscriptionCost } from "@/lib/pricing-estimator";
import { buildM2SAssignments } from "@/lib/optimizer-logic";

interface FlexCandidatesProps {
  candidates: FlexCandidate[];
  selectedCandidates: Record<string, boolean>;
  onSelectionChange: (selected: Record<string, boolean>) => void;
  hideFlex?: boolean;
  onHideFlexChange?: (hide: boolean) => void;
  usageData?: AnalysisResult['usage'];
}

export function FlexCandidates({ candidates, selectedCandidates, onSelectionChange, hideFlex = false, onHideFlexChange, usageData }: FlexCandidatesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [threshold, setThreshold] = useState(1);
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [showM2SForm, setShowM2SForm] = useState(false);
  const [selectedM2SProduct, setSelectedM2SProduct] = useState<string>("AutoCAD");
  const [numProducts, setNumProducts] = useState<number>(0);
  const [pricePerProduct, setPricePerProduct] = useState<number>(0);

  // Compute M2S assignments based on form inputs and usage data
  const m2sAssignments = useMemo(() => {
    if (!usageData?.totalDaysByUserProduct || numProducts <= 0) return [];
    return buildM2SAssignments(
      usageData.totalDaysByUserProduct,
      candidates,
      selectedM2SProduct,
      numProducts,
      pricePerProduct
    );
  }, [usageData, candidates, selectedM2SProduct, numProducts, pricePerProduct]);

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

            <Popover open={showM2SForm} onOpenChange={setShowM2SForm}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" data-testid="button-m2s">
                  <RefreshCw className="mr-2 h-4 w-4" />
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
                      <Label htmlFor="m2s-product" className="text-xs">Autodesk Product</Label>
                      <Select value={selectedM2SProduct} onValueChange={setSelectedM2SProduct}>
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
                        min={1}
                        value={numProducts}
                        onChange={(e) => setNumProducts(parseInt(e.target.value) || 1)}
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
                        value={pricePerProduct}
                        onChange={(e) => setPricePerProduct(parseInt(e.target.value) || 0)}
                        className="h-8"
                        data-testid="input-price-per-product"
                      />
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Total M2S Cost:</span>
                      <span className="font-bold text-lg">${(numProducts * pricePerProduct).toLocaleString()}</span>
                    </div>
                  </div>
                  
                  {m2sAssignments.length > 0 && (
                    <div className="pt-2 border-t space-y-2">
                      <Label className="text-xs font-semibold">Seat Allocation (Top Users by {selectedM2SProduct} Usage)</Label>
                      <div className="max-h-40 overflow-y-auto rounded border bg-muted/30">
                        <table className="w-full text-xs" data-testid="table-m2s-allocations">
                          <thead className="bg-muted/50 sticky top-0">
                            <tr>
                              <th className="text-left px-2 py-1 font-medium">User</th>
                              <th className="text-right px-2 py-1 font-medium">Days</th>
                              <th className="text-right px-2 py-1 font-medium">Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {m2sAssignments.map((assignment, idx) => (
                              <tr key={idx} className="border-t border-muted/50" data-testid={`row-m2s-user-${idx}`}>
                                <td className="px-2 py-1.5 flex items-center gap-1">
                                  <span className="truncate max-w-[100px]" title={assignment.email}>{assignment.user}</span>
                                  {assignment.isFlexCandidate && (
                                    <Badge variant="secondary" className="text-[10px] px-1 py-0 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                                      Flex
                                    </Badge>
                                  )}
                                </td>
                                <td className="text-right px-2 py-1.5 font-mono">{assignment.daysUsed}</td>
                                <td className="text-right px-2 py-1.5 font-mono">${assignment.costShare.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {m2sAssignments.some(a => a.isFlexCandidate) && (
                        <p className="text-[10px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Badge variant="secondary" className="text-[10px] px-1 py-0 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">Flex</Badge>
                            = User also identified as Flex candidate
                          </span>
                        </p>
                      )}
                    </div>
                  )}
                  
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
        <div className="rounded-md border">
          <div className="max-h-[500px] overflow-auto">
            <table className="w-full caption-bottom text-sm">
              <thead className="bg-white dark:bg-slate-950 sticky top-0 z-10 [&_tr]:border-b">
                <tr className="border-b transition-colors">
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground w-[50px]">
                    <Checkbox 
                      checked={filteredCandidates.length > 0 && selectedCount === filteredCandidates.length}
                      onCheckedChange={toggleAll}
                    />
                  </th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">User Name</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Email</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Current Subscription</th>
                  <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Products Used</th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Usage</th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Last Active</th>
                  <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground bg-white dark:bg-slate-950">Optimization</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
              {filteredCandidates.length === 0 ? (
                <tr className="border-b">
                  <td colSpan={8} className="h-24 text-center p-2">
                    No candidates found matching criteria.
                  </td>
                </tr>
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
                    <tr key={i} className={`border-b transition-colors hover:bg-muted/50 ${isSelected ? "bg-muted/30" : ""}`}>
                      <td className="p-2 align-middle">
                        <Checkbox 
                          checked={isSelected}
                          onCheckedChange={() => toggleCandidate(candidate.email)}
                        />
                      </td>
                      <td className="p-2 align-middle font-medium">
                        {candidate.firstName} {candidate.lastName}
                      </td>
                      <td className="p-2 align-middle text-muted-foreground text-xs">{candidate.email}</td>
                      <td className="p-2 align-middle">
                        <Badge variant="outline" className="font-normal text-xs whitespace-nowrap">
                          {candidate.currentSubscription || 'Unknown'}
                        </Badge>
                        <div className="text-[10px] text-muted-foreground mt-1">Est. ${subCost}/yr</div>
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
                      <td className="p-2 align-middle text-right font-mono text-xs text-muted-foreground">
                        {candidate.lastUsageDate || '-'}
                      </td>
                      <td className="p-2 align-middle text-right">
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1 text-emerald-600 font-medium text-sm">
                            <DollarSign className="w-3 h-3" />
                            {savings > 0 ? savings.toLocaleString() : 0} savings
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Est. cost: ${flexCost.toLocaleString()}
                          </div>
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
