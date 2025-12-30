import { useState } from "react";
import { AnalysisResult } from "@/lib/excel-parser";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChevronDown, ChevronUp, Layers, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ProductVersionAnalysisProps {
  data: AnalysisResult;
}

export function ProductVersionAnalysis({ data }: ProductVersionAnalysisProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Extract version data
  const productVersions = data.usage.productVersions || {};
  
  // Sort products by total usage days (descending)
  const sortedProducts = Object.entries(productVersions)
    .map(([product, versions]) => {
      const totalDays = Object.values(versions).reduce((sum, days) => sum + days, 0);
      return { product, versions, totalDays };
    })
    .sort((a, b) => b.totalDays - a.totalDays)
    .filter(item => item.totalDays > 0); // Filter out products with 0 days if any

  // Helper to identify outdated versions (simple heuristic: older than 3 years)
  const isOutdated = (version: string) => {
    const currentYear = new Date().getFullYear();
    const verYear = parseInt(version);
    // If version is a year (e.g., 2021) and > 3 years old
    if (!isNaN(verYear) && verYear > 2000 && verYear < currentYear - 3) return true;
    return false;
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
                    Version Usage Analysis
                  </CardTitle>
                  <CardDescription className="text-slate-500 mt-1">
                    Breakdown of software versions being utilized across the organization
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
            {sortedProducts.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {sortedProducts.map(({ product, versions, totalDays }) => {
                  // Sort versions descending (newest first usually)
                  const sortedVersions = Object.entries(versions)
                    .sort((a, b) => {
                        // Try to sort naturally or numerically
                        const vA = parseFloat(a[0]) || a[0];
                        const vB = parseFloat(b[0]) || b[0];
                        if (typeof vA === 'number' && typeof vB === 'number') return vB - vA;
                        return String(b[0]).localeCompare(String(a[0]));
                    });

                  // Calculate percentage for valid versions (excluding 'Unknown')
                  const knownVersionsTotal = sortedVersions
                    .filter(([v]) => v !== 'Unknown')
                    .reduce((sum, [_, days]) => sum + days, 0);

                  return (
                    <div key={product} className="p-6 hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-baseline justify-between mb-4">
                        <h4 className="font-bold text-slate-800 text-base">{product}</h4>
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                          {totalDays.toLocaleString()} Usage Days
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sortedVersions.map(([version, days]) => {
                          const percentage = (days / totalDays) * 100;
                          const outdated = isOutdated(version);

                          return (
                            <div key={version} className="bg-white border border-slate-200 rounded-lg p-3 relative overflow-hidden group">
                              {/* Background progress bar effect */}
                              <div 
                                className="absolute bottom-0 left-0 h-1 bg-blue-500/20" 
                                style={{ width: `${percentage}%` }}
                              />
                              
                              <div className="flex justify-between items-start mb-2 relative z-10">
                                <Badge variant={outdated ? "destructive" : "secondary"} className={`
                                  ${outdated ? 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'}
                                  font-mono text-xs border
                                `}>
                                  v{version}
                                </Badge>
                                <span className="font-bold text-slate-700 text-sm">{Math.round(percentage)}%</span>
                              </div>
                              
                              <div className="flex justify-between items-end relative z-10">
                                <span className="text-xs text-slate-500 font-medium">Usage</span>
                                <span className="text-sm font-semibold text-slate-900">{days.toLocaleString()} days</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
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
