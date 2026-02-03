import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Briefcase, 
  Database, 
  Users, 
  Layers, 
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  ChevronDown,
  UserCheck,
  ExternalLink
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";
import { calculateSectionScore, getOptimizerRecommendations, getUniqueUserCount, PRODUCT_USER_MAPPING, calculateASATieredPrice, type IndustryMode, getCategoriesForMode } from "@/lib/optimizer-logic";
import { HardDrive, GitBranch, Factory } from "lucide-react";

const AEC_CATEGORIES = [
  { key: "Model Management", icon: Database },
  { key: "Collaboration & Coordination", icon: Users },
  { key: "CAD/BIM Standards", icon: Layers },
  { key: "Support and Training", icon: GraduationCap },
  { key: "Project Delivery", icon: Briefcase }
];

const MFG_CATEGORIES = [
  { key: "Data Management", icon: HardDrive },
  { key: "PLM", icon: GitBranch },
  { key: "Construction Convergence", icon: Factory },
  { key: "Support and Training", icon: GraduationCap },
  { key: "Project Delivery", icon: Briefcase }
];

const AUTODESK_PRODUCT_URLS: Record<string, string> = {
  "Autodesk Vault Professional": "https://www.autodesk.com/products/vault",
  "Autodesk Docs": "https://www.autodesk.com/products/autodesk-docs",
  "Autodesk Navisworks Manage": "https://www.autodesk.com/products/navisworks",
  "Autodesk BIM Collaborate Pro": "https://www.autodesk.com/products/bim-collaborate",
  "Autodesk Build": "https://construction.autodesk.com/products/autodesk-build/",
  "Autodesk Revit": "https://www.autodesk.com/products/revit",
  "Autodesk AutoCAD": "https://www.autodesk.com/products/autocad",
  "Autodesk Inventor Professional": "https://www.autodesk.com/products/inventor",
  "AEC Collection": "https://www.autodesk.com/collections/architecture-engineering-construction",
  "Product Design & Manufacturing Collection": "https://www.autodesk.com/collections/product-design-manufacturing",
  "Autodesk ACC Build": "https://construction.autodesk.com/products/autodesk-build/"
};

interface OptimizerSectionProps {
  data: AnalysisResult;
  selectedServices: Set<string>;
  onSelectionChange: (services: Set<string>) => void;
  seatCounts: Record<string, number>;
  onSeatCountsChange: (counts: Record<string, number>) => void;
  userScores: Record<string, number>;
  onUserScoresChange: (scores: Record<string, number>) => void;
  touchedSliders: Set<string>;
  onTouchedSlidersChange: (touched: Set<string>) => void;
  focusAreas: Set<string>;
  onFocusAreasChange: (areas: Set<string>) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  industryMode: IndustryMode;
  productTiers: Record<string, string>;
  onProductTiersChange: (tiers: Record<string, string>) => void;
}

