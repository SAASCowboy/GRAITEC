import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Briefcase, 
  Database, 
  Users, 
  Layers, 
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  ChevronDown
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";
import { calculateSectionScore, getOptimizerRecommendations } from "@/lib/optimizer-logic";

interface OptimizerSectionProps {
  data: AnalysisResult;
  selectedServices: Set<string>;
  onSelectionChange: (services: Set<string>) => void;
}

export function OptimizerSection({ data, selectedServices, onSelectionChange }: OptimizerSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const recommendations = getOptimizerRecommendations(data);

  // Helper to get icon
  const getIcon = (title: string) => {
    switch(title) {
        case "Model Management": return Database;
        case "Collaboration & Coordination": return Users;
        case "CAD/BIM Standards": return Layers;
        case "Support and Training": return GraduationCap;
        case "Project Delivery": return Briefcase;
        default: return Layers;
    }
  };

  const toggleService = (serviceText: string, price: number) => {
    const newSelected = new Set(selectedServices);
    if (newSelected.has(serviceText)) {
      newSelected.delete(serviceText);
    } else {
      newSelected.add(serviceText);
    }
    onSelectionChange(newSelected);
  };

  return (
    <div className="space-y-4">
      <div 
        className="flex items-center justify-between cursor-pointer group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex flex-col space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-white group-hover:text-primary transition-colors">Optimizer</h2>
          <p className="text-slate-300 text-sm">Strategic recommendations to enhance workflow efficiency and maturity.</p>
        </div>
        <ChevronDown className={`h-6 w-6 text-white transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`} />
      </div>

      {isOpen && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {recommendations.map((section, index) => {
          const { score, label, color, rationale } = calculateSectionScore(section.title, data);
          const Icon = getIcon(section.title);
          
          // Determine status based on score roughly for the badge
          const status = score < 3 ? "Opportunity" : score === 3 ? "Active" : "Optimized";
          // Or use the logic from previous implementation if critical, but simplified here for now as logic was mixed in component
          // Actually, let's just use "Active" vs "Opportunity" based on score for visual consistency
          const statusBadge = score >= 3 ? "Active" : "Opportunity";

          return (
            <Card key={index} className="bg-white border-slate-200 hover:border-primary/50 transition-colors flex flex-col shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#1E0F69]/10 rounded-lg shrink-0">
                        <Icon className="h-5 w-5 text-[#1E0F69]" />
                      </div>
                      <CardTitle className="text-base text-[#1E0F69] leading-tight font-semibold">{section.title}</CardTitle>
                   </div>
                  <Badge variant={statusBadge === 'Active' ? 'default' : 'secondary'} className="text-xs shrink-0">
                    {statusBadge}
                  </Badge>
                </div>
                
                {/* Score Card */}
                <div className="mt-2 mb-2">
                  <div className="flex justify-between items-end mb-1">
                    <span className={`text-sm font-bold uppercase tracking-wider ${color}`}>{label}</span>
                    <span className="text-xl font-bold font-mono text-slate-700">{score}/5</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        score <= 2 ? 'bg-red-500' : 
                        score === 3 ? 'bg-yellow-500' : 
                        'bg-emerald-500'
                      }`} 
                      style={{ width: `${(score / 5) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-tight">
                    {rationale}
                  </p>
                </div>

                <CardDescription className="text-xs min-h-[20px] text-slate-500 hidden">
                    Optimization opportunities and strategic services.
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  {section.recommendations.filter(r => r.condition).length > 0 ? (
                    section.recommendations.filter(r => r.condition).map((rec, i) => (
                      <div key={i} className="flex flex-col gap-1 text-sm group cursor-pointer" onClick={() => toggleService(rec.text, rec.price)}>
                        <div className="flex items-start gap-2">
                           <div className="mt-0.5" onClick={(e) => e.stopPropagation()}>
                                <Checkbox 
                                    id={`rec-${i}-${index}`} 
                                    checked={selectedServices.has(rec.text)}
                                    onCheckedChange={() => toggleService(rec.text, rec.price)}
                                    className="border-slate-300 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 h-4 w-4"
                                />
                           </div>
                          {rec.type === 'service' ? (
                            <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                          )}
                          <span className="text-slate-700 text-xs leading-tight group-hover:text-emerald-600 transition-colors">{rec.text}</span>
                        </div>
                        <div className="pl-6 ml-0.5">
                           {(rec.shortDescription || rec.description) && (
                             <p className="text-[10px] text-[#EB9105] mb-1 leading-tight">{rec.shortDescription || rec.description}</p>
                           )}
                           <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                             ${rec.price.toLocaleString()}
                           </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-muted-foreground italic">No specific recommendations found.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      )}
    </div>
  );
}