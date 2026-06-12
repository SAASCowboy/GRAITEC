import { AnalysisResult } from "@/lib/excel-parser";
import { calculateSectionScore, getOptimizerRecommendations, getFullCatalog, generateSuccessOutcomes, calculateASATieredPrice, PSO_ENGAGEMENT_DETAILS, type IndustryMode, getCategoriesForMode } from "@/lib/optimizer-logic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculateFlexCost, getSubscriptionCost } from "@/lib/pricing-estimator";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, AlertTriangle, TrendingUp, Zap, Target, ArrowRight, Printer, Trophy, BarChart3, Clock, Flag, Award, Layers, Calendar, Lightbulb, ClipboardList, Settings, FileCheck, Rocket, Shield, Database, Users, GraduationCap, Briefcase, PieChart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMemo } from "react";

interface ReportViewProps {
  data: AnalysisResult;
  selectedServices: Set<string>;
  servicesCost: number;
  flexSavings: number;
  selectedCandidates: Record<string, boolean>;
  userScores: Record<string, number>;
  outcomeStatement: string;
  focusAreas: Set<string>;
  focusSubAreas: Set<string>;
  generatedMetrics: {metric: string; target: string}[];
  userMetrics: {metric: string; target: string}[];
  seatCounts: Record<string, number>;
  generatedPhases: {
    phase: string;
    weeks: string;
    milestones: { name: string; week: number }[];
    deliverables: string[];
    activities: { task: string; owner: string; status: "milestone" | "task" }[];
  }[];
  industryMode: IndustryMode;
  companyName?: string;
}

import { HardDrive, GitBranch, Factory } from "lucide-react";

const CATEGORY_ICONS: Record<string, any> = {
  // AEC categories
  "Model Management": Database,
  "Collaboration & Coordination": Users,
  "CAD/BIM Standards": Layers,
  // MFG categories
  "Data Management": HardDrive,
  "PLM": GitBranch,
  // Shared categories
  "Support and Training": GraduationCap,
  "Project Delivery": Briefcase,
  "Design Automation": Factory
};

const SUCCESS_OUTCOMES = [
  { metric: "Design Error Reduction", target: "30%", icon: CheckCircle2 },
  { metric: "RFI Reduction", target: "40%", icon: TrendingUp },
  { metric: "Productivity Increase", target: "25%", icon: Clock },
  { metric: "Project Timeline Savings", target: "20%", icon: Calendar }
];

const EXECUTION_PHASES = [
  {
    phase: "Phase 1: Foundation",
    weeks: "Weeks 1-4",
    icon: Flag,
    color: "bg-[#EB9105]",
    milestones: [
      { name: "Kickoff Complete", week: 1 },
      { name: "Assessment Approved", week: 2 },
      { name: "Standards Defined", week: 4 }
    ],
    deliverables: [
      "Current state assessment report",
      "Technology audit & gap analysis",
      "BIM/CAD standards documentation",
      "Training needs assessment",
      "Success metrics baseline"
    ],
    activities: [
      { task: "Stakeholder kickoff meeting", owner: "GRAITEC + Client", status: "milestone" },
      { task: "Software inventory & license audit", owner: "GRAITEC", status: "task" },
      { task: "Workflow documentation & process mapping", owner: "GRAITEC", status: "task" },
      { task: "Define project standards & templates", owner: "GRAITEC + Client", status: "task" },
      { task: "Establish baseline KPIs", owner: "GRAITEC", status: "milestone" }
    ]
  },
  {
    phase: "Phase 2: Implementation",
    weeks: "Weeks 5-12",
    icon: Settings,
    color: "bg-[#1E0F69]",
    milestones: [
      { name: "Pilot Team Trained", week: 6 },
      { name: "Standards Deployed", week: 8 },
      { name: "First Project Complete", week: 12 }
    ],
    deliverables: [
      "Configured software environments",
      "Custom templates & content libraries",
      "Training materials & documentation",
      "Pilot project completed",
      "User adoption tracking dashboard"
    ],
    activities: [
      { task: "Software configuration & customization", owner: "GRAITEC", status: "task" },
      { task: "Template & library development", owner: "GRAITEC", status: "task" },
      { task: "Core team training sessions", owner: "GRAITEC", status: "milestone" },
      { task: "Pilot project execution", owner: "Client + GRAITEC", status: "task" },
      { task: "Quality gate review & feedback", owner: "GRAITEC + Client", status: "milestone" }
    ]
  },
  {
    phase: "Phase 3: Optimization",
    weeks: "Weeks 13-24",
    icon: Rocket,
    color: "bg-emerald-600",
    milestones: [
      { name: "Full Team Onboarded", week: 16 },
      { name: "Advanced Workflows Live", week: 20 },
      { name: "Efficiency Targets Met", week: 24 }
    ],
    deliverables: [
      "Organization-wide rollout complete",
      "Advanced automation workflows",
      "Performance monitoring reports",
      "Process improvement recommendations",
      "ROI measurement report"
    ],
    activities: [
      { task: "Company-wide rollout & training", owner: "GRAITEC + Client", status: "task" },
      { task: "Advanced workflow implementation", owner: "GRAITEC", status: "task" },
      { task: "Automation script development", owner: "GRAITEC", status: "task" },
      { task: "Performance review & optimization", owner: "GRAITEC", status: "milestone" },
      { task: "Process refinement based on feedback", owner: "GRAITEC + Client", status: "task" }
    ]
  },
  {
    phase: "Phase 4: Excellence",
    weeks: "Week 25+",
    icon: Shield,
    color: "bg-purple-600",
    milestones: [
      { name: "Continuous Improvement", week: 26 },
      { name: "Annual Review", week: 52 }
    ],
    deliverables: [
      "Quarterly performance reviews",
      "Continuous improvement roadmap",
      "New technology evaluations",
      "Ongoing support & maintenance",
      "Annual success assessment"
    ],
    activities: [
      { task: "Quarterly business reviews", owner: "GRAITEC + Client", status: "milestone" },
      { task: "Continuous support & troubleshooting", owner: "GRAITEC", status: "task" },
      { task: "Technology updates & upgrades", owner: "GRAITEC", status: "task" },
      { task: "New capability assessments", owner: "GRAITEC", status: "task" },
      { task: "Annual strategic planning session", owner: "GRAITEC + Client", status: "milestone" }
    ]
  }
];

