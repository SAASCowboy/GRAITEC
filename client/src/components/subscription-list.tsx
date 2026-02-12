import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Calendar, Package, Filter, X } from "lucide-react";
import type { SubscriptionDetail } from "@/lib/excel-parser";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

interface SubscriptionListProps {
  subscriptions: SubscriptionDetail[];
  hideFlex?: boolean;
  selectedSubscriptions?: Set<string>;
  onSelectedSubscriptionsChange?: (selected: Set<string>) => void;
}

export function SubscriptionList({ subscriptions, hideFlex = false, selectedSubscriptions, onSelectedSubscriptionsChange }: SubscriptionListProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const filteredSubscriptions = subscriptions.filter(sub => 
    !hideFlex || !sub.offeringName.toLowerCase().includes('flex')
  );

  const totalQuantity = filteredSubscriptions.reduce((acc, sub) => acc + (sub.quantity || 0), 0);

  const getSubKey = (sub: SubscriptionDetail, index: number) => {
    return sub.subscriptionId ? `${sub.subscriptionId}||${sub.offeringName}` : `idx_${index}||${sub.offeringName}`;
  };

  const isFiltering = selectedSubscriptions && selectedSubscriptions.size > 0;

  const handleToggle = (key: string) => {
    if (!onSelectedSubscriptionsChange) return;
    const next = new Set<string>(selectedSubscriptions || new Set());
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    onSelectedSubscriptionsChange(next);
  };

  const handleSelectAll = () => {
    if (!onSelectedSubscriptionsChange) return;
    const allKeys = new Set(filteredSubscriptions.map((sub, i) => getSubKey(sub, i)));
    onSelectedSubscriptionsChange(allKeys);
  };

  const handleClearAll = () => {
    if (!onSelectedSubscriptionsChange) return;
    onSelectedSubscriptionsChange(new Set());
  };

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
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <CardTitle>Subscription Inventory</CardTitle>
                <Badge variant="secondary" className="ml-2">
                   Total Qty: {totalQuantity}
                </Badge>
                {isFiltering && (
                  <Badge variant="default" className="ml-1 bg-blue-600 gap-1">
                    <Filter className="h-3 w-3" />
                    {selectedSubscriptions!.size} selected
                    <button onClick={(e) => { e.stopPropagation(); handleClearAll(); }} className="ml-1 hover:bg-blue-700 rounded-full p-0.5">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </div>
              <CardDescription>
                {isFiltering 
                  ? "Usage & Flex data filtered to selected subscriptions. Click checkbox to toggle."
                  : "Select subscriptions to filter usage distribution and Flex candidates"
                }
              </CardDescription>
            </div>
          </div>
          {onSelectedSubscriptionsChange && isOpen && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleSelectAll} data-testid="button-select-all-subs">
                Select All
              </Button>
              <Button variant="outline" size="sm" onClick={handleClearAll} data-testid="button-clear-all-subs">
                Clear All
              </Button>
            </div>
          )}
        </div>
        
        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <CardContent className="p-6 pt-0">
            <div className="max-h-[400px] overflow-auto rounded-md border">
              <Table>
                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                  <TableRow>
                    {onSelectedSubscriptionsChange && (
                      <TableHead className="w-[40px]"></TableHead>
                    )}
                    <TableHead className="w-[35%]">Offering Name</TableHead>
                    <TableHead className="text-center">Start Date</TableHead>
                    <TableHead className="text-center">End Date</TableHead>
                    <TableHead className="text-center">Term</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={onSelectedSubscriptionsChange ? 7 : 6} className="h-24 text-center">
                        No subscriptions found matching criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubscriptions.map((sub, index) => {
                      const today = new Date();
                      const endDate = sub.endDate ? new Date(sub.endDate) : null;
                      const daysUntilExpiry = endDate ? Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 3600 * 24)) : 999;
                      
                      let statusColor = "bg-emerald-100 text-emerald-800 border-emerald-200";
                      let statusText = "Active";

                      if (endDate && daysUntilExpiry < 0) {
                        statusColor = "bg-red-100 text-red-800 border-red-200";
                        statusText = "Expired";
                      } else if (endDate && daysUntilExpiry <= 90) {
                         statusColor = "bg-amber-100 text-amber-800 border-amber-200";
                         statusText = "Expiring Soon";
                      }

                      const subKey = getSubKey(sub, index);
                      const isSelected = selectedSubscriptions?.has(subKey) ?? false;

                      return (
                        <TableRow 
                          key={index} 
                          className={`${onSelectedSubscriptionsChange ? 'cursor-pointer hover:bg-blue-50/50' : ''} ${isSelected ? 'bg-blue-50' : ''}`}
                          onClick={() => onSelectedSubscriptionsChange && handleToggle(subKey)}
                        >
                          {onSelectedSubscriptionsChange && (
                            <TableCell className="px-3">
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => handleToggle(subKey)}
                                onClick={(e) => e.stopPropagation()}
                                data-testid={`checkbox-sub-${index}`}
                              />
                            </TableCell>
                          )}
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-blue-600/70" />
                                <span className="text-slate-900 font-semibold">{sub.offeringName}</span>
                                {sub.subscriptionId && (
                                  <span className="text-xs text-muted-foreground font-mono">#{sub.subscriptionId}</span>
                                )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-mono text-sm text-slate-600">
                            {sub.startDate || 'N/A'}
                          </TableCell>
                          <TableCell className="text-center font-mono text-sm text-slate-600">
                            {sub.endDate || 'N/A'}
                          </TableCell>
                          <TableCell className="text-center text-sm text-slate-600">
                            {sub.term || 'N/A'}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {sub.quantity}
                          </TableCell>
                          <TableCell className="text-right">
                             <Badge variant="outline" className={`font-normal ${statusColor}`}>
                                {statusText}
                             </Badge>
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