export function OptimizerSection({ data, selectedServices, onSelectionChange, seatCounts, onSeatCountsChange, userScores, onUserScoresChange, touchedSliders, onTouchedSlidersChange, focusAreas, onFocusAreasChange, isOpen, onOpenChange, industryMode, productTiers, onProductTiersChange }: OptimizerSectionProps) {
  const CATEGORIES = industryMode === 'AEC' ? AEC_CATEGORIES : MFG_CATEGORIES;
  const recommendations = getOptimizerRecommendations(data, userScores, industryMode);
  
  // State to track which category recommendation sections are expanded (all expanded by default)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(() => new Set(CATEGORIES.map(c => c.key)));
  // State to track which individual recommendations are expanded (all expanded by default)
  const [expandedRecs, setExpandedRecs] = useState<Set<string>>(new Set());
  
  // Reset expanded categories when industry mode changes
  useEffect(() => {
    setExpandedCategories(new Set(CATEGORIES.map(c => c.key)));
  }, [industryMode]);
  
  // Initialize expanded recs when recommendations change
  useEffect(() => {
    const allRecKeys = recommendations.flatMap(s => s.recommendations.filter(r => r.condition).map(r => r.text));
    setExpandedRecs(new Set(allRecKeys));
  }, [data, industryMode]);
  
  const toggleCategoryExpanded = (categoryKey: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(categoryKey)) {
        next.delete(categoryKey);
      } else {
        next.add(categoryKey);
      }
      return next;
    });
  };
  
  const toggleRecExpanded = (recText: string) => {
    setExpandedRecs(prev => {
      const next = new Set(prev);
      if (next.has(recText)) {
        next.delete(recText);
      } else {
        next.add(recText);
      }
      return next;
    });
  };

  // Helper to get unique user count and product abbreviation
  const getProductUserInfo = (productName: string): { count: number, abbrev: string } | null => {
    const mapping = PRODUCT_USER_MAPPING[productName];
    if (!mapping) return null;
    const count = getUniqueUserCount(data, mapping.keywords);
    return { count, abbrev: mapping.abbrev };
  };

  const handleUserScoreChange = (category: string, value: number[]) => {
    onTouchedSlidersChange(new Set(touchedSliders).add(category));
    onUserScoresChange({ ...userScores, [category]: value[0] });
  };

  const getWeightedScore = (category: string, dataScore: number): number => {
    const userScore = userScores[category] || 3;
    const weightedScore = (dataScore + (userScore * 2)) / 3;
    return Math.round(weightedScore * 10) / 10;
  };

  const getSliderColor = (value: number, isTouched: boolean): "red" | "yellow" | "lightgreen" | "green" | "grey" => {
    if (!isTouched || value === 1) return "grey";
    if (value <= 2) return "red";
    if (value <= 3) return "yellow";
    if (value <= 4) return "lightgreen";
    return "green";
  };

  // Helper to get icon
  const getIcon = (title: string) => {
    switch(title) {
        // AEC categories
        case "Model Management": return Database;
        case "Collaboration & Coordination": return Users;
        case "CAD/BIM Standards": return Layers;
        // MFG categories
        case "Data Management": return HardDrive;
        case "PLM": return GitBranch;
        case "Construction Convergence": return Factory;
        // Shared categories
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

  const handleSeatCountChange = (productName: string, value: number) => {
    onSeatCountsChange({ ...seatCounts, [productName]: Math.max(1, value) });
  };

  const toggleFocusArea = (category: string) => {
    const newFocusAreas = new Set(focusAreas);
    if (newFocusAreas.has(category)) {
      newFocusAreas.delete(category);
    } else {
      if (newFocusAreas.size >= 2) return;
      newFocusAreas.add(category);
    }
    onFocusAreasChange(newFocusAreas);
  };

  return (
    <div className="space-y-4">
      <div 
        className="flex items-center justify-between cursor-pointer group"
        onClick={() => onOpenChange(!isOpen)}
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
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[#1E0F69]" />
            <h3 className="text-lg font-semibold text-[#1E0F69]">Self-Assessment</h3>
            <span className="text-sm text-slate-500">(2x weight)</span>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
            <span><strong className="text-slate-700">1-2</strong> Needs Attention</span>
            <span><strong className="text-slate-700">2-3</strong> Opportunity</span>
            <span><strong className="text-slate-700">3-4</strong> Developing</span>
            <span><strong className="text-slate-700">4-5</strong> Optimized</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-3">
          {CATEGORIES.map(({ key, icon: CatIcon }) => (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <CatIcon className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-xs font-medium text-slate-700 truncate" title={key}>
                    {key.length > 20 ? key.substring(0, 20) + '...' : key}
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
                colorVariant={getSliderColor(userScores[key], touchedSliders.has(key))}
                className="w-full"
              />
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
          const badgeColor = finalScore <= 2 ? "bg-red-500 text-white" : finalScore <= 3 ? "bg-yellow-500 text-white" : finalScore <= 4 ? "bg-emerald-400 text-white" : "bg-emerald-600 text-white";

          return (
            <Card key={index} className={`bg-white border-slate-200 hover:border-primary/50 transition-colors flex flex-col shadow-sm ${focusAreas.has(section.title) ? 'ring-2 ring-[#EB9105] border-[#EB9105]' : ''}`}>
              <CardHeader className="pb-3 space-y-3">
                {/* Header with icon, title, and focus checkbox */}
                <div className="flex items-start gap-2">
                  <div className="p-1.5 bg-[#1E0F69]/10 rounded-lg shrink-0">
                    <Icon className="h-4 w-4 text-[#1E0F69]" />
                  </div>
                  <CardTitle className="text-sm text-[#1E0F69] leading-snug font-semibold line-clamp-2 min-h-[2.5rem] flex-1">
                    {section.title}
                  </CardTitle>
                  <TooltipProvider delayDuration={200}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <span className="text-[10px] text-slate-400 font-medium">CSP Focus</span>
                          <Checkbox
                            id={`focus-${index}`}
                            checked={focusAreas.has(section.title)}
                            onCheckedChange={() => toggleFocusArea(section.title)}
                            className={`h-5 w-5 border-2 ${focusAreas.has(section.title) ? 'border-[#EB9105] bg-[#EB9105] data-[state=checked]:bg-[#EB9105] data-[state=checked]:border-[#EB9105]' : 'border-slate-300'}`}
                            data-testid={`checkbox-focus-${section.title.toLowerCase().replace(/\s+/g, '-')}`}
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-slate-900 text-white text-xs px-3 py-2">
                        {focusAreas.has(section.title) ? 'Remove from Focus Areas' : 'Add as Focus Area for Success Plan'}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                {/* Score display */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge className={`text-[10px] px-2 py-0.5 shrink-0 ${badgeColor}`}>
                      {label}
                    </Badge>
                    <span className={`text-lg font-bold font-mono ${color}`}>{finalScore}/5</span>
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
                  <p className="text-xs text-slate-600 leading-tight">
                    {rationale.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        const content = part.slice(2, -2);
                        const isStatistic = /\d+(%|days?|hours?|users?|times?|x\b)/i.test(content);
                        return <strong key={i} className={`font-semibold ${isStatistic ? 'text-blue-600' : 'text-slate-800'}`}>{content}</strong>;
                      }
                      return part;
                    })}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="mt-auto">
                <Collapsible open={expandedCategories.has(section.title)} onOpenChange={() => toggleCategoryExpanded(section.title)}>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 mb-2">
                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">Recommendations</span>
                    <CollapsibleTrigger asChild>
                      <button className="text-[10px] text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors" data-testid={`toggle-recs-${section.title.replace(/\s+/g, '-').toLowerCase()}`}>
                        {expandedCategories.has(section.title) ? 'Hide' : 'Show'}
                        <ChevronDown className={`w-3 h-3 transition-transform ${expandedCategories.has(section.title) ? 'rotate-180' : ''}`} />
                      </button>
                    </CollapsibleTrigger>
                  </div>
                  <CollapsibleContent>
                    <div className="space-y-3">
                      {section.recommendations.filter(r => r.condition).length > 0 ? (
                        section.recommendations.filter(r => r.condition).map((rec, i) => (
                          <Collapsible key={i} open={expandedRecs.has(rec.text)} onOpenChange={() => toggleRecExpanded(rec.text)}>
                        <div className="flex flex-col gap-1 text-sm group">
                          <div className="flex items-start gap-2">
                            <div className="mt-0.5" onClick={(e) => e.stopPropagation()}>
                              <Checkbox 
                                id={`rec-${i}-${index}`} 
                                checked={selectedServices.has(rec.text)}
                                onCheckedChange={() => toggleService(rec.text, rec.price)}
                                className="border-slate-300 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 h-4 w-4"
                              />
                            </div>
                            {rec.type === 'autodesk' ? (
                            <div className="mt-0.5 shrink-0 w-4 h-4 bg-gradient-to-br from-[#0696D7] to-[#5BC3F5] rounded-sm flex items-center justify-center">
                              <span className="text-white text-[8px] font-bold">A</span>
                            </div>
                          ) : rec.type === 'service' ? (
                            <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                          ) : rec.type === 'training' ? (
                            <GraduationCap className="h-4 w-4 text-purple-500 mt-0.5 shrink-0" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                          )}
                            <CollapsibleTrigger asChild>
                              <button className="flex items-center gap-1 text-left cursor-pointer hover:opacity-80" data-testid={`toggle-rec-${rec.text.replace(/\s+/g, '-').toLowerCase()}`}>
                                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform shrink-0 ${expandedRecs.has(rec.text) ? 'rotate-180' : ''}`} />
                                <TooltipProvider delayDuration={200}>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className={`text-xs leading-tight transition-colors underline decoration-dotted underline-offset-2 ${rec.type === 'autodesk' ? 'text-[#0696D7] font-medium' : 'text-slate-700'}`}>{rec.text}</span>
                                    </TooltipTrigger>
                              <TooltipContent side="top" className="max-w-lg p-4 text-sm leading-relaxed bg-slate-900 text-white border-slate-700">
                                <p className="font-semibold text-[#EB9105] mb-2">{rec.text}</p>
                                {rec.description.includes('•') ? (
                                  <>
                                    <p className="text-xs text-slate-300 mb-2">{rec.description.split('•')[0].trim()}</p>
                                    <ul className="space-y-1.5">
                                      {rec.description.split('•').slice(1).map((item, idx) => {
                                        const hasStatistic = /\d+%|\d+x|\d+\s*(?:days?|hours?|users?|times?)/i.test(item);
                                        const ideateModules = ['BIMLink', 'Explorer', 'Sticky', 'StyleManager', 'IdeateApps', 'Automation'];
                                        const moduleMatch = item.match(new RegExp(`^\\s*(${ideateModules.join('|')}):\\s*`));
                                        return (
                                          <li key={idx} className="flex items-start gap-2 text-xs">
                                            <span className="text-[#EB9105] mt-0.5">▸</span>
                                            {moduleMatch ? (
                                              <span className={hasStatistic ? 'text-cyan-400 font-medium' : 'text-slate-200'}>
                                                <span className="text-[#0696D7] font-semibold">{moduleMatch[1]}</span>: {item.replace(moduleMatch[0], '').trim()}
                                              </span>
                                            ) : (
                                              <span className={hasStatistic ? 'text-cyan-400 font-medium' : 'text-slate-200'}>{item.trim()}</span>
                                            )}
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  </>
                                ) : (
                                  <ul className="space-y-1.5">
                                    {rec.description.split(/[.!]\s+/).filter(s => s.trim()).map((sentence, idx) => {
                                      const hasStatistic = /\d+%|\d+x|\d+\s*(?:days?|hours?|users?|times?)/i.test(sentence);
                                      return (
                                        <li key={idx} className="flex items-start gap-2 text-xs">
                                          <span className="text-[#EB9105] mt-0.5">▸</span>
                                          <span className={hasStatistic ? 'text-cyan-400 font-medium' : 'text-slate-200'}>{sentence.trim().replace(/\.$/, '')}</span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                                {rec.type === 'autodesk' && AUTODESK_PRODUCT_URLS[rec.text] && (
                                  <a 
                                    href={AUTODESK_PRODUCT_URLS[rec.text]} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="mt-3 flex items-center gap-1.5 text-xs text-[#0696D7] hover:text-[#5BC3F5] transition-colors"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                    Learn more on autodesk.com
                                  </a>
                                )}
                              </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              </button>
                            </CollapsibleTrigger>
                          </div>
                          <CollapsibleContent>
                            <div className="pl-6 ml-0.5">
                              {(rec.shortDescription || rec.description) && (
                                <p className={`text-[10px] mb-1 leading-tight ${rec.type === 'autodesk' ? 'text-slate-500' : 'text-[#EB9105]'}`}>{rec.shortDescription || rec.description}</p>
                              )}
                              <div className="flex items-center gap-2 flex-wrap">
                             {rec.priceTiers ? (
                               <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                 <Select
                                   value={productTiers[rec.text] || Object.keys(rec.priceTiers)[0]}
                                   onValueChange={(value) => onProductTiersChange({ ...productTiers, [rec.text]: value })}
                                 >
                                   <SelectTrigger className="h-5 w-[120px] text-[10px] border-slate-300 focus:ring-[#EB9105]" data-testid={`tier-select-${rec.text.replace(/\s+/g, '-').toLowerCase()}`}>
                                     <SelectValue />
                                   </SelectTrigger>
                                   <SelectContent>
                                     {Object.entries(rec.priceTiers).map(([key, tier]) => (
                                       <SelectItem key={key} value={key} className="text-[10px]">
                                         {tier.label} - ${tier.price.toLocaleString()}
                                       </SelectItem>
                                     ))}
                                   </SelectContent>
                                 </Select>
                               </div>
                             ) : (
                               <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${rec.type === 'autodesk' ? 'text-[#0696D7] bg-[#0696D7]/10' : 'text-emerald-600 bg-emerald-50'}`}>
                                 ${rec.text === 'GRAITEC ASA Premium Support' 
                                   ? calculateASATieredPrice(seatCounts[rec.text] || data.subscriptions.totalAssets || 10).toLocaleString()
                                   : rec.price.toLocaleString()}{rec.type === 'autodesk' ? '/yr' : ''}
                               </span>
                             )}
                             {(rec.type === 'product' || rec.type === 'autodesk') && (() => {
                               const userInfo = getProductUserInfo(rec.text);
                               return userInfo !== null && userInfo.count > 0 ? (
                                 <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-600 flex items-center gap-1">
                                   <UserCheck className="w-3 h-3" />
                                   {userInfo.count} ({userInfo.abbrev})
                                 </span>
                               ) : null;
                             })()}
                             {!rec.priceTiers && (rec.type === 'autodesk' || rec.type === 'product' || rec.text === 'GRAITEC ASA Premium Support') && (
                               <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                 <span className="text-[10px] text-slate-500">×</span>
                                 <input
                                   type="number"
                                   min="1"
                                   value={seatCounts[rec.text] || (rec.text === 'GRAITEC ASA Premium Support' ? data.subscriptions.totalAssets || 10 : 1)}
                                   onChange={(e) => handleSeatCountChange(rec.text, parseInt(e.target.value) || 1)}
                                   className={`w-12 h-5 text-[10px] text-center border border-slate-300 rounded px-1 focus:outline-none ${rec.type === 'autodesk' ? 'focus:border-[#0696D7]' : 'focus:border-[#EB9105]'}`}
                                   data-testid={`seats-input-${rec.text.replace(/\s+/g, '-').toLowerCase()}`}
                                 />
                                 <span className="text-[10px] text-slate-500">seats</span>
                               </div>
                             )}
                              </div>
                            </div>
                          </CollapsibleContent>
                        </div>
                      </Collapsible>
                        ))
                      ) : (
                        <div className="text-xs text-muted-foreground italic">No specific recommendations found.</div>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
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