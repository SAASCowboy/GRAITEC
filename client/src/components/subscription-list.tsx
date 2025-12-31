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
import { ChevronDown, Calendar, Package } from "lucide-react";
import type { SubscriptionDetail } from "@/lib/excel-parser";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface SubscriptionListProps {
  subscriptions: SubscriptionDetail[];
  hideFlex: boolean;
  onHideFlexChange: (hide: boolean) => void;
}

export function SubscriptionList({ subscriptions, hideFlex, onHideFlexChange }: SubscriptionListProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const filteredSubscriptions = subscriptions.filter(sub => 
    !hideFlex || !sub.offeringName.toLowerCase().includes('flex')
  );

  const totalQuantity = filteredSubscriptions.reduce((acc, sub) => acc + (sub.quantity || 0), 0);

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
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <CardTitle>Subscription Inventory</CardTitle>
                <Badge variant="secondary" className="ml-2">
                   Total Qty: {totalQuantity}
                </Badge>
              </div>
              <CardDescription>
                Overview of active subscriptions and renewal dates
              </CardDescription>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 bg-slate-100 p-2 rounded-lg border border-slate-200">
            <Switch 
                id="omit-flex" 
                checked={hideFlex} 
                onCheckedChange={onHideFlexChange}
                className="data-[state=checked]:bg-slate-900" 
            />
            <Label htmlFor="omit-flex" className="text-sm font-medium text-slate-700 cursor-pointer">
                Omit Flex
            </Label>
          </div>
        </div>
        
        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <CardContent className="p-6 pt-0">
            <div className="max-h-[400px] overflow-auto rounded-md border">
              <Table>
                <TableHeader className="bg-muted/50 sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="w-[60%]">Offering Name</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center">
                        No subscriptions found matching criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubscriptions.map((sub, index) => {
                      // Determine status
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

                      return (
                        <TableRow key={index}>
                          <TableCell className="font-medium">
                            <div className="flex flex-col gap-1.5 py-1">
                                <div className="flex items-center gap-2">
                                    <Package className="h-4 w-4 text-blue-600/70" />
                                    <span className="text-slate-900 font-semibold">{sub.offeringName}</span>
                                </div>
                                {(sub.startDate || sub.endDate) && (
                                    <div className="flex items-center gap-2 text-xs ml-6">
                                        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2 py-1 rounded text-slate-600">
                                            <Calendar className="h-3 w-3 text-slate-400" />
                                            <span className="font-mono">
                                                {sub.startDate || 'N/A'}
                                            </span>
                                            <span className="text-slate-400 mx-1">→</span>
                                            <span className="font-mono">
                                                {sub.endDate || 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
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