function getMaturirtyLevel(score: number): string {
  if (score <= 1) return "Not Assessed";
  if (score <= 2) return "Initial";
  if (score <= 3) return "Developing";
  if (score <= 4) return "Established";
  return "Optimized";
}

export function ReportView({ data, selectedServices, servicesCost, flexSavings, selectedCandidates, userScores, outcomeStatement, focusAreas, focusSubAreas, generatedMetrics, userMetrics, seatCounts, generatedPhases, industryMode, companyName = "" }: ReportViewProps) {
  const currentDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const categories = getCategoriesForMode(industryMode);
  
  const successOutcomes = generateSuccessOutcomes(data, userScores, selectedServices, flexSavings, industryMode);
  
  const aiMetrics = generatedMetrics.slice(0, 2);
  const filledUserMetrics = userMetrics.filter(m => m.metric.trim() && m.target.trim());
  const displayMetrics = [...aiMetrics, ...filledUserMetrics];
  
  const displayPhases = generatedPhases.length > 0 ? generatedPhases : EXECUTION_PHASES;
  
  const sections = [...getCategoriesForMode(industryMode)];

  const getWeightedScore = (section: string) => {
    const { score: dataScore, rationale } = calculateSectionScore(section, data);
    const userScore = userScores[section] ?? 1;
    const weightedScore = Math.round(((dataScore + (userScore * 2)) / 3) * 10) / 10;
    return { score: weightedScore, rationale };
  };

  const getScoreLabel = (score: number) => {
    if (score > 4) return "Optimized";
    if (score > 3) return "Developing";
    if (score > 2) return "Opportunity";
    return "Needs Attention";
  };

  const scores = sections.map(title => {
    const { score, rationale } = getWeightedScore(title);
    return {
      title,
      score,
      rationale,
      label: getScoreLabel(score)
    };
  });

  // Get full recommendation details for selected services (including catalog-only items)
  const allRecommendations = getOptimizerRecommendations(data, userScores, industryMode).flatMap(s => s.recommendations);
  const fullCatalog = getFullCatalog(data, industryMode);
  const selectedServiceDetails = Array.from(selectedServices).map(serviceName => {
    return allRecommendations.find(r => r.text === serviceName)
      || fullCatalog.find(c => c.text === serviceName)
      || { text: serviceName, description: "Service details not available", price: 0 };
  });

  // Flex Analysis
  const validCandidates = data.usage.flexCandidates.filter(c => 
    c.currentSubscription && c.currentSubscription !== 'Unknown'
  );

  const selectedCandidatesList = validCandidates.filter(c => selectedCandidates[c.email]);

  // Version Year Analysis
  const versionData = useMemo(() => {
    const productVersions = data.usage.productVersions || {};
    const versionSummary: Record<string, number> = {};

    Object.values(productVersions).forEach(versions => {
      Object.entries(versions).forEach(([version, days]) => {
        const mainVersion = version.split('.')[0];
        if (mainVersion.toLowerCase().includes('cloud') || mainVersion.toLowerCase().includes('vcloud')) return;
        versionSummary[mainVersion] = (versionSummary[mainVersion] || 0) + (days as number);
      });
    });

    return Object.entries(versionSummary)
      .map(([name, value]) => ({ name: `v${name}`, value }))
      .sort((a, b) => b.name.localeCompare(a.name));
  }, [data]);

  const totalUsageDays = versionData.reduce((sum, item) => sum + item.value, 0);

  // Category Breakdown Analysis
  const categoryAnalysis = useMemo(() => {
    const usageData = Object.entries(data.usage.totalDaysByProduct).map(([name, value]) => ({ name, value }));
    
    // 2D Products - Core drafting tools only
    const products2D = ['autocad lt', 'dwg trueview', 'sketchbook'];
    
    // 3D Products - All 3D modeling tools including AutoCAD 3D toolsets
    const products3D = [
      'revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit', 'alias',
      'inventor', 'fusion', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd',
      'maya', '3ds max', 'arnold', 'motionbuilder',
      'autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d',
      'vred', 'powerinspect', 'featurecam', 'nastran', 'twinmotion', 'fabrication', 'structural bridge', 'robot structural'
    ];
    
    // Cloud Products
    const productsCloud = ['docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff', 'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest', 'construction cloud', 'acc', 'web', 'mobile', 'rendering cloud', 'tandem', 'workshop xr', 'forma', 'cloud models'];

    let days2D = 0, days3D = 0, daysCloud = 0, daysOther = 0;
    const found2D: string[] = [], found3D: string[] = [], foundCloud: string[] = [], foundOther: string[] = [];
    
    usageData.forEach(product => {
      const name = product.name.toLowerCase();
      const days = product.value;
      
      if (productsCloud.some(kw => name.includes(kw))) {
        daysCloud += days;
        foundCloud.push(product.name);
      } else if (products2D.some(kw => name.includes(kw))) {
        days2D += days;
        found2D.push(product.name);
      } else if (products3D.some(kw => name.includes(kw))) {
        days3D += days;
        found3D.push(product.name);
      } else if (name.includes('autocad')) {
        days2D += days;
        found2D.push(product.name);
      } else {
        daysOther += days;
        foundOther.push(product.name);
      }
    });

    const totalDays = days2D + days3D + daysCloud + daysOther;
    
    return {
      categories: [
        { name: '2D CAD', days: days2D, pct: totalDays > 0 ? ((days2D / totalDays) * 100).toFixed(1) : '0', products: found2D, color: '#3b82f6' },
        { name: '3D BIM/MFG', days: days3D, pct: totalDays > 0 ? ((days3D / totalDays) * 100).toFixed(1) : '0', products: found3D, color: '#10b981' },
        { name: 'Cloud', days: daysCloud, pct: totalDays > 0 ? ((daysCloud / totalDays) * 100).toFixed(1) : '0', products: foundCloud, color: '#8b5cf6' },
        { name: 'Other', days: daysOther, pct: totalDays > 0 ? ((daysOther / totalDays) * 100).toFixed(1) : '0', products: foundOther, color: '#94a3b8' }
      ].filter(c => c.days > 0),
      totalDays
    };
  }, [data]);

  // 3D Sub-category breakdown
  const subCategory3D = useMemo(() => {
    const usageData = Object.entries(data.usage.totalDaysByProduct).map(([name, value]) => ({ name, value }));
    
    const main3DProducts = [
      'revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit', 'alias',
      'inventor', 'fusion', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd',
      'maya', '3ds max', 'arnold', 'motionbuilder',
      'autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d',
      'vred', 'powerinspect', 'featurecam', 'nastran', 'twinmotion', 'fabrication', 'structural bridge', 'robot structural'
    ];
    
    const aecConstruction = ['revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit'];
    const manufacturing = ['inventor', 'fusion', 'alias', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd', 'powerinspect', 'featurecam', 'nastran', 'robot structural'];
    const mediaEntertainment = ['maya', '3ds max', 'arnold', 'motionbuilder', 'vred', 'twinmotion'];
    const autocad3DToolsets = ['autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d'];

    let daysAEC = 0, daysMFG = 0, daysMedia = 0, daysAutoCAD3D = 0;
    const foundAEC: string[] = [], foundMFG: string[] = [], foundMedia: string[] = [], foundAutoCAD3D: string[] = [];
    
    usageData.forEach(product => {
      const name = product.name.toLowerCase();
      const days = product.value;
      
      if (!main3DProducts.some(kw => name.includes(kw))) return;
      
      if (autocad3DToolsets.some(kw => name.includes(kw))) {
        daysAutoCAD3D += days;
        foundAutoCAD3D.push(product.name);
      } else if (aecConstruction.some(kw => name.includes(kw))) {
        daysAEC += days;
        foundAEC.push(product.name);
      } else if (manufacturing.some(kw => name.includes(kw))) {
        daysMFG += days;
        foundMFG.push(product.name);
      } else if (mediaEntertainment.some(kw => name.includes(kw))) {
        daysMedia += days;
        foundMedia.push(product.name);
      }
    });

    return [
      { name: 'AEC/Construction', days: daysAEC, products: foundAEC, color: '#10b981' },
      { name: 'Manufacturing', days: daysMFG, products: foundMFG, color: '#34d399' },
      { name: 'Media & Entertainment', days: daysMedia, products: foundMedia, color: '#6ee7b7' },
      { name: 'AutoCAD 3D Toolsets', days: daysAutoCAD3D, products: foundAutoCAD3D, color: '#a7f3d0' }
    ].filter(c => c.days > 0);
  }, [data]);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 text-slate-900 bg-white min-h-screen print:max-w-none print:space-y-0">
      
      {/* Print Control - Hidden when printing */}
      <div className="fixed bottom-8 right-8 z-50 print:hidden">
        <Button 
            onClick={() => window.print()} 
            size="lg" 
            className="shadow-xl rounded-full h-16 w-16 bg-slate-900 hover:bg-slate-800 text-white"
        >
            <Printer className="w-8 h-8" />
        </Button>
      </div>

      {/* Page 1: Strategic Recommendations */}
      <div className="report-page print-page p-12 print:p-6 relative bg-white shadow-sm">
        <div className="flex justify-between items-end border-b-4 border-slate-900 pb-4 mb-6 print:pb-2 print:mb-4">
            <div className="flex flex-col gap-3 print:gap-2">
                {/* GRAITEC Logo - smaller for print */}
                <img src="/graitec-logo.png" alt="Graitec Logo" className="h-24 w-auto object-contain self-start print:h-10" />
                <div>
                    <h1 className="text-4xl print:text-2xl font-extrabold tracking-tight text-slate-900 uppercase mt-1">Strategic Assessment</h1>
                    <p className="text-xl print:text-base text-slate-500 mt-1 font-light">Autodesk Investment Optimization</p>
                    {companyName && (
                      <p className="text-lg print:text-sm font-semibold text-[#1E0F69] mt-2">Prepared for: {companyName}</p>
                    )}
                </div>
            </div>
            <div className="text-right">
                <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Date</div>
                <div className="text-lg font-medium">{currentDate}</div>
            </div>
        </div>

        <div className="report-section print-section mb-6 print:mb-3 border-b-2 border-slate-100 pb-6 print:pb-3">
            <h3 className="text-2xl print:text-lg font-bold text-slate-900 mb-4 print:mb-2">Financial Summary</h3>
            <div className="grid grid-cols-3 gap-4 print:gap-2">
                <div className="p-4 print:p-2 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-sm print:text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Flex Savings</div>
                    <div className="text-3xl print:text-xl font-bold text-emerald-600">+${flexSavings.toLocaleString()}</div>
                    <p className="text-xs print:text-[10px] text-slate-400 mt-1">Projected annual reduction</p>
                </div>
                <div className="p-4 print:p-2 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-sm print:text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Optimization Investment</div>
                    <div className="text-3xl print:text-xl font-bold text-slate-900">${servicesCost.toLocaleString()}</div>
                    <p className="text-xs print:text-[10px] text-slate-400 mt-1">One-time service & training cost</p>
                </div>
                <div className="p-4 print:p-2 bg-slate-900 rounded-lg text-white">
                    <div className="text-sm print:text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Net Financial Impact</div>
                    <div className={`text-3xl print:text-xl font-bold ${flexSavings - servicesCost > 0 ? 'text-emerald-400' : 'text-white'}`}>
                        ${(flexSavings - servicesCost).toLocaleString()}
                    </div>
                    <p className="text-xs print:text-[10px] text-slate-400 mt-1">First year value realization</p>
                </div>
            </div>
        </div>

        <div className="report-section print-section mb-6 print:mb-2">
            <h2 className="text-2xl print:text-lg font-bold text-slate-800 mb-4 print:mb-2 flex items-center gap-2">
                <Target className="w-6 h-6 print:w-4 print:h-4 text-emerald-600" />
                Strategic Maturity Assessment
            </h2>
            <div className="grid grid-cols-1 gap-3 print:gap-1">
                {scores.map((s, i) => {
                    const getScoreColors = (score: number) => {
                        // Match exact colors from scorecard sliders: red-500, yellow-500, emerald-400, emerald-600
                        if (score > 4) return { bg: 'bg-emerald-600', text: 'text-white', badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-700', badgeBorder: 'border-emerald-300' };
                        if (score > 3) return { bg: 'bg-emerald-400', text: 'text-white', badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-700', badgeBorder: 'border-emerald-300' };
                        if (score > 2) return { bg: 'bg-yellow-500', text: 'text-slate-900', badgeBg: 'bg-yellow-100', badgeText: 'text-yellow-700', badgeBorder: 'border-yellow-300' };
                        return { bg: 'bg-red-500', text: 'text-white', badgeBg: 'bg-red-100', badgeText: 'text-red-700', badgeBorder: 'border-red-300' };
                    };
                    const colors = getScoreColors(s.score);
                    
                    return (
                        <div key={i} className="report-item print-item flex items-start gap-3 print:gap-2 p-3 print:p-2 border rounded-lg bg-slate-50">
                            <div className={`flex flex-col items-center justify-center w-12 h-12 print:w-10 print:h-10 rounded-full shrink-0 ${colors.bg} ${colors.text}`}>
                                <span className="text-xl print:text-lg font-bold">{s.score}</span>
                                <span className="text-[8px] print:text-[7px] font-bold uppercase">/ 5</span>
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-0.5">
                                    <h3 className="font-bold text-base print:text-sm text-slate-800">{s.title}</h3>
                                    <Badge variant="outline" className={`${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder} print:text-[10px] print:px-1 print:py-0`}>
                                        {s.label}
                                    </Badge>
                                </div>
                                <p className="text-slate-600 text-sm print:text-xs leading-snug print:leading-tight">{s.rationale}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>

        <div className="pt-6 mt-8 border-t border-slate-200 flex justify-between items-center text-sm text-slate-400 print:hidden">
            <span>GRAITEC Usage Optimizer</span>
            <span>Page 1 / 5</span>
        </div>
      </div>

      {/* Page 2: Usage Analysis */}
      <div className="report-page print-page p-12 print:p-6 relative bg-white shadow-sm mt-8 print:mt-0">
        <div className="border-b border-slate-200 pb-4 mb-6 print:pb-2 print:mb-4">
            <h2 className="text-3xl print:text-xl font-bold text-slate-900 flex items-center gap-3">
                <PieChart className="w-8 h-8 print:w-5 print:h-5 text-[#EB9105]" />
                Usage Analysis
            </h2>
            <p className="text-slate-500 mt-2 print:text-sm">Software version distribution and product category breakdown</p>
        </div>

        {/* Version Year Analysis */}
        <div className="report-section print-section mb-8 print:mb-4">
            <h3 className="text-xl print:text-base font-bold text-slate-800 mb-4 print:mb-2 flex items-center gap-2">
                <Clock className="w-5 h-5 print:w-4 print:h-4 text-slate-500" />
                Version Year Distribution
            </h3>
            <div className="grid grid-cols-2 gap-4 print:gap-2">
                {versionData.slice(0, 6).map((v, i) => {
                    const pct = totalUsageDays > 0 ? ((v.value / totalUsageDays) * 100).toFixed(1) : '0';
                    const isLatest = i === 0;
                    return (
                        <div key={v.name} className={`flex items-center justify-between p-3 print:p-2 rounded-lg border ${isLatest ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                            <div className="flex items-center gap-2">
                                <span className={`text-lg print:text-base font-bold ${isLatest ? 'text-emerald-700' : 'text-slate-700'}`}>{v.name}</span>
                                {isLatest && <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300 print:text-[10px]">Latest</Badge>}
                            </div>
                            <div className="text-right">
                                <span className={`text-lg print:text-base font-bold ${isLatest ? 'text-emerald-600' : 'text-slate-600'}`}>{pct}%</span>
                                <span className="text-sm print:text-xs text-slate-400 ml-2">({v.value.toLocaleString()} days)</span>
                            </div>
                        </div>
                    );
                })}
            </div>
            {versionData.length > 6 && (
                <p className="text-sm print:text-xs text-slate-400 mt-2">+ {versionData.length - 6} older versions</p>
            )}
        </div>

        {/* Category Breakdown */}
        <div className="report-section print-section mb-8 print:mb-4">
            <h3 className="text-xl print:text-base font-bold text-slate-800 mb-4 print:mb-2 flex items-center gap-2">
                <Layers className="w-5 h-5 print:w-4 print:h-4 text-slate-500" />
                Product Category Breakdown
            </h3>
            <div className="grid grid-cols-2 gap-4 print:gap-2">
                {categoryAnalysis.categories.map((cat) => (
                    <div key={cat.name} className="p-4 print:p-3 rounded-lg border bg-slate-50 border-slate-200">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></div>
                                <span className="font-bold text-slate-800 print:text-sm">{cat.name}</span>
                            </div>
                            <span className="text-lg print:text-base font-bold" style={{ color: cat.color }}>{cat.pct}%</span>
                        </div>
                        <div className="text-sm print:text-xs text-slate-500 mb-1">{cat.days.toLocaleString()} usage days</div>
                        <div className="text-xs print:text-[10px] text-slate-400 line-clamp-2">
                            {cat.products.slice(0, 3).join(', ')}{cat.products.length > 3 ? ` +${cat.products.length - 3} more` : ''}
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* 3D Sub-Categories */}
        {subCategory3D.length > 0 && (
            <div className="report-section print-section">
                <h3 className="text-xl print:text-base font-bold text-slate-800 mb-4 print:mb-2 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 print:w-4 print:h-4 text-emerald-500" />
                    3D Product Industries
                </h3>
                <div className="space-y-3 print:space-y-2">
                    {subCategory3D.map((sub) => {
                        const total3DDays = subCategory3D.reduce((sum, s) => sum + s.days, 0);
                        const pct = total3DDays > 0 ? ((sub.days / total3DDays) * 100).toFixed(1) : '0';
                        return (
                            <div key={sub.name} className="p-3 print:p-2 rounded-lg border bg-slate-50 border-slate-200">
                                <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: sub.color }}></div>
                                        <span className="font-semibold text-slate-700 print:text-sm">{sub.name}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm print:text-xs text-slate-500">{sub.days.toLocaleString()} days</span>
                                        <span className="text-base print:text-sm font-bold text-emerald-600">{pct}%</span>
                                    </div>
                                </div>
                                <div className="text-xs print:text-[10px] text-slate-400">
                                    {sub.products.slice(0, 4).join(', ')}{sub.products.length > 4 ? ` +${sub.products.length - 4} more` : ''}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        )}

        <div className="pt-6 mt-8 border-t border-slate-200 flex justify-between items-center text-sm text-slate-400 print:hidden">
            <span>GRAITEC Usage Optimizer</span>
            <span>Page 2 / 5</span>
        </div>
      </div>

      {/* Page 3: FLEX Analysis */}
      <div className="report-page print-page p-12 relative bg-white shadow-sm mt-8 print:mt-0">
        <div className="border-b border-slate-200 pb-4 mb-8">
            <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <Zap className="w-8 h-8 text-amber-500" />
                Flex Access Analysis
            </h2>
            <p className="text-slate-500 mt-2">Optimization opportunities through consumption-based licensing</p>
        </div>

        <div className="report-section print-section grid grid-cols-2 gap-8 mb-10">
            <Card className="bg-emerald-50 border-emerald-100">
                <CardHeader>
                    <CardTitle className="text-emerald-800">Potential Savings</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-emerald-600">
                        ${flexSavings.toLocaleString()}
                    </div>
                    <p className="text-emerald-700/80 text-sm mt-2">Annual savings by switching low-usage users to Flex</p>
                </CardContent>
            </Card>
            <Card className="bg-slate-50 border-slate-200">
                <CardHeader>
                    <CardTitle className="text-slate-800">Candidates Identified</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-slate-700">
                        {selectedCandidatesList.length} <span className="text-xl font-normal text-slate-400">users</span>
                    </div>
                    <p className="text-slate-500 text-sm mt-2">Users selected for transition to Flex tokens</p>
                </CardContent>
            </Card>
        </div>

        <div className="report-section print-section mb-6">
            <h3 className="font-bold text-lg text-slate-800 mb-4">Detailed Breakdown</h3>
            <div className="border rounded-md overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 text-slate-600 font-semibold border-b">
                        <tr>
                            <th className="p-3">User</th>
                            <th className="p-3">Current Sub</th>
                            <th className="p-3 text-right">Days Used</th>
                            <th className="p-3 text-right">Flex Cost</th>
                            <th className="p-3 text-right">Est. Savings</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {selectedCandidatesList.length > 0 ? (
                            selectedCandidatesList.map((c, i) => {
                                const subCost = getSubscriptionCost(c.currentSubscription || '');
                                const flexCost = calculateFlexCost(c.product, c.daysUsed);
                                const savings = subCost - flexCost;
                                return (
                                    <tr key={i} className="hover:bg-slate-50">
                                        <td className="p-3">
                                            <div className="font-medium text-slate-900">{c.firstName} {c.lastName}</div>
                                            <div className="text-slate-500 text-xs">{c.email}</div>
                                        </td>
                                        <td className="p-3 text-slate-600">{c.currentSubscription}</td>
                                        <td className="p-3 text-right font-mono text-slate-600">{c.daysUsed}</td>
                                        <td className="p-3 text-right font-mono text-blue-600">${flexCost.toLocaleString()}</td>
                                        <td className="p-3 text-right font-mono text-emerald-600 font-medium">+${savings.toLocaleString()}</td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-slate-500 italic">
                                    No candidates selected for Flex transition.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>

        <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 mt-4">
            <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                    <h4 className="font-semibold text-amber-800">Strategic Insight</h4>
                    <p className="text-sm text-amber-700 mt-1">
                        Transitioning these {selectedCandidatesList.length} users to Flex tokens allows you to reduce fixed subscription costs 
                        while maintaining access for occasional usage. Monitor token consumption monthly to ensure usage remains within the economical threshold.
                    </p>
                </div>
            </div>
        </div>

        <div className="pt-6 mt-8 border-t border-slate-200 flex justify-between items-center text-sm text-slate-400 print:hidden">
            <span>GRAITEC Usage Optimizer</span>
            <span>Page 3 / 5</span>
        </div>
      </div>

      {/* Page 4: Optimizer Options */}
      <div className="report-page print-page p-12 relative bg-white shadow-sm mt-8 print:mt-0">
        <div className="border-b border-slate-200 pb-4 mb-8">
            <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-blue-500" />
                Optimization Plan
            </h2>
            <p className="text-slate-500 mt-2">Recommended services to enhance workflow maturity and productivity</p>
        </div>

        <div className="report-section print-section grid grid-cols-1 gap-6 mb-10">
            {selectedServices.size > 0 ? (
                <div className="space-y-6">
                    <div className="report-item print-item flex justify-between items-center bg-slate-900 text-white p-6 rounded-lg shadow-lg">
                        <div>
                            <h3 className="text-xl font-bold">Total Investment</h3>
                            <p className="text-slate-300">Combined cost of selected services</p>
                        </div>
                        <div className="text-3xl font-mono font-bold text-emerald-400">
                            ${servicesCost.toLocaleString()}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-bold text-lg text-slate-800 border-b pb-2">Selected Enhancements</h3>
                        {selectedServiceDetails.map((service, i) => {
                            const engagement = PSO_ENGAGEMENT_DETAILS[service.text];
                            return engagement ? (
                                <div key={i} className="report-item print-item border rounded-lg bg-slate-50 border-slate-200 overflow-hidden">
                                    <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-[#1E0F69]">
                                        <div className="flex items-center gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-[#EB9105]" />
                                            <span className="font-semibold text-white text-lg">{service.text}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs text-white/70 bg-white/10 px-2 py-1 rounded">{engagement.timeline}</span>
                                            <span className="font-mono text-white bg-[#EB9105] px-2 py-1 rounded text-sm">
                                                ${service.price?.toLocaleString() || '0'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        <p className="text-slate-700 text-sm leading-relaxed">{engagement.scope}</p>
                                        <div>
                                            <h4 className="font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                                                <ClipboardList className="w-4 h-4 text-[#EB9105]" />
                                                Deliverables
                                            </h4>
                                            <ol className="space-y-1.5">
                                                {engagement.deliverables.map((d, di) => (
                                                    <li key={di} className="text-sm text-slate-600 flex gap-2">
                                                        <span className="font-bold text-[#EB9105] shrink-0">{di + 1}.</span>
                                                        <span>{d}</span>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                                                <Flag className="w-4 h-4 text-[#1E0F69]" />
                                                Engagement Phases
                                            </h4>
                                            <div className="grid grid-cols-2 gap-2">
                                                {engagement.phases.map((phase, pi) => (
                                                    <div key={pi} className="p-2.5 bg-white rounded border border-slate-200">
                                                        <div className="font-medium text-slate-800 text-xs">{phase.name}</div>
                                                        <div className="text-[#EB9105] text-xs font-medium">{phase.duration}</div>
                                                        <ul className="mt-1 space-y-0.5">
                                                            {phase.activities.map((a, ai) => (
                                                                <li key={ai} className="text-xs text-slate-500">• {a}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                                                <TrendingUp className="w-4 h-4 text-emerald-600" />
                                                Key Outcomes
                                            </h4>
                                            <ul className="space-y-1">
                                                {engagement.outcomes.map((o, oi) => (
                                                    <li key={oi} className="text-sm text-slate-600 flex gap-2">
                                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                                        <span>{o}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div key={i} className="report-item print-item p-4 border rounded-lg bg-slate-50 border-slate-200">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-blue-600" />
                                            <span className="font-medium text-slate-900 text-lg">{service.text}</span>
                                        </div>
                                        <span className="font-mono text-slate-600 bg-slate-200 px-2 py-1 rounded text-sm">
                                            ${service.text === 'GRAITEC ASA Premium Support' 
                                              ? calculateASATieredPrice(seatCounts[service.text] || data.subscriptions.totalAssets || 10).toLocaleString()
                                              : (service.price?.toLocaleString() || '0')}
                                        </span>
                                    </div>
                                    <p className="text-slate-600 text-sm leading-relaxed pl-8">
                                        {service.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                 <div className="text-center py-20 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                    <p className="text-slate-500 text-lg">No additional services selected.</p>
                    <p className="text-slate-400 text-sm mt-2">Review the Optimizer section in the dashboard to add productivity enhancements.</p>
                </div>
            )}
        </div>

        <div className="report-section print-section bg-blue-50 border border-blue-100 rounded-lg p-6">
            <h3 className="font-bold text-blue-900 mb-4">Recommended Next Steps</h3>
            
            {successOutcomes.length > 0 && (
                <div className="mb-4 p-4 bg-white rounded-lg border border-blue-200">
                    <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">Priority Focus Areas</div>
                    <div className="space-y-2">
                        {successOutcomes.map((outcome, i) => (
                            <div key={i} className="flex items-start gap-2">
                                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${outcome.priority === 'high' ? 'bg-[#EB9105]' : 'bg-slate-500'}`}>
                                    {i + 1}
                                </span>
                                <div>
                                    <span className="font-semibold text-slate-800">{outcome.title}</span>
                                    <span className="text-slate-500 text-sm"> ({outcome.category})</span>
                                    <div className="text-xs text-slate-600 mt-0.5">
                                        Target: {outcome.timeframe} | Key ROI: {outcome.roiBenchmarks[0]?.value}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <ul className="space-y-2 text-blue-800 text-sm">
                <li className="flex items-start gap-2">
                    <span className="font-bold">1.</span>
                    Review this report and Success Plan outcomes with your GRAITEC Customer Success Manager.
                </li>
                <li className="flex items-start gap-2">
                    <span className="font-bold">2.</span>
                    Validate the Flex candidates list to confirm user roles match occasional usage patterns.
                </li>
                <li className="flex items-start gap-2">
                    <span className="font-bold">3.</span>
                    Establish baseline measurements for the target metrics identified in your Success Plan.
                </li>
                <li className="flex items-start gap-2">
                    <span className="font-bold">4.</span>
                    Schedule the selected training and services to address your priority focus areas.
                </li>
                <li className="flex items-start gap-2">
                    <span className="font-bold">5.</span>
                    Set quarterly checkpoints to track progress against ROI benchmarks.
                </li>
            </ul>
        </div>

        <div className="mt-8 border-t-2 border-slate-900 pt-8 hidden">
            <h3 className="text-2xl font-bold text-slate-900 mb-6">Financial Summary</h3>
            <div className="grid grid-cols-3 gap-6">
                <div className="p-6 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Flex Savings</div>
                    <div className="text-3xl font-bold text-emerald-600">+${flexSavings.toLocaleString()}</div>
                    <p className="text-xs text-slate-400 mt-2">Projected annual reduction</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Optimization Investment</div>
                    <div className="text-3xl font-bold text-slate-900">${servicesCost.toLocaleString()}</div>
                    <p className="text-xs text-slate-400 mt-2">One-time service & training cost</p>
                </div>
                <div className="p-6 bg-slate-900 rounded-lg text-white">
                    <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Net Financial Impact</div>
                    <div className={`text-3xl font-bold ${flexSavings - servicesCost > 0 ? 'text-emerald-400' : 'text-white'}`}>
                        ${(flexSavings - servicesCost).toLocaleString()}
                    </div>
                    <p className="text-xs text-slate-400 mt-2">First year value realization</p>
                </div>
            </div>
        </div>

        <div className="pt-6 mt-8 border-t border-slate-200 flex justify-between items-center text-sm text-slate-400 print:hidden">
            <span>GRAITEC Usage Optimizer</span>
            <span>Page 4 / 5</span>
        </div>
      </div>

      {/* Page 5: Success Plan */}
      <div className="report-page print-page p-12 print:p-6 relative bg-white shadow-sm mt-8 print:mt-0">
        <div className="border-b border-slate-200 pb-3 print:pb-2 mb-4 print:mb-3">
            <h2 className="text-3xl print:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Trophy className="w-8 h-8 print:w-5 print:h-5 text-[#EB9105]" />
                Success Plan
            </h2>
            <p className="text-slate-500 mt-1 print:text-sm">A structured roadmap to maximize your Autodesk investment</p>
        </div>

        <div className="space-y-4 print:space-y-2">
          {/* Outcome Statement */}
          <div className="bg-gradient-to-r from-[#EB9105]/5 to-[#EB9105]/10 rounded-xl p-4 print:p-3 border border-[#EB9105]/20">
            <h4 className="text-base print:text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Target className="w-4 h-4 print:w-3 print:h-3 text-[#EB9105]" />
              Outcome Statement
            </h4>
            <p 
              className="text-black text-sm print:text-xs leading-relaxed print:leading-snug"
              dangerouslySetInnerHTML={{
                __html: outcomeStatement
                  .replace(/(\d+%)/g, '<strong class="text-[#1E0F69]">$1</strong>')
                  .replace(/(12 months)/gi, '<strong class="text-[#1E0F69]">$1</strong>')
                  .replace(/(design coordination time|RFI volume|standardized BIM workflows|cloud collaboration|quality standards)/gi, '<strong class="text-[#EB9105]">$1</strong>')
              }}
            />
          </div>

          {/* Target Outcomes */}
          <div>
            <h4 className="text-base print:text-sm font-bold text-slate-900 mb-2 print:mb-1 flex items-center gap-2">
              <Award className="w-4 h-4 print:w-3 print:h-3 text-[#EB9105]" />
              Target Outcomes
            </h4>
            <div className="grid grid-cols-4 gap-2 print:gap-1">
              {displayMetrics.length > 0 ? (
                displayMetrics.map((outcome, i) => {
                  const metricIcons = [CheckCircle2, TrendingUp, Clock, Calendar];
                  const MetricIcon = metricIcons[i % metricIcons.length];
                  const isAI = i < aiMetrics.length;
                  return (
                    <div key={i} className={`rounded-lg p-3 border ${isAI ? 'bg-gradient-to-br from-[#EB9105]/5 to-[#1E0F69]/5 border-[#EB9105]/20' : 'bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <MetricIcon className="w-5 h-5 text-[#1E0F69]" />
                        <span className={`text-[8px] px-1 py-0.5 rounded font-medium ${isAI ? 'bg-[#1E0F69]/10 text-[#1E0F69]' : 'bg-slate-100 text-slate-500'}`}>
                          {isAI ? 'AI' : 'Custom'}
                        </span>
                      </div>
                      <div className="text-xl font-bold text-[#EB9105]">{outcome.target}</div>
                      <div className="text-xs text-slate-600">{outcome.metric}</div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-4 text-center py-8 text-slate-400 text-sm border border-dashed border-slate-300 rounded-lg">
                  No target outcomes defined. Generate AI metrics or add custom outcomes in the Success Plan.
                </div>
              )}
            </div>
          </div>

          {/* Focus Areas */}
          {focusAreas.size > 0 && (
            <div className="bg-[#EB9105]/10 rounded-lg p-3 border border-[#EB9105]/30">
              <h4 className="text-xs font-bold text-[#EB9105] mb-2 flex items-center gap-1">
                <Target className="w-3 h-3" />
                Focus Areas ({focusAreas.size})
              </h4>
              <div className="flex flex-wrap gap-1">
                {Array.from(focusAreas).map((area, i) => (
                  <span key={i} className="px-2 py-0.5 bg-[#EB9105] text-white rounded-full text-xs font-medium">
                    {area}
                  </span>
                ))}
              </div>
              {focusSubAreas.size > 0 && (
                <div className="mt-2 pt-2 border-t border-[#EB9105]/30">
                  <h5 className="text-[10px] font-semibold text-[#EB9105]/80 mb-1">Specific Improvement Areas:</h5>
                  <div className="flex flex-wrap gap-1">
                    {Array.from(focusSubAreas).map((subArea, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white text-[#EB9105] border border-[#EB9105]/50 rounded-full text-[10px] font-medium">
                        {subArea}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Maturity Assessment */}
          <div>
            <h4 className="text-base print:text-sm font-bold text-slate-900 mb-2 print:mb-1 flex items-center gap-2">
              <Layers className="w-4 h-4 print:w-3 print:h-3 text-[#EB9105]" />
              Maturity Assessment
            </h4>
            <div className="grid grid-cols-5 gap-2 print:gap-1">
              {sections.map((section, i) => {
                const score = userScores[section] || 1;
                const Icon = CATEGORY_ICONS[section] || Layers;
                const isFocusArea = focusAreas.has(section);
                const scoreColor = score <= 1 ? 'text-slate-400' : score <= 2 ? 'text-red-600' : score <= 3 ? 'text-yellow-600' : score <= 4 ? 'text-emerald-500' : 'text-emerald-700';
                const badgeColor = score <= 1 ? 'bg-slate-400' : score <= 2 ? 'bg-red-500' : score <= 3 ? 'bg-yellow-500' : score <= 4 ? 'bg-emerald-400' : 'bg-emerald-600';
                const progressColor = score <= 1 ? 'bg-slate-400' : score <= 2 ? 'bg-red-500' : score <= 3 ? 'bg-yellow-500' : score <= 4 ? 'bg-emerald-400' : 'bg-emerald-600';
                return (
                  <div key={i} className={`bg-white rounded-lg p-3 border shadow-sm ${isFocusArea ? 'ring-2 ring-[#EB9105] border-[#EB9105]' : 'border-slate-200'}`}>
                    <div className="flex items-center gap-1 mb-2">
                      <Icon className="w-4 h-4 text-[#1E0F69]" />
                      <span className="text-xs font-medium text-slate-600 truncate flex-1">{section}</span>
                      {isFocusArea && (
                        <span className="px-1 py-0.5 bg-[#EB9105] text-white rounded text-[8px] font-bold">FOCUS</span>
                      )}
                    </div>
                    <div className="flex items-end gap-1 mb-1">
                      <span className={`text-xl font-bold ${scoreColor}`}>{score}</span>
                      <span className="text-xs text-slate-400">/5</span>
                    </div>
                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-full ${progressColor} rounded-full`} style={{ width: `${(score / 5) * 100}%` }} />
                    </div>
                    <span className={`inline-block mt-1 px-1.5 py-0.5 rounded text-xs font-medium ${badgeColor} text-white`}>
                      {getMaturirtyLevel(score)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Execution Plan */}
          <div>
            <h4 className="text-base print:text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 print:w-3 print:h-3 text-[#EB9105]" />
              Execution Plan
              {generatedPhases.length > 0 && (
                <span className="text-[10px] print:text-[8px] font-normal text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full">AI-Generated</span>
              )}
            </h4>
            <p className="text-[10px] print:text-[8px] text-slate-600 mb-2 print:mb-1">
              {generatedPhases.length > 0 ? "AI-generated roadmap based on your scorecard, focus areas, outcome, and target metrics." : "Detailed roadmap with milestones, deliverables, and responsibilities for successful implementation."}
            </p>
            <div className="space-y-2 print:space-y-1">
              {displayPhases.map((phase, phaseIdx) => {
                const phaseIcons = [Flag, Settings, Rocket, Shield];
                const phaseColors = ["bg-[#EB9105]", "bg-[#1E0F69]", "bg-emerald-600", "bg-purple-600"];
                const PhaseIcon = phaseIcons[phaseIdx % phaseIcons.length];
                const phaseColor = phaseColors[phaseIdx % phaseColors.length];
                const milestones = phase.milestones || [];
                const deliverables = phase.deliverables || [];
                const activities = phase.activities || [];
                const isAIGenerated = generatedPhases.length > 0;
                return (
                  <div key={phaseIdx} className={`execution-phase rounded-lg border overflow-hidden ${isAIGenerated ? 'border-[#EB9105]/30 bg-gradient-to-br from-[#EB9105]/5 to-[#1E0F69]/5' : 'border-slate-200 bg-slate-50'}`}>
                    <div className={`${phaseColor} text-white px-3 py-2 print:px-2 print:py-1 flex items-center justify-between`}>
                      <div className="flex items-center gap-1.5">
                        <PhaseIcon className="w-4 h-4 print:w-3 print:h-3" />
                        <div>
                          <span className="font-bold text-xs print:text-[10px]">{phase.phase}</span>
                          <span className="text-[10px] print:text-[8px] opacity-90 ml-1.5">{phase.weeks}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 flex-wrap justify-end">
                        {milestones.slice(0, 1).map((m, i) => (
                          <span key={i} className="bg-white/20 px-1.5 py-0.5 rounded-full text-[10px] print:text-[8px]">
                            {m.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="p-3 print:p-2 grid grid-cols-2 gap-3 print:gap-2">
                      <div>
                        <h6 className="font-semibold text-slate-900 mb-2 text-xs flex items-center gap-1">
                          <FileCheck className="w-3 h-3 text-[#1E0F69]" />
                          Deliverables
                        </h6>
                        <ul className="space-y-1">
                          {deliverables.map((d, i) => (
                            <li key={i} className="flex items-start gap-1 text-xs text-slate-700">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0 mt-0.5" />
                              {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h6 className="font-semibold text-slate-900 mb-2 text-xs flex items-center gap-1">
                          <ClipboardList className="w-3 h-3 text-[#1E0F69]" />
                          Activities & Ownership
                        </h6>
                        <div className="space-y-1">
                          {activities.map((a, i) => (
                            <div key={i} className={`flex items-center justify-between p-1.5 rounded text-xs ${
                              a.status === 'milestone' ? 'bg-[#EB9105]/10 border border-[#EB9105]/20' : 'bg-white border border-slate-200'
                            }`}>
                              <div className="flex items-center gap-1.5">
                                {a.status === 'milestone' ? (
                                  <Flag className="w-3 h-3 text-[#EB9105]" />
                                ) : (
                                  <div className="w-3 h-3 rounded-full border-2 border-slate-300" />
                                )}
                                <span className="text-slate-700">{a.task}</span>
                              </div>
                              <Badge variant={a.owner.includes('Client') ? 'secondary' : 'outline'} className="text-[10px] px-1.5 py-0">
                                {a.owner}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quality Gates Note */}
          <div className="p-3 bg-[#1E0F69]/5 rounded-lg border border-[#1E0F69]/20">
            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-[#1E0F69] flex-shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700">
                <span className="font-semibold text-[#1E0F69]">Quality Gates:</span> Each phase includes formal review checkpoints before progression. GRAITEC and client stakeholders jointly approve phase completion.
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 mt-8 border-t border-slate-200 flex justify-between items-center text-sm text-slate-400 print:hidden">
            <span>GRAITEC Usage Optimizer</span>
            <span>Page 5 / 5</span>
        </div>
      </div>
    </div>
  );
}
