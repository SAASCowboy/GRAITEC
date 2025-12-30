import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface UsageChartsProps {
  data: Array<{ name: string; value: number }>;
}

const COLORS = [
  'hsl(var(--chart-1))', 
  'hsl(var(--chart-2))', 
  'hsl(var(--chart-3))', 
  'hsl(var(--chart-4))', 
  'hsl(var(--chart-5))',
];

export function UsageCharts({ data }: UsageChartsProps) {
  const [isOpen, setIsOpen] = useState(true);

  const top10 = data.slice(0, 10);
  const top20 = data.slice(0, 20);

  return (
    <Card className="col-span-1">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex flex-row items-center p-6 pb-0 gap-2">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-9 h-9 p-0">
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "" : "-rotate-90"}`} />
              <span className="sr-only">Toggle</span>
            </Button>
          </CollapsibleTrigger>
          <div className="space-y-1.5">
            <CardTitle>Usage Distribution</CardTitle>
            <CardDescription>Top products by days of usage</CardDescription>
          </div>
        </div>
        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Bar Chart - Top 10 */}
              <div className="h-[400px] w-full">
                <h4 className="text-sm font-medium mb-4 text-muted-foreground uppercase tracking-wider">Top 10 Products</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={top10} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      width={120} 
                      tick={{ fontSize: 11 }} 
                      interval={0}
                    />
                    <RechartsTooltip 
                      cursor={{ fill: 'hsl(var(--muted)/0.4)' }}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        borderColor: 'hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                        color: 'hsl(var(--foreground))'
                      }}
                      formatter={(value: number) => [`${value} days`, 'Usage']}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {top10.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* List - Top 20 */}
              <div>
                <h4 className="text-sm font-medium mb-4 text-muted-foreground uppercase tracking-wider">Top 20 Products</h4>
                <ScrollArea className="h-[400px] rounded-md border">
                  <Table>
                    <TableHeader className="bg-muted/50 sticky top-0">
                      <TableRow>
                        <TableHead className="w-[50px] text-center">#</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Days Used</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {top20.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className="text-center text-muted-foreground text-xs">{index + 1}</TableCell>
                          <TableCell className="font-medium text-sm">{item.name}</TableCell>
                          <TableCell className="text-right font-mono text-sm">{item.value}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
