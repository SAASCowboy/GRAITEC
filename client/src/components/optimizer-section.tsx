import { useState, useMemo, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  ExternalLink,
  Search,
  Plus,
  X
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";
import { calculateSectionScore, getOptimizerRecommendations, getUniqueUserCount, PRODUCT_USER_MAPPING, calculateASATieredPrice, getFullCatalog, type IndustryMode, type CatalogItem, getCategoriesForMode } from "@/lib/optimizer-logic";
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
  { key: "Collaboration & Coordination", icon: Users },
  { key: "Support and Training", icon: GraduationCap },
  { key: "Design Automation", icon: Factory }
];

const AUTODESK_PRODUCT_URLS: Record<string, string> = {
  "Autodesk Vault Professional": "https://www.autodesk.com/products/vault",
  "Forma Data Management": "https://www.autodesk.com/products/autodesk-docs",
  "Autodesk Navisworks Manage": "https://www.autodesk.com/products/navisworks",
  "Forma Design Collaboration": "https://www.autodesk.com/products/bim-collaborate",
  "Forma Build": "https://construction.autodesk.com/products/autodesk-build/",
  "Forma Takeoff": "https://construction.autodesk.com/products/autodesk-takeoff/",
  "Autodesk Revit": "https://www.autodesk.com/products/revit",
  "Autodesk AutoCAD": "https://www.autodesk.com/products/autocad",
  "Autodesk Inventor Professional": "https://www.autodesk.com/products/inventor",
  "AEC Collection": "https://www.autodesk.com/collections/architecture-engineering-construction",
  "Product Design & Manufacturing Collection": "https://www.autodesk.com/collections/product-design-manufacturing",
  "Forma Build Unlimited": "https://construction.autodesk.com/products/autodesk-build/"
};

export interface CustomScorecardItem {
  text: string;
  description: string;
  shortDescription: string;
  type: string;
  price: number;
  targetCategory: string;
}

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
  customItems: CustomScorecardItem[];
  onCustomItemsChange: (items: CustomScorecardItem[]) => void;
}

