import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Lightbulb, Info } from "lucide-react";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AnalysisResult } from "@/lib/excel-parser";

interface UsageChartsProps {
  data: AnalysisResult;
}

const COLORS = [
  '#EB9105', // Graitec Orange (Primary)
  '#1E0F69', // Graitec Purple (Secondary)
  '#5B5B5B', // Dark Grey (Neutral)
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#6366f1', // Indigo
  '#14b8a6'  // Teal
];

export function UsageCharts({ data: fullData }: UsageChartsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);
  
  const data = fullData.usage.chartData;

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

  // Extract version data and summarize by year
  const versionData = useMemo(() => {
    const productVersions = fullData.usage.productVersions || {};
    const versionSummary: Record<string, number> = {};

    Object.values(productVersions).forEach(versions => {
      Object.entries(versions).forEach(([version, days]) => {
        // Clean version string (e.g., "2024.1" -> "2024")
        const mainVersion = version.split('.')[0];
        
        // Exclude Cloud versions
        if (mainVersion.toLowerCase().includes('cloud') || mainVersion.toLowerCase().includes('vcloud')) return;

        versionSummary[mainVersion] = (versionSummary[mainVersion] || 0) + days;
      });
    });

    // Convert to array for Recharts
    return Object.entries(versionSummary)
      .map(([name, value]) => ({ name: `v${name}`, value }))
      .sort((a, b) => b.name.localeCompare(a.name)); // Sort by version year descending
  }, [fullData]);

  const totalUsageDays = versionData.reduce((sum, item) => sum + item.value, 0);

  // Custom tooltip for the pie chart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percent = ((data.value / totalUsageDays) * 100).toFixed(1);
      return (
        <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg">
          <p className="font-bold text-slate-800">{data.name}</p>
          <p className="text-sm text-slate-600">
            {data.value.toLocaleString()} days
            <span className="text-slate-400 mx-1">|</span>
            <span className="font-medium text-blue-600">{percent}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="col-span-1 lg:col-span-3">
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
              <CardDescription>Top products by days of usage & version analysis</CardDescription>
            </div>
          </div>
          
          {insights.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg overflow-hidden">
                <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-red-100 transition-colors"
                    onClick={() => setIsInsightsOpen(!isInsightsOpen)}
                >
                    <div className="flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-red-600" />
                        <h4 className="text-red-700 font-semibold text-sm">Key Insights ({insights.length})</h4>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-red-600 transition-transform duration-200 ${isInsightsOpen ? "-rotate-180" : ""}`} />
                </div>
                
                {isInsightsOpen && (
                    <div className="px-4 pb-4 animate-in slide-in-from-top-2 fade-in duration-200">
                        <ul className="list-disc pl-4 space-y-1 text-sm text-red-900/80 pt-2 border-t border-red-200">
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
          <CardContent className="p-6 pt-0 space-y-8 divide-y divide-slate-100">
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

            {/* Version Year Analysis Section */}
            <div className="pt-8">
                <div className="mb-6">
                    <h3 className="text-lg font-bold text-slate-900">Version Year Analysis</h3>
                    <p className="text-slate-500 text-sm">Distribution of software usage by version year</p>
                </div>
                
                {versionData.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div className="h-[300px] w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                <Pie
                                    data={versionData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    dataKey="value"
                                    label={({ name, percent }) => percent > 0.05 ? `${name} ${(percent * 100).toFixed(0)}%` : ''}
                                    labelLine={false}
                                >
                                    {versionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[(index + 5) % COLORS.length]} strokeWidth={2} stroke="#fff" />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomPieTooltip />} />
                                <Legend 
                                    layout="vertical" 
                                    verticalAlign="middle" 
                                    align="right"
                                    wrapperStyle={{ paddingLeft: "20px" }} 
                                />
                                </PieChart>
                            </ResponsiveContainer>
                            
                            {/* Center Stat */}
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                                <div className="text-2xl font-bold text-slate-800">{versionData.length}</div>
                                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Versions</div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h4 className="font-bold text-slate-900 text-sm mb-2">Why this matters</h4>
                                <p className="text-slate-500 text-sm leading-relaxed">
                                    Standardizing on the latest supported versions (e.g., 2024/2025) ensures better file compatibility, 
                                    security, and performance across your teams.
                                </p>
                            </div>

                            <div className="space-y-3">
                                <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Versions by Usage</h5>
                                {versionData.slice(0, 3).map((item, i) => (
                                    <div key={item.name} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[(i + 5) % COLORS.length] }}></div>
                                            <span className="font-medium text-slate-700">{item.name}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-sm text-slate-500">{item.value.toLocaleString()} days</span>
                                            <span className="text-xs font-bold bg-white px-2 py-1 rounded border border-slate-200 min-w-[3rem] text-center">
                                                {((item.value / totalUsageDays) * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="p-8 text-center bg-slate-50 rounded-lg">
                        <p className="text-slate-500 italic">No usage data available to analyze versions.</p>
                    </div>
                )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
