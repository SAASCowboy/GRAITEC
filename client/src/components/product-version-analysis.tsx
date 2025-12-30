import { useState, useMemo } from "react";
import { AnalysisResult } from "@/lib/excel-parser";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChevronDown, Layers, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface ProductVersionAnalysisProps {
  data: AnalysisResult;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

export function ProductVersionAnalysis({ data }: ProductVersionAnalysisProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Extract version data and summarize by year
  const versionData = useMemo(() => {
    const productVersions = data.usage.productVersions || {};
    const versionSummary: Record<string, number> = {};

    Object.values(productVersions).forEach(versions => {
      Object.entries(versions).forEach(([version, days]) => {
        // Clean version string (e.g., "2024.1" -> "2024")
        const mainVersion = version.split('.')[0];
        
        // Skip "Unknown" or invalid years if needed, but keep for completeness
        versionSummary[mainVersion] = (versionSummary[mainVersion] || 0) + days;
      });
    });

    // Convert to array for Recharts
    return Object.entries(versionSummary)
      .map(([name, value]) => ({ name: `v${name}`, value }))
      .sort((a, b) => b.value - a.value); // Sort by usage
  }, [data]);

  const totalUsageDays = versionData.reduce((sum, item) => sum + item.value, 0);

  // Custom tooltip for the pie chart
  const CustomTooltip = ({ active, payload }: any) => {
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
    <Card className="border-slate-200 shadow-sm overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full">
        <CardHeader className="bg-slate-50 border-b border-slate-100 p-0">
          <CollapsibleTrigger asChild>
            <Button 
              variant="ghost" 
              className="w-full flex items-center justify-between p-6 h-auto hover:bg-slate-100/80 rounded-none group"
            >
              <div className="flex items-center gap-4 text-left">
                <div className="bg-white p-2.5 rounded-full border border-slate-200 shadow-sm group-hover:border-slate-300 transition-colors">
                  <Layers className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    Version Year Analysis
                  </CardTitle>
                  <CardDescription className="text-slate-500 mt-1">
                    Summary of software usage by version year across all products
                  </CardDescription>
                </div>
              </div>
              <div className={`p-2 rounded-full bg-white border border-slate-200 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                <ChevronDown className="w-5 h-5 text-slate-500" />
              </div>
            </Button>
          </CollapsibleTrigger>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="p-0">
            {versionData.length > 0 ? (
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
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
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={2} stroke="#fff" />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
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
                        <h4 className="font-bold text-slate-900 text-lg mb-2">Usage Distribution</h4>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            This chart aggregates usage days for all Autodesk products by their version year. 
                            A high concentration of usage in older versions indicates an opportunity to standardize 
                            workflows on the latest releases to improve performance and file compatibility.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Versions by Usage</h5>
                        {versionData.slice(0, 3).map((item, i) => (
                            <div key={item.name} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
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
              <div className="p-12 text-center">
                <p className="text-slate-500 italic">No usage data available to analyze versions.</p>
              </div>
            )}
            
            <div className="bg-amber-50 p-4 flex gap-3 text-sm text-amber-800 border-t border-amber-100">
              <Info className="w-5 h-5 text-amber-600 shrink-0" />
              <p>
                <strong>Version Consistency:</strong> Maintaining consistent software versions across teams reduces file compatibility issues and support overhead. 
                Consider upgrading users on versions older than 3 years.
              </p>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