export function OptimizerSection({ data, selectedServices, onSelectionChange, seatCounts, onSeatCountsChange, userScores, onUserScoresChange, touchedSliders, onTouchedSlidersChange, focusAreas, onFocusAreasChange, isOpen, onOpenChange, industryMode, productTiers, onProductTiersChange, customItems, onCustomItemsChange }: OptimizerSectionProps) {
  const CATEGORIES = industryMode === 'AEC' ? AEC_CATEGORIES : MFG_CATEGORIES;
  const recommendations = getOptimizerRecommendations(data, userScores, industryMode);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [addingToCategory, setAddingToCategory] = useState<string | null>(null);
  const [pendingItem, setPendingItem] = useState<CatalogItem | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const catalog = useMemo(() => getFullCatalog(data, industryMode), [data, industryMode]);

  const searchResults = useMemo(() => {
    if (searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    return catalog.filter(item => 
      item.text.toLowerCase().includes(q) || 
      item.shortDescription.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [searchQuery, catalog]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchResults(false);
        setAddingToCategory(null);
        setPendingItem(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddToCategory = (item: CatalogItem, category: string) => {
    const alreadyAdded = customItems.some(ci => ci.text === item.text && ci.targetCategory === category);
    if (!alreadyAdded) {
      onCustomItemsChange([...customItems, {
        text: item.text,
        description: item.description,
        shortDescription: item.shortDescription,
        type: item.type,
        price: item.price,
        targetCategory: category,
      }]);
    }
    setSearchQuery("");
    setShowSearchResults(false);
    setAddingToCategory(null);
    setPendingItem(null);
  };

  const handleRemoveCustomItem = (text: string, category: string) => {
    onCustomItemsChange(customItems.filter(ci => !(ci.text === text && ci.targetCategory === category)));
    const newSelected = new Set(selectedServices);
    newSelected.delete(text);
    onSelectionChange(newSelected);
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
        // Shared categories
        case "Support and Training": return GraduationCap;
        case "Project Delivery": return Briefcase;
        case "Design Automation": return Factory;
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
      {/* Catalog Search */}
      <div ref={searchRef} className="relative bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search GRAITEC PSO services, IP products, or Autodesk solutions to add to a scorecard..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setShowSearchResults(true); setAddingToCategory(null); setPendingItem(null); }}
            onFocus={() => setShowSearchResults(true)}
            className="w-full text-sm text-slate-700 placeholder:text-slate-400 outline-none bg-transparent"
            data-testid="input-catalog-search"
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(""); setShowSearchResults(false); setAddingToCategory(null); setPendingItem(null); }} className="text-slate-400 hover:text-slate-600" data-testid="button-clear-search">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {showSearchResults && searchQuery.length >= 2 && (
          <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
            {searchResults.length === 0 ? (
              <div className="p-3 text-sm text-slate-500 italic">No matching services or products found.</div>
            ) : (
              searchResults.map((item, idx) => (
                <div key={idx} className="border-b border-slate-100 last:border-b-0">
                  {addingToCategory !== null && pendingItem?.text === item.text ? (
                    <div className="p-3 bg-slate-50">
                      <p className="text-xs font-medium text-slate-700 mb-2">Add "{item.text}" to which scorecard?</p>
                      <div className="flex flex-wrap gap-1.5">
                        {CATEGORIES.map(({ key }) => (
                          <button
                            key={key}
                            onClick={() => handleAddToCategory(item, key)}
                            className="text-[10px] px-2.5 py-1.5 rounded-md bg-[#1E0F69] text-white hover:bg-[#1E0F69]/80 transition-colors"
                            data-testid={`button-add-to-${key.toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            {key}
                          </button>
                        ))}
                        <button
                          onClick={() => { setAddingToCategory(null); setPendingItem(null); }}
                          className="text-[10px] px-2.5 py-1.5 rounded-md bg-slate-200 text-slate-600 hover:bg-slate-300 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="p-3 hover:bg-slate-50 cursor-pointer flex items-start gap-3 transition-colors"
                      onClick={() => { setPendingItem(item); setAddingToCategory(item.sourceCategory); }}
                      data-testid={`search-result-${idx}`}
                    >
                      <div className="shrink-0 mt-0.5">
                        {item.type === 'autodesk' ? (
                          <div className="w-5 h-5 bg-gradient-to-br from-[#0696D7] to-[#5BC3F5] rounded-sm flex items-center justify-center">
                            <span className="text-white text-[8px] font-bold">A</span>
                          </div>
                        ) : item.type === 'service' ? (
                          <CheckCircle2 className="h-5 w-5 text-blue-500" />
                        ) : item.type === 'training' ? (
                          <GraduationCap className="h-5 w-5 text-purple-500" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-amber-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-800 truncate">{item.text}</span>
                          <Badge variant="outline" className="text-[9px] shrink-0 px-1.5 py-0">
                            {item.type === 'autodesk' ? 'Autodesk' : item.type === 'service' ? 'PSO' : item.type === 'training' ? 'Training' : 'Product'}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">{item.shortDescription}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono text-emerald-600">${item.price.toLocaleString()}</span>
                          <span className="text-[10px] text-slate-400">from {item.sourceCategory}</span>
                        </div>
                      </div>
                      <Plus className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
        {customItems.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-slate-100">
            {customItems.map((ci, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full bg-[#EB9105]/10 text-[#EB9105] border border-[#EB9105]/20">
                {ci.text} → {ci.targetCategory}
                <button onClick={() => handleRemoveCustomItem(ci.text, ci.targetCategory)} className="hover:text-red-500 transition-colors" data-testid={`button-remove-custom-${idx}`}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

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
                  <CardTitle className="text-sm text-[#1E0F69] leading-snug font-semibold flex-1 break-words">
                    {section.title}
                  </CardTitle>
                  <TooltipProvider delayDuration={200}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">CSP Focus</span>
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
                          <TooltipProvider delayDuration={200}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className={`text-xs leading-tight group-hover:text-emerald-600 transition-colors cursor-help underline decoration-dotted underline-offset-2 ${rec.type === 'autodesk' ? 'text-[#0696D7] font-medium' : 'text-slate-700'}`}>{rec.text}</span>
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
                        </div>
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
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-muted-foreground italic">No specific recommendations found.</div>
                  )}
                  {customItems.filter(ci => ci.targetCategory === section.title).map((ci, ci_idx) => (
                    <div key={`custom-${ci_idx}`} className="flex flex-col gap-1 text-sm group cursor-pointer border-t border-dashed border-[#EB9105]/30 pt-2" onClick={() => toggleService(ci.text, ci.price)}>
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5" onClick={(e) => e.stopPropagation()}>
                          <Checkbox 
                            checked={selectedServices.has(ci.text)}
                            onCheckedChange={() => toggleService(ci.text, ci.price)}
                            className="border-[#EB9105] data-[state=checked]:bg-[#EB9105] data-[state=checked]:border-[#EB9105] h-4 w-4"
                          />
                        </div>
                        {ci.type === 'autodesk' ? (
                          <div className="mt-0.5 shrink-0 w-4 h-4 bg-gradient-to-br from-[#0696D7] to-[#5BC3F5] rounded-sm flex items-center justify-center">
                            <span className="text-white text-[8px] font-bold">A</span>
                          </div>
                        ) : ci.type === 'service' ? (
                          <CheckCircle2 className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                        ) : ci.type === 'training' ? (
                          <GraduationCap className="h-4 w-4 text-purple-500 mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                        )}
                        <TooltipProvider delayDuration={200}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="text-xs leading-tight text-slate-700 group-hover:text-emerald-600 transition-colors flex-1 cursor-help underline decoration-dotted underline-offset-2">{ci.text}</span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-lg p-4 text-sm leading-relaxed bg-slate-900 text-white border-slate-700">
                              <p className="font-semibold text-[#EB9105] mb-2">{ci.text}</p>
                              {ci.description.includes('•') ? (
                                <>
                                  <p className="text-xs text-slate-300 mb-2">{ci.description.split('•')[0].trim()}</p>
                                  <ul className="space-y-1.5">
                                    {ci.description.split('•').slice(1).map((item, idx) => {
                                      const hasStatistic = /\d+%|\d+x|\d+\s*(?:days?|hours?|users?|times?)/i.test(item);
                                      return (
                                        <li key={idx} className="flex items-start gap-2 text-xs">
                                          <span className="text-[#EB9105] mt-0.5">▸</span>
                                          <span className={hasStatistic ? 'text-cyan-400 font-medium' : 'text-slate-200'}>{item.trim()}</span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </>
                              ) : (
                                <ul className="space-y-1.5">
                                  {ci.description.split(/[.!]\s+/).filter(s => s.trim()).map((sentence, idx) => {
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
                              {ci.type === 'autodesk' && AUTODESK_PRODUCT_URLS[ci.text] && (
                                <a
                                  href={AUTODESK_PRODUCT_URLS[ci.text]}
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
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRemoveCustomItem(ci.text, ci.targetCategory); }}
                          className="text-slate-400 hover:text-red-500 shrink-0"
                          data-testid={`button-remove-scorecard-item-${ci_idx}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <div className="pl-6 ml-0.5">
                        <p className="text-[10px] mb-1 leading-tight text-[#EB9105]">{ci.shortDescription}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${ci.type === 'autodesk' ? 'text-[#0696D7] bg-[#0696D7]/10' : 'text-emerald-600 bg-emerald-50'}`}>
                            ${ci.price.toLocaleString()}{ci.type === 'autodesk' ? '/yr' : ''}
                          </span>
                          {(ci.type === 'autodesk' || ci.type === 'product') && (
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              <span className="text-[10px] text-slate-500">×</span>
                              <input
                                type="number"
                                min="1"
                                value={seatCounts[ci.text] || 1}
                                onChange={(e) => handleSeatCountChange(ci.text, parseInt(e.target.value) || 1)}
                                className={`w-12 h-5 text-[10px] text-center border border-slate-300 rounded px-1 focus:outline-none ${ci.type === 'autodesk' ? 'focus:border-[#0696D7]' : 'focus:border-[#EB9105]'}`}
                                data-testid={`seats-input-custom-${ci.text.replace(/\s+/g, '-').toLowerCase()}`}
                              />
                              <span className="text-[10px] text-slate-500">seats</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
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