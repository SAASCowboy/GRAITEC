import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Lightbulb } from "lucide-react";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
  const [isOpen, setIsOpen] = useState(false);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);

  const top10 = data.slice(0, 10);
  const top20 = data.slice(0, 20);

  // Generate Insights
  const insights = useMemo(() => {
    const findings: string[] = [];
    const lowerNames = data.map(d => d.name.toLowerCase());

    // 1. Version Fragmentation
    const hasVersions = data.some(d => /\d{4}/.test(d.name));
    if (hasVersions) {
      findings.push("Multiple software versions detected. Standardizing on the latest supported versions (e.g., 2024/2025) can reduce support overhead and ensure compatibility.");
    }

    // 2. BIM Maturity
    const bimTools = ['revit', 'civil 3d', 'navisworks', 'bim collaborate', 'insight'];
    const bimUsage = data.filter(d => bimTools.some(t => d.name.toLowerCase().includes(t)));
    const cadUsage = data.filter(d => d.name.toLowerCase().includes('autocad'));
    
    const bimDays = bimUsage.reduce((acc, curr) => acc + curr.value, 0);
    const cadDays = cadUsage.reduce((acc, curr) => acc + curr.value, 0);

    if (bimDays > cadDays * 0.5) {
       findings.push("Strong adoption of BIM authoring tools (Revit, Civil 3D) indicates high BIM maturity. Consider advanced workflows with BIM Collaborate or Navisworks for coordination.");
    } else if (cadDays > bimDays * 2) {
       findings.push("Usage is heavily skewed towards AutoCAD-based workflows. There may be opportunities to transition specific teams to BIM tools like Revit or Civil 3D for better efficiency.");
    }

    // 3. Data & Model Management
    const mgmtTools = ['docs', 'vault', 'construction cloud', 'bim 360', 'shotgrid'];
    const hasMgmt = lowerNames.some(name => mgmtTools.some(tool => name.includes(tool)));
    
    if (hasMgmt) {
      findings.push("Active usage of Data Management tools (Vault/ACC) detected. Ensure all project stakeholders have appropriate access levels to maintain data integrity.");
    } else {
      findings.push("Low visibility on Data Management tool usage. Recommended to review if project data is being managed centrally via Vault or Autodesk Construction Cloud.");
    }

    // 4. Manufacturing vs Visualization
    const mfgTools = ['inventor', 'fusion', 'alias'];
    const vizTools = ['3ds max', 'maya', 'v-ray', 'arnold'];
    
    const hasMfg = lowerNames.some(name => mfgTools.some(tool => name.includes(tool)));
    const hasViz = lowerNames.some(name => vizTools.some(tool => name.includes(tool)));

    if (hasMfg) {
        findings.push("Manufacturing capabilities detected (Inventor/Fusion). Consider exploring Generative Design or Nesting utilities to optimize material usage and production.");
    }

    if (hasViz) {
        findings.push("High-end visualization tools detected. Verify if cloud rendering credits are being utilized efficiently vs. local rendering hardware.");
    }

    // 5. Service Recommendations
    if (bimDays > 10) {
        findings.push("Recommendation: Enhance team efficiency with 'Revit Productivity Training' or 'BIM Management Services' to optimize your high Revit usage.");
    }

    if (cadDays > 50) {
        findings.push("Recommendation: Consider 'AutoCAD Advanced Training' to ensure your team is leveraging the full power of AutoCAD toolsets.");
    }

    if (hasMfg) {
        findings.push("Recommendation: Adopt 'Inventor Professional Productivity Training' or 'Vault Professional Up and Ready' to streamline your manufacturing data management.");
    }
    
    if (hasMgmt) {
        findings.push("Recommendation: Maximize your investment with 'Autodesk Build Essentials' or 'Vault Health Check' services to ensure robust data security.");
    }
    
    if (lowerNames.some(n => n.includes('civil 3d'))) {
        findings.push("Recommendation: Improve infrastructure workflows with 'Civil 3D Essentials Training' or 'Project Mentoring' services.");
    }

    return findings.slice(0, 5);
  }, [data]);

  return (
    <Card className="col-span-1">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex flex-col p-6 pb-7 gap-4">
          <div className="flex flex-row items-center gap-2">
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
          
          {insights.length > 0 && (
            <div className="bg-muted/50 border border-primary/20 rounded-lg overflow-hidden">
                <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/80 transition-colors"
                    onClick={() => setIsInsightsOpen(!isInsightsOpen)}
                >
                    <div className="flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-primary" />
                        <h4 className="text-primary font-semibold text-sm">Key Insights ({insights.length})</h4>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-primary transition-transform duration-200 ${isInsightsOpen ? "-rotate-180" : ""}`} />
                </div>
                
                {isInsightsOpen && (
                    <div className="px-4 pb-4 animate-in slide-in-from-top-2 fade-in duration-200">
                        <ul className="list-disc pl-4 space-y-1 text-sm text-muted-foreground pt-2 border-t border-primary/10">
                        {insights.map((insight, i) => (
                            <li 
                            key={i}
                            className={insight.startsWith("Recommendation:") ? "text-blue-600 font-medium" : ""}
                            >
                            {insight}
                            </li>
                        ))}
                        </ul>
                    </div>
                )}
            </div>
          )}
        </div>
        
        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <CardContent className="p-6 pt-0">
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
