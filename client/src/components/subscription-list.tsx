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
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Search, Calendar, Package } from "lucide-react";
import type { SubscriptionDetail } from "@/lib/excel-parser";
import { Badge } from "@/components/ui/badge";

interface SubscriptionListProps {
  subscriptions: SubscriptionDetail[];
}

export function SubscriptionList({ subscriptions }: SubscriptionListProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredSubs = subscriptions.filter(sub => 
    sub.offeringName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card className="col-span-1 lg:col-span-3">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 pb-0">
          <div className="flex items-center gap-2">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-9 h-9 p-0">
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`} />
                <span className="sr-only">Toggle</span>
              </Button>
            </CollapsibleTrigger>
            <div className="space-y-1.5">
              <CardTitle>Subscription Inventory</CardTitle>
              <CardDescription>
                Overview of active subscriptions and renewal dates
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search subscriptions..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
        
        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <CardContent className="p-6">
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
                  {filteredSubs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center">
                        No subscriptions found matching criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubs.map((sub, index) => {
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
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                    <Package className="h-4 w-4 text-muted-foreground/50" />
                                    {sub.offeringName}
                                </div>
                                {(sub.startDate || sub.endDate) && (
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground ml-6">
                                        <Calendar className="h-3 w-3 opacity-70" />
                                        <span>
                                            {sub.startDate || '?'} <span className="mx-1">→</span> {sub.endDate || '?'}
                                        </span>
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
