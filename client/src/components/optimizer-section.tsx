import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { 
  Briefcase, 
  Database, 
  Users, 
  Layers, 
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  ChevronDown,
  UserCheck
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";
import { calculateSectionScore, getOptimizerRecommendations } from "@/lib/optimizer-logic";

const CATEGORIES = [
  { key: "Model Management", icon: Database },
  { key: "Collaboration & Coordination", icon: Users },
  { key: "CAD/BIM Standards", icon: Layers },
  { key: "Support and Training", icon: GraduationCap },
  { key: "Project Delivery", icon: Briefcase }
];

interface OptimizerSectionProps {
  data: AnalysisResult;
  selectedServices: Set<string>;
  onSelectionChange: (services: Set<string>) => void;
}

export function OptimizerSection({ data, selectedServices, onSelectionChange }: OptimizerSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [userScores, setUserScores] = useState<Record<string, number>>({
    "Model Management": 1,
    "Collaboration & Coordination": 1,
    "CAD/BIM Standards": 1,
    "Support and Training": 1,
    "Project Delivery": 1
  });
  const recommendations = getOptimizerRecommendations(data);

  const handleUserScoreChange = (category: string, value: number[]) => {
    setUserScores(prev => ({ ...prev, [category]: value[0] }));
  };

  const getWeightedScore = (category: string, dataScore: number): number => {
    const userScore = userScores[category] || 3;
    const weightedScore = (dataScore + (userScore * 2)) / 3;
    return Math.round(weightedScore * 10) / 10;
  };

  const getSliderColor = (value: number): "red" | "yellow" | "lightgreen" | "green" => {
    if (value <= 2) return "red";
    if (value <= 3) return "yellow";
    if (value <= 4) return "lightgreen";
    return "green";
  };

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
      <>
      {/* Self-Assessment Sliders */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <UserCheck className="h-5 w-5 text-[#1E0F69]" />
          <h3 className="text-lg font-semibold text-[#1E0F69]">Self-Assessment</h3>
          <span className="text-xs text-slate-500 ml-2">(Weighted 2x in final score)</span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 mb-4 border-b border-slate-100 pb-3">
          <span><strong className="text-slate-700">1-2</strong> = Needs Attention</span>
          <span><strong className="text-slate-700">2-3</strong> = Opportunity</span>
          <span><strong className="text-slate-700">3-4</strong> = Developing</span>
          <span><strong className="text-slate-700">4-5</strong> = Optimized</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {CATEGORIES.map(({ key, icon: CatIcon }) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CatIcon className="h-4 w-4 text-slate-500" />
                  <span className="text-xs font-medium text-slate-700 truncate" title={key}>
                    {key.length > 18 ? key.substring(0, 18) + '...' : key}
                  </span>
                </div>
                <span className="text-sm font-bold text-[#1E0F69] tabular-nums">{userScores[key]}</span>
              </div>
              <Slider
                value={[userScores[key]]}
                min={1}
                max={5}
                step={1}
                onValueChange={(v) => handleUserScoreChange(key, v)}
                colorVariant={getSliderColor(userScores[key])}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>1</span>
                <span>5</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {recommendations.map((section, index) => {
          const { score: dataScore, label: dataLabel, color: dataColor, rationale } = calculateSectionScore(section.title, data);
          const finalScore = getWeightedScore(section.title, dataScore);
          const Icon = getIcon(section.title);
          
          const label = finalScore <= 2 ? "Needs Attention" : finalScore <= 3 ? "Opportunity" : finalScore <= 4 ? "Developing" : "Optimized";
          const color = finalScore <= 2 ? "text-red-600" : finalScore <= 3 ? "text-yellow-600" : finalScore <= 4 ? "text-emerald-500" : "text-emerald-700";
          const badgeVariant = finalScore <= 2 ? "destructive" : finalScore <= 3 ? "secondary" : "default";
          const bgColor = finalScore <= 2 ? "bg-red-50 border-red-200" : finalScore <= 3 ? "bg-yellow-50 border-yellow-200" : finalScore <= 4 ? "bg-emerald-50 border-emerald-200" : "bg-emerald-100 border-emerald-300";

          return (
            <Card key={index} className={`${bgColor} hover:border-primary/50 transition-colors flex flex-col shadow-sm`}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                   <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#1E0F69]/10 rounded-lg shrink-0">
                        <Icon className="h-5 w-5 text-[#1E0F69]" />
                      </div>
                      <CardTitle className="text-base text-[#1E0F69] leading-tight font-semibold">{section.title}</CardTitle>
                   </div>
                  <Badge variant={badgeVariant} className="text-xs shrink-0">
                    {label}
                  </Badge>
                </div>
                
                {/* Score Card */}
                <div className="mt-2 mb-2">
                  <div className="flex justify-between items-end mb-1">
                    <span className={`text-sm font-bold uppercase tracking-wider ${color}`}>{label}</span>
                    <span className="text-xl font-bold font-mono text-slate-700">{finalScore}/5</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        finalScore <= 2 ? 'bg-red-500' : 
                        finalScore <= 3 ? 'bg-yellow-500' : 
                        finalScore <= 4 ? 'bg-emerald-400' :
                        'bg-emerald-600'
                      }`} 
                      style={{ width: `${(finalScore / 5) * 100}%` }}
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
      </>
      )}
    </div>
  );
}