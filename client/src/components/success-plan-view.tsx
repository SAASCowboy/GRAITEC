import { useMemo, useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { 
  Target, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Users, 
  Layers, 
  Database,
  GraduationCap,
  Briefcase,
  Factory,
  ArrowRight,
  Calendar,
  Lightbulb,
  Award,
  Flag,
  ClipboardList,
  Settings,
  FileCheck,
  Rocket,
  Shield,
  Info,
  Loader2,
  Wand2
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";
import { getOptimizerRecommendations, getFullCatalog, calculateSectionScore, calculateASATieredPrice, PSO_ENGAGEMENT_DETAILS, type IndustryMode, getCategoriesForMode } from "@/lib/optimizer-logic";
import { useToast } from "@/hooks/use-toast";

interface SuccessPlanViewProps {
  data: AnalysisResult;
  selectedServices: Set<string>;
  userScores: Record<string, number>;
  outcomeStatement: string;
  onOutcomeStatementChange: (statement: string) => void;
  focusAreas: Set<string>;
  flexSavings?: number;
  touchedSliders: Set<string>;
  focusSubAreas: Set<string>;
  onFocusSubAreasChange: (areas: Set<string>) => void;
  generatedMetrics: {metric: string; target: string}[];
  onGeneratedMetricsChange: (metrics: {metric: string; target: string}[]) => void;
  userMetrics: {metric: string; target: string}[];
  onUserMetricsChange: (metrics: {metric: string; target: string}[]) => void;
  seatCounts: Record<string, number>;
  generatedPhases: {
    phase: string;
    weeks: string;
    milestones: { name: string; week: number }[];
    deliverables: string[];
    activities: { task: string; owner: string; status: "milestone" | "task" }[];
  }[];
  onGeneratedPhasesChange: (phases: {
    phase: string;
    weeks: string;
    milestones: { name: string; week: number }[];
    deliverables: string[];
    activities: { task: string; owner: string; status: "milestone" | "task" }[];
  }[]) => void;
  industryMode: IndustryMode;
  companyName?: string;
}

const FOCUS_SUB_AREAS: Record<string, string[]> = {
  "Model Management": [
    "Common Data Environment (CDE) Strategy & Implementation",
    "File Organization & Version Control",
    "Information Requirements (EIR/AIR) Definition",
    "BIM Execution Plan (BEP) Development",
    "Data Security & Access Control",
    "Lifecycle Information Handover"
  ],
  "Collaboration & Coordination": [
    "Real-time Design Collaboration & Worksharing",
    "Model Federation & Multi-discipline Coordination",
    "Clash Detection & Issue Resolution",
    "Cloud Platform Configuration & Permissions",
    "Communication Protocols & Stakeholder Alignment",
    "Change Management & Review Workflows"
  ],
  "CAD/BIM Standards": [
    "Data & Information Management (ISO 19650 / CDE strategy)",
    "Model Structure & Authoring Practices",
    "Classification & Naming Conventions",
    "Interoperability & Open Standards",
    "Collaboration & Model Coordination Workflows",
    "Automation, Templates & Quality Control"
  ],
  "Support and Training": [
    "Skills Assessment & Gap Analysis",
    "Role-based Learning Paths & Certification",
    "Software Proficiency Development",
    "Process & Workflow Training",
    "Continuous Learning & Knowledge Sharing",
    "Change Management & Adoption Support"
  ],
  "Project Delivery": [
    "Digital Delivery Strategy & Planning",
    "Construction Sequencing & 4D/5D BIM",
    "Field Technology Integration & Mobile Access",
    "Quality Control & As-built Documentation",
    "Sustainability & Lifecycle Performance",
    "Digital Twin & Facilities Handover"
  ],
  "Design Automation": [
    "CAD-to-CAM Digital Thread",
    "Factory Layout & Process Optimization",
    "CNC Programming & Machine Integration",
    "Manufacturing Execution (MES) & Production Tracking",
    "Digital Twin & Simulation",
    "Smart Factory Automation & IoT"
  ],
  // MFG categories
  "Data Management": [
    "PDM Strategy & Implementation",
    "Version Control & Revision Management",
    "BOM Management & Accuracy",
    "File Organization & Search Optimization",
    "Engineering Data Security & IP Protection",
    "Multi-site Data Synchronization"
  ],
  "PLM": [
    "Change Management (ECR/ECO) Workflows",
    "Supplier Collaboration & Portals",
    "New Product Introduction (NPI)",
    "Quality Management & Compliance",
    "PDM-to-PLM Integration",
    "Cross-functional Visibility"
  ],
};

const FOCUS_SUB_AREA_TOOLTIPS: Record<string, string> = {
  // Model Management
  "Common Data Environment (CDE) Strategy & Implementation": "Centralized cloud platform serving as single source of truth for all project data. Enables real-time collaboration, eliminates version conflicts, and provides full audit trails per ISO 19650 standards.",
  "File Organization & Version Control": "Structured folder hierarchies with automated version tracking. Includes naming conventions, Work-in-Progress/Shared/Published workflows, and prevents working from outdated files.",
  "Information Requirements (EIR/AIR) Definition": "Define what data is needed, when, and in what format. EIR covers project delivery; AIR specifies operational data for facilities management and asset lifecycle.",
  "BIM Execution Plan (BEP) Development": "Strategic roadmap defining roles, responsibilities, standards, workflows, and deliverables. Living document updated throughout project lifecycle with clear accountability.",
  "Data Security & Access Control": "Role-based permissions ensuring only authorized users access sensitive data. Includes AES-256 encryption, multi-factor authentication, and quarterly permission audits.",
  "Lifecycle Information Handover": "Structured transfer of as-built data to facilities management using COBie format. Ensures equipment specs, warranties, and maintenance schedules flow seamlessly to operations.",
  
  // Collaboration & Coordination
  "Real-time Design Collaboration & Worksharing": "Cloud-based Revit worksharing enabling multiple users to simultaneously edit models. Eliminates local server dependencies and provides instant change visibility.",
  "Model Federation & Multi-discipline Coordination": "Combining architectural, structural, and MEP models into unified coordination views. Enables cross-discipline reviews and identifies spatial conflicts early.",
  "Clash Detection & Issue Resolution": "Automated conflict identification between building systems. Prioritize by severity, assign resolution owners, and track fixes through to verification.",
  "Cloud Platform Configuration & Permissions": "Proper setup of BIM 360/Autodesk Forma with team folders, shared spaces, and permission structures. Main model selection and role-based access for each discipline.",
  "Communication Protocols & Stakeholder Alignment": "Defined meeting cadences, issue tracking workflows, and reporting structures. Ensures all parties stay aligned with clear escalation paths.",
  "Change Management & Review Workflows": "Structured approval processes for design changes with audit trails. Automated notifications, version comparisons, and sign-off tracking.",
  
  // CAD/BIM Standards
  "Data & Information Management (ISO 19650 / CDE strategy)": "International standard for BIM information management. Defines Work-in-Progress → Shared → Published → Archived workflows with quality gates.",
  "Model Structure & Authoring Practices": "Consistent modeling conventions including worksets, phasing, design options, and view templates. Ensures models are maintainable and performant.",
  "Classification & Naming Conventions": "Standardized file naming (Project-Discipline-Zone-Level-Type-Status) and classification systems like Uniclass or OmniClass for consistent organization.",
  "Interoperability & Open Standards": "Using IFC, BCF, and IDS formats for cross-platform collaboration. Enables teams to use preferred tools while maintaining data integrity.",
  "Collaboration & Model Coordination Workflows": "Defined processes for model sharing, review cycles, and coordination meetings. Clear protocols for commenting, markup, and issue resolution.",
  "Automation, Templates & Quality Control": "Project templates, automated validation scripts, and rule-based checking. Reduces manual errors and ensures consistent deliverable quality.",
  
  // Support and Training
  "Skills Assessment & Gap Analysis": "Evaluate current team competencies against role requirements. Identify training priorities using BIM competency frameworks (technical, functional, managerial).",
  "Role-based Learning Paths & Certification": "Structured training programs tailored to job functions. Progress from BIM Technician to Coordinator to Manager with recognized certifications.",
  "Software Proficiency Development": "Hands-on training in core tools: Revit, AutoCAD, Navisworks, BIM 360. Includes specialty paths for MEP, Structure, and Civil 3D.",
  "Process & Workflow Training": "Education on BIM workflows, coordination procedures, and collaboration protocols. Ensures teams understand the 'why' behind processes.",
  "Continuous Learning & Knowledge Sharing": "Ongoing development through lunch-and-learns, mentoring, and community forums. Builds internal expertise and captures institutional knowledge.",
  "Change Management & Adoption Support": "Structured approach to BIM implementation with phased rollouts, pilot projects, and champion networks. Addresses resistance and builds buy-in.",
  
  // Project Delivery
  "Digital Delivery Strategy & Planning": "Comprehensive approach to digital project execution. Aligns BIM initiatives with business goals, defines success metrics, and allocates resources.",
  "Construction Sequencing & 4D/5D BIM": "Linking models to schedules (4D) and costs (5D) for visual planning. Optimize material delivery, crane usage, and crew sequencing.",
  "Field Technology Integration & Mobile Access": "Mobile apps for real-time site data capture. Links design models to safety inspections, quality checklists, and progress tracking.",
  "Quality Control & As-built Documentation": "Systematic verification that construction matches design. Captures deviations, generates punch lists, and documents final as-built conditions.",
  "Sustainability & Lifecycle Performance": "Energy analysis, material optimization, and lifecycle cost modeling. Supports green certifications and reduces operational costs.",
  "Digital Twin & Facilities Handover": "Creating live, data-driven building replicas for operations. Integrates IoT sensors, maintenance systems, and asset management platforms.",
  
  // MFG - Data Management
  "PDM Strategy & Implementation": "Comprehensive product data management deployment covering file organization, metadata standards, and lifecycle workflows. Foundation for engineering data control.",
  "Version Control & Revision Management": "Structured revision tracking with check-in/check-out, version history, and lifecycle states. Prevents overwriting and ensures teams work from approved releases.",
  "BOM Management & Accuracy": "Automated Bill of Materials generation and management. Links CAD assemblies to manufacturing BOMs with part numbers, quantities, and specifications.",
  "File Organization & Search Optimization": "Logical folder structures with category-based properties for fast retrieval. Reduces time wasted searching for files by up to 54%.",
  "Engineering Data Security & IP Protection": "Role-based permissions protecting sensitive engineering data. Includes encryption, audit trails, and IP protection for proprietary designs.",
  "Multi-site Data Synchronization": "Replicating engineering data across geographically distributed teams. Ensures all locations work from current, synchronized files.",
  
  // MFG - PLM
  "Change Management (ECR/ECO) Workflows": "Structured Engineering Change Request and Order processes. Automated routing, impact analysis, and approval tracking with full audit trails.",
  "Supplier Collaboration & Portals": "Secure portals for sharing specifications with suppliers. Streamlines procurement, quote management, and vendor document exchange.",
  "New Product Introduction (NPI)": "Phase-gate processes for bringing products from concept to production. Tracks milestones, deliverables, and cross-functional handoffs.",
  "Quality Management & Compliance": "Integrated quality workflows with defect tracking, CAPA processes, and compliance documentation for regulatory requirements.",
  "PDM-to-PLM Integration": "Connecting desktop PDM (Vault) to cloud PLM (Fusion Manage) for seamless data flow. Synchronizes items, BOMs, and lifecycle states.",
  "Cross-functional Visibility": "Real-time dashboards and KPIs for engineering, manufacturing, and management. Provides insight into project status and resource utilization.",
  
  // MFG - Design Automation
  "CAD-to-CAM Digital Thread": "Seamless connection from 3D CAD design to CNC machine programming. GRAITEC CMS converts Inventor/AutoCAD geometry directly to DSTV (NC1) machine files, eliminating manual re-entry. Fusion 360 CAM and HSMWorks provide integrated toolpath generation. Reduces programming errors and accelerates time from design approval to first part off the machine.",
  "Factory Layout & Process Optimization": "Autodesk Factory Design Utilities enables 2D/3D factory layout planning with parametric equipment libraries. Optimize material flow, equipment placement, and workspace ergonomics. FlexSim simulation validates layouts before physical implementation, identifying bottlenecks and testing what-if scenarios to maximize throughput.",
  "CNC Programming & Machine Integration": "Advanced CNC programming with PowerMill (5-axis), Fusion 360 CAM (2.5-5 axis), and HSMWorks. Optimized toolpath strategies reduce machining cycle time by 30%. Direct post-processor output to CNC controllers. GRAITEC CMS bridges non-CAM workflows by converting CAD geometry to machine-ready DSTV files.",
  "Manufacturing Execution (MES) & Production Tracking": "GRAITEC Advance Workshop provides real-time production tracking via TouchBox terminals on the shop floor. Track material from goods receipt through production to delivery. Automated CNC downloads, cutting optimization, stock management, subcontractor coordination, and ERP integration for accurate job costing.",
  "Digital Twin & Simulation": "Create virtual replicas of factory equipment, production lines, and workflows synchronized with real-time operational data. Autodesk FlexSim enables discrete event simulation to forecast throughput, test process changes, and optimize resource allocation before committing to physical modifications.",
  "Smart Factory Automation & IoT": "Connect design tools to IIoT sensors and factory automation systems for Industry 4.0 readiness. AutoCAD Electrical designs control systems; Fusion Operations monitors real-time machine performance. AI/ML analytics enable predictive maintenance and demand-driven production scheduling."
};

const getSliderColorVariant = (value: number): "red" | "yellow" | "lightgreen" | "green" | "grey" => {
  if (value <= 2) return "red";
  if (value <= 3) return "yellow";
  if (value <= 4) return "lightgreen";
  return "green";
};

const getScoreTextColor = (value: number): string => {
  if (value <= 2) return "text-red-600";
  if (value <= 3) return "text-yellow-600";
  if (value <= 4) return "text-emerald-500";
  return "text-emerald-700";
};

const getBadgeColor = (value: number): string => {
  if (value <= 2) return "bg-red-500 text-white";
  if (value <= 3) return "bg-yellow-500 text-white";
  if (value <= 4) return "bg-emerald-400 text-white";
  return "bg-emerald-600 text-white";
};

const getMaturityLabel = (score: number): string => {
  if (score <= 2) return "Needs Attention";
  if (score <= 3) return "Opportunity";
  if (score <= 4) return "Developing";
  return "Optimized";
};

const CATEGORY_ICONS: Record<string, any> = {
  "Model Management": Database,
  "Collaboration & Coordination": Users,
  "CAD/BIM Standards": Layers,
  "Support and Training": GraduationCap,
  "Project Delivery": Briefcase,
  "Design Automation": Factory
};

const PHASE_TIMELINE = [
  { phase: "Foundation", weeks: "1-4", focus: "Assessment & Planning" },
  { phase: "Implementation", weeks: "5-12", focus: "Rollout & Training" },
  { phase: "Optimization", weeks: "13-24", focus: "Advanced Adoption" },
  { phase: "Excellence", weeks: "25+", focus: "Continuous Improvement" }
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

const SUCCESS_OUTCOMES = [
  { metric: "Design Error Reduction", target: "30%", icon: CheckCircle2 },
  { metric: "RFI Reduction", target: "40%", icon: TrendingUp },
  { metric: "Productivity Increase", target: "25%", icon: Clock },
  { metric: "Project Timeline Savings", target: "20%", icon: Calendar }
];

export function SuccessPlanView({ data, selectedServices, userScores, outcomeStatement, onOutcomeStatementChange, focusAreas, flexSavings = 0, touchedSliders, focusSubAreas, onFocusSubAreasChange, generatedMetrics, onGeneratedMetricsChange, userMetrics, onUserMetricsChange, seatCounts, generatedPhases, onGeneratedPhasesChange, industryMode, companyName = "" }: SuccessPlanViewProps) {
  const { toast } = useToast();
  const recommendations = getOptimizerRecommendations(data, userScores, industryMode);
  const categories = getCategoriesForMode(industryMode);

  const selectedProducts = useMemo(() => {
    const fromRecommendations = recommendations
      .flatMap(cat => cat.recommendations)
      .filter(rec => selectedServices.has(rec.text));
    const displayTexts = new Set(fromRecommendations.map(r => r.text));
    const fullCatalog = getFullCatalog(data, industryMode);
    const fromCatalog = fullCatalog.filter(c => selectedServices.has(c.text) && !displayTexts.has(c.text));
    return [...fromRecommendations, ...fromCatalog];
  }, [recommendations, selectedServices, data, industryMode]);

  const categoryScores = useMemo(() => {
    return recommendations.map(cat => {
      const { score: dataScore } = calculateSectionScore(cat.title, data);
      const userScore = userScores[cat.title] || 1;
      const weightedScore = Math.round(((dataScore + (userScore * 2)) / 3) * 10) / 10;
      return {
        category: cat.title,
        score: weightedScore,
        maturityLevel: getMaturityLabel(weightedScore),
        icon: CATEGORY_ICONS[cat.title] || Layers
      };
    });
  }, [recommendations, userScores, data]);

  const overallMaturity = useMemo(() => {
    if (categoryScores.length === 0) return 1;
    return categoryScores.reduce((sum, cat) => sum + cat.score, 0) / categoryScores.length;
  }, [categoryScores]);

  // Extract products from usage data - these are allowed in AI output
  const productsFromUsageData = useMemo(() => {
    const products: string[] = [];
    // Get products from usage data
    if (data.usage?.totalDaysByProduct) {
      products.push(...Object.keys(data.usage.totalDaysByProduct));
    }
    // Get products from subscription list
    if (data.subscriptions?.list) {
      data.subscriptions.list.forEach(sub => {
        if (sub.offeringName && !products.includes(sub.offeringName)) {
          products.push(sub.offeringName);
        }
      });
    }
    return products;
  }, [data]);

  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isGeneratingMetrics, setIsGeneratingMetrics] = useState(false);

  const handleGenerateAIOutcome = useCallback(async () => {
    if (focusAreas.size === 0) return;
    
    setIsGeneratingAI(true);
    try {
      const response = await fetch('/api/generate-outcome', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryScores: categoryScores.map(c => ({ 
            category: c.category, 
            score: c.score, 
            maturityLevel: c.maturityLevel 
          })),
          focusAreas: Array.from(focusAreas),
          focusSubAreas: Array.from(focusSubAreas),
          selectedProducts: Array.from(selectedServices).filter(s => 
            !s.toLowerCase().includes('support') && !s.toLowerCase().includes('training')
          ),
          selectedServices: Array.from(selectedServices).filter(s => 
            s.toLowerCase().includes('support') || s.toLowerCase().includes('training')
          ),
          productsFromUsageData,
          industry: industryMode
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.userMessage || errorData.error || 'Failed to generate outcome');
      }
      
      const responseData = await response.json();
      onOutcomeStatementChange(responseData.outcome);
    } catch (error: any) {
      console.error('AI generation error:', error);
      toast({
        title: "Generation Failed",
        description: error.message || "Unable to generate AI outcome. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingAI(false);
    }
  }, [focusAreas, focusSubAreas, categoryScores, selectedServices, productsFromUsageData, onOutcomeStatementChange, toast, industryMode]);

  const handleGeneratePlan = useCallback(async () => {
    if (focusAreas.size === 0) return;
    
    // Build priority actions for AI context
    const priorityActionsForAI = categoryScores
      .filter(cat => cat.score <= 3)
      .map(cat => ({
        category: cat.category,
        score: cat.score,
        maturityLevel: cat.maturityLevel,
        action: getActionForCategory(cat.category, cat.score <= 2 ? "foundation" : "development"),
        priority: cat.score <= 2 ? "high" : "medium"
      }))
      .sort((a, b) => a.score - b.score);
    
    setIsGeneratingPlan(true);
    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryScores: categoryScores.map(c => ({ 
            category: c.category, 
            score: c.score, 
            maturityLevel: c.maturityLevel 
          })),
          focusAreas: Array.from(focusAreas),
          focusSubAreas: Array.from(focusSubAreas),
          selectedProducts: Array.from(selectedServices).filter(s => 
            !s.toLowerCase().includes('support') && !s.toLowerCase().includes('training')
          ),
          selectedServices: Array.from(selectedServices).filter(s => 
            s.toLowerCase().includes('support') || s.toLowerCase().includes('training')
          ),
          outcomeStatement,
          targetMetrics: generatedMetrics.length > 0 ? generatedMetrics : undefined,
          priorityActions: priorityActionsForAI,
          productsFromUsageData,
          industry: industryMode
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.userMessage || errorData.error || 'Failed to generate plan');
      }
      
      const responseData = await response.json();
      onGeneratedPhasesChange(responseData.phases);
    } catch (error: any) {
      console.error('AI plan generation error:', error);
      toast({
        title: "Generation Failed",
        description: error.message || "Unable to generate implementation plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPlan(false);
    }
  }, [focusAreas, focusSubAreas, categoryScores, selectedServices, outcomeStatement, generatedMetrics, productsFromUsageData, onGeneratedPhasesChange, toast, industryMode]);

  const handleGenerateMetrics = useCallback(async () => {
    if (focusAreas.size === 0) return;
    
    setIsGeneratingMetrics(true);
    try {
      const response = await fetch('/api/generate-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryScores: categoryScores.map(c => ({ 
            category: c.category, 
            score: c.score, 
            maturityLevel: c.maturityLevel 
          })),
          focusAreas: Array.from(focusAreas),
          focusSubAreas: Array.from(focusSubAreas),
          selectedProducts: Array.from(selectedServices),
          outcomeStatement: outcomeStatement,
          productsFromUsageData,
          industry: industryMode
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.userMessage || errorData.error || 'Failed to generate metrics');
      }
      
      const responseData = await response.json();
      onGeneratedMetricsChange(responseData.metrics);
    } catch (error: any) {
      console.error('AI metrics generation error:', error);
      toast({
        title: "Generation Failed",
        description: error.message || "Unable to generate target metrics. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingMetrics(false);
    }
  }, [focusAreas, focusSubAreas, categoryScores, selectedServices, outcomeStatement, productsFromUsageData, onGeneratedMetricsChange, toast, industryMode]);

  const priorityActions = useMemo(() => {
    const actions: { category: string; action: string; priority: "high" | "medium" | "low"; timeline: string }[] = [];
    
    categoryScores.forEach(cat => {
      if (cat.score <= 2) {
        actions.push({
          category: cat.category,
          action: getActionForCategory(cat.category, "foundation"),
          priority: "high",
          timeline: "Weeks 1-4"
        });
      } else if (cat.score <= 3) {
        actions.push({
          category: cat.category,
          action: getActionForCategory(cat.category, "development"),
          priority: "medium",
          timeline: "Weeks 5-12"
        });
      } else if (cat.score <= 4) {
        actions.push({
          category: cat.category,
          action: getActionForCategory(cat.category, "optimization"),
          priority: "low",
          timeline: "Weeks 13-24"
        });
      }
    });

    return actions.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [categoryScores]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-white">Success Plan</h2>
          {focusAreas.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Focus:</span>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(focusAreas).map((area, i) => (
                  <span key={i} className="px-2 py-0.5 bg-[#EB9105] text-white rounded-full text-xs font-medium">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        <button 
          onClick={() => window.print()}
          className="text-sm text-slate-300 hover:text-white transition-colors underline"
        >
          Print Plan
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm space-y-8">
        <div className="flex items-start gap-6 pb-6 border-b border-slate-200">
          <div className="bg-[#EB9105]/10 p-4 rounded-xl">
            <Target className="w-10 h-10 text-[#EB9105]" />
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Autodesk Optimization Success Plan</h3>
            {companyName && (
              <p className="text-lg font-semibold text-[#1E0F69] mb-2">Prepared for: {companyName}</p>
            )}
            <p className="text-slate-600 max-w-2xl">
              A structured roadmap to maximize your Autodesk investment through strategic adoption, 
              workflow optimization, and continuous improvement aligned with industry best practices.
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-500 mb-1">Overall Maturity</div>
            <div className="text-3xl font-bold text-[#1E0F69]">{overallMaturity.toFixed(1)}<span className="text-lg text-slate-400">/5</span></div>
          </div>
        </div>

        {focusAreas.size > 0 && (
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#EB9105]" />
              Focus Area Assessment
            </h4>
            <div className={`grid grid-cols-1 gap-4 ${focusAreas.size === 1 ? 'md:grid-cols-1 max-w-md' : focusAreas.size === 2 ? 'md:grid-cols-2 max-w-2xl' : focusAreas.size === 3 ? 'md:grid-cols-3' : focusAreas.size === 4 ? 'md:grid-cols-4' : 'md:grid-cols-5'}`}>
              {categoryScores.filter(cat => focusAreas.has(cat.category)).map((cat, i) => {
                const Icon = cat.icon;
                const scoreColor = getScoreTextColor(cat.score);
                const badgeColor = getBadgeColor(cat.score);
                const sliderColor = getSliderColorVariant(cat.score);
                return (
                  <div key={i} className="bg-white rounded-lg p-4 border ring-2 ring-[#EB9105] border-[#EB9105] shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-5 h-5 text-[#1E0F69]" />
                      <span className="text-xs font-medium text-slate-600 truncate flex-1">{cat.category}</span>
                      <span className="px-1.5 py-0.5 bg-[#EB9105] text-white rounded text-[10px] font-bold">FOCUS</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-2xl font-bold ${scoreColor}`}>{cat.score}</span>
                      <span className="text-sm text-slate-400">/5</span>
                    </div>
                    <Slider
                      value={[cat.score]}
                      min={1}
                      max={5}
                      step={1}
                      disabled
                      colorVariant={sliderColor}
                      className="w-full mb-2"
                    />
                    <div className="flex justify-between text-xs text-slate-400 mb-2">
                      <span>1</span>
                      <span>5</span>
                    </div>
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${badgeColor}`}>
                      {cat.maturityLevel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {Array.from(focusAreas).map((focusArea) => {
          const subAreas = FOCUS_SUB_AREAS[focusArea];
          if (!subAreas) return null;
          const selectedCountForArea = subAreas.filter(area => focusSubAreas.has(area)).length;
          const maxSelections = 3;
          const isAtLimit = selectedCountForArea >= maxSelections;
          return (
            <div key={focusArea} className="bg-gradient-to-r from-[#1E0F69]/5 to-[#1E0F69]/10 rounded-xl p-6 border border-[#1E0F69]/20">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#1E0F69]" />
                  {focusArea} Focus Areas
                </h4>
                <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                  isAtLimit ? 'bg-[#EB9105]/20 text-[#EB9105]' : 'bg-slate-100 text-slate-600'
                }`}>
                  {selectedCountForArea}/{maxSelections} selected
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">Select up to {maxSelections} specific areas to include in your outcome statement:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {subAreas.map((area, i) => {
                  const isSelected = focusSubAreas.has(area);
                  const tooltip = FOCUS_SUB_AREA_TOOLTIPS[area];
                  const isDisabled = !isSelected && isAtLimit;
                  return (
                    <HoverCard key={i} openDelay={200} closeDelay={100}>
                      <HoverCardTrigger asChild>
                        <label
                          className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
                            isDisabled 
                              ? 'bg-slate-50 border-slate-200 opacity-50 cursor-not-allowed'
                              : isSelected 
                                ? 'bg-[#1E0F69]/10 border-[#1E0F69] ring-1 ring-[#1E0F69] cursor-pointer' 
                                : 'bg-white border-slate-200 hover:border-[#1E0F69]/50 cursor-pointer'
                          }`}
                        >
                          <Checkbox
                            checked={isSelected}
                            disabled={isDisabled}
                            onCheckedChange={(checked) => {
                              if (isDisabled) return;
                              const newAreas = new Set(focusSubAreas);
                              if (checked) {
                                newAreas.add(area);
                              } else {
                                newAreas.delete(area);
                              }
                              onFocusSubAreasChange(newAreas);
                            }}
                            className="mt-0.5 data-[state=checked]:bg-[#1E0F69] data-[state=checked]:border-[#1E0F69]"
                          />
                          <div className="flex-1 flex items-start gap-1">
                            <span className={`text-sm ${isSelected ? 'text-[#1E0F69] font-medium' : 'text-slate-700'}`}>
                              {area}
                            </span>
                            <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                          </div>
                        </label>
                      </HoverCardTrigger>
                      {tooltip && (
                        <HoverCardContent 
                          className="w-80 bg-white border border-slate-200 shadow-lg"
                          side="top"
                          align="start"
                        >
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-[#1E0F69]">{area}</h4>
                            <p className="text-xs text-slate-600 leading-relaxed">{tooltip}</p>
                          </div>
                        </HoverCardContent>
                      )}
                    </HoverCard>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="bg-gradient-to-r from-[#EB9105]/5 to-[#EB9105]/10 rounded-xl p-6 border border-[#EB9105]/20">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-[#EB9105]" />
              Outcome Statement
            </h4>
            {focusAreas.size > 0 && (
              <Button
                variant="default"
                size="sm"
                onClick={handleGenerateAIOutcome}
                disabled={isGeneratingAI}
                className="flex items-center gap-2 bg-[#1E0F69] text-white hover:bg-[#2a1485] transition-colors"
                data-testid="button-ai-outcome-generator"
              >
                {isGeneratingAI ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    Generate Outcome
                  </>
                )}
              </Button>
            )}
          </div>
          <p className="text-sm text-slate-600 mb-4">
            Define your success using SMART criteria: <span className="font-semibold text-[#1E0F69]">S</span>trategic, <span className="font-semibold text-[#1E0F69]">M</span>easurable, <span className="font-semibold text-[#1E0F69]">A</span>ttainable, <span className="font-semibold text-[#1E0F69]">R</span>ealistic, <span className="font-semibold text-[#1E0F69]">T</span>imebound
          </p>
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onOutcomeStatementChange(e.currentTarget.innerText)}
            className="w-full min-h-[96px] p-6 rounded-lg border border-slate-300 focus:border-[#EB9105] focus:ring-2 focus:ring-[#EB9105]/20 outline-none text-black text-xl leading-relaxed select-text bg-white"
            data-testid="input-outcome-statement"
            dangerouslySetInnerHTML={{
              __html: outcomeStatement
                .replace(/(\d+%)/g, '<strong class="text-[#1E0F69]">$1</strong>')
                .replace(/(12 months)/gi, '<strong class="text-[#1E0F69]">$1</strong>')
                .replace(/(design coordination time|RFI volume|standardized BIM workflows|cloud collaboration|quality standards)/gi, '<strong class="text-[#EB9105]">$1</strong>')
            }}
          />
          
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#EB9105]" />
              Target Outcomes
            </h4>
            {focusAreas.size > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateMetrics}
                  disabled={isGeneratingMetrics}
                  className="flex items-center gap-2 border-[#EB9105] text-[#EB9105] hover:bg-[#EB9105] hover:text-white transition-colors"
                  data-testid="button-generate-metrics"
                >
                  {isGeneratingMetrics ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      Generate Metrics
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGeneratePlan}
                  disabled={isGeneratingPlan}
                  className="flex items-center gap-2 border-[#1E0F69] text-[#1E0F69] hover:bg-[#1E0F69] hover:text-white transition-colors"
                  data-testid="button-generate-plan"
                >
                  {isGeneratingPlan ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      Generate Plan
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* AI-Generated Metrics (first 2) */}
            {generatedMetrics.slice(0, 2).map((outcome, i) => {
              const metricDescriptions = [
                "Primary outcome metric derived from your success statement. Track this KPI monthly to measure progress toward your stated goals.",
                "Secondary outcome metric aligned with your strategic objectives. Monitor quarterly for trend analysis."
              ];
              return (
                <HoverCard key={`ai-${i}`}>
                  <HoverCardTrigger asChild>
                    <div className="rounded-lg p-4 border bg-gradient-to-br from-[#EB9105]/5 to-[#1E0F69]/5 border-[#EB9105]/20 cursor-pointer hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-2">
                        <TrendingUp className="w-6 h-6 text-[#1E0F69]" />
                        <span className="text-[10px] bg-[#1E0F69]/10 text-[#1E0F69] px-1.5 py-0.5 rounded font-medium">AI</span>
                      </div>
                      <div className="text-2xl font-bold text-[#EB9105]">{outcome.target}</div>
                      <div className="text-sm text-slate-600">{outcome.metric}</div>
                    </div>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80" align="center">
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-[#1E0F69] flex items-center gap-2">
                        <Target className="w-4 h-4 text-[#EB9105]" />
                        {outcome.metric}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{metricDescriptions[i] || metricDescriptions[0]}</p>
                      <div className="pt-2 border-t border-slate-100">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Target:</span>
                          <span className="font-semibold text-[#EB9105]">{outcome.target}</span>
                        </div>
                        <div className="flex justify-between text-xs mt-1">
                          <span className="text-slate-500">Measurement:</span>
                          <span className="text-slate-700">Monthly</span>
                        </div>
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              );
            })}
            {/* Placeholder boxes when no AI metrics */}
            {generatedMetrics.length === 0 && (
              <>
                <div className="rounded-lg p-4 border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center">
                  <TrendingUp className="w-6 h-6 text-slate-400 mb-2" />
                  <div className="text-sm text-slate-400">Click "Generate Metrics" to create AI outcomes</div>
                </div>
                <div className="rounded-lg p-4 border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center">
                  <TrendingUp className="w-6 h-6 text-slate-400 mb-2" />
                  <div className="text-sm text-slate-400">Click "Generate Metrics" to create AI outcomes</div>
                </div>
              </>
            )}
            {/* User-Editable Metrics (always shown) */}
            {userMetrics.map((metric, i) => (
              <div key={`user-${i}`} className="rounded-lg p-4 border bg-white border-slate-200 hover:border-[#EB9105]/50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <Target className="w-5 h-5 text-slate-400" />
                  <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-medium">Custom</span>
                </div>
                <input
                  type="text"
                  value={metric.target}
                  onChange={(e) => {
                    const newMetrics = [...userMetrics];
                    newMetrics[i] = { ...newMetrics[i], target: e.target.value };
                    onUserMetricsChange(newMetrics);
                  }}
                  placeholder="e.g., 25%"
                  className="w-full text-2xl font-bold text-[#EB9105] bg-transparent border-none outline-none placeholder:text-slate-300 mb-1"
                  data-testid={`input-user-metric-target-${i}`}
                />
                <input
                  type="text"
                  value={metric.metric}
                  onChange={(e) => {
                    const newMetrics = [...userMetrics];
                    newMetrics[i] = { ...newMetrics[i], metric: e.target.value };
                    onUserMetricsChange(newMetrics);
                  }}
                  placeholder="Enter metric name..."
                  className="w-full text-sm text-slate-600 bg-transparent border-none outline-none placeholder:text-slate-400"
                  data-testid={`input-user-metric-name-${i}`}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#EB9105]" />
            Implementation Timeline
          </h4>
          <div className="relative">
            <div className="absolute top-6 left-0 right-0 h-1 bg-slate-200 rounded"></div>
            <div className="grid grid-cols-4 gap-4 relative">
              {PHASE_TIMELINE.map((phase, i) => (
                <div key={i} className="text-center">
                  <div className={`w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold relative z-10 ${
                    i === 0 ? 'bg-[#EB9105]' : 'bg-[#1E0F69]'
                  }`}>
                    {i + 1}
                  </div>
                  <div className="font-semibold text-slate-900">{phase.phase}</div>
                  <div className="text-xs text-slate-500 mb-1">Weeks {phase.weeks}</div>
                  <div className="text-xs text-[#1E0F69] font-medium">{phase.focus}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#EB9105]" />
            Execution Plan
          </h4>
          <p className="text-sm text-slate-600 mb-6">
            {generatedPhases.length > 0 ? "AI-generated roadmap based on your scorecard, focus areas, outcome, and target metrics." : "Detailed roadmap with milestones, deliverables, and responsibilities for successful implementation."}
          </p>
          
          <div className="space-y-6">
            {(generatedPhases.length > 0 ? generatedPhases : EXECUTION_PHASES).map((phase, phaseIdx) => {
              const phaseIcons = [Flag, Settings, Rocket, Shield];
              const phaseColors = ["bg-[#EB9105]", "bg-[#1E0F69]", "bg-emerald-600", "bg-purple-600"];
              const PhaseIcon = phaseIcons[phaseIdx] || Flag;
              const phaseColor = phaseColors[phaseIdx] || "bg-[#1E0F69]";
              const isAIGenerated = generatedPhases.length > 0;
              
              // Filter priority actions for this phase
              const phaseTimelines = [
                ["Weeks 1-4", "high"],
                ["Weeks 5-12", "medium", "high"],
                ["Weeks 13-24", "low", "medium"],
                ["Weeks 25+", "low"]
              ];
              const phasePriorityActions = priorityActions.filter(action => {
                if (phaseIdx === 0) return action.priority === "high";
                if (phaseIdx === 1) return action.priority === "medium" || action.priority === "high";
                if (phaseIdx === 2) return action.priority === "low" || action.priority === "medium";
                return action.priority === "low";
              }).slice(0, phaseIdx === 0 ? 3 : 2);
              
              return (
                <div key={phaseIdx} className={`rounded-xl border overflow-hidden ${isAIGenerated ? 'border-[#EB9105]/30 bg-gradient-to-br from-[#EB9105]/5 to-[#1E0F69]/5' : 'border-slate-200 bg-slate-50'}`}>
                  <div className={`${phaseColor} text-white px-6 py-4 flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      <PhaseIcon className="w-6 h-6" />
                      <div>
                        <h5 className="font-bold text-lg">{phase.phase}</h5>
                        <span className="text-sm opacity-90">{phase.weeks}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap justify-end">
                      {phase.milestones.slice(0, 3).map((m, i) => (
                        <span key={i} className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium">
                          {m.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    {phasePriorityActions.length > 0 && (
                      <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-lg p-4 border border-red-200/50">
                        <h6 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                          <Lightbulb className="w-4 h-4 text-[#EB9105]" />
                          Priority Actions for This Phase
                        </h6>
                        <div className="space-y-2">
                          {phasePriorityActions.map((action, i) => (
                            <div key={i} className="flex items-center gap-3 bg-white/80 p-2 rounded-lg border border-slate-200">
                              <Badge variant={action.priority === "high" ? "destructive" : "secondary"} className="text-xs">
                                {action.priority.toUpperCase()}
                              </Badge>
                              <div className="flex-1">
                                <span className="text-sm text-slate-700">{action.action}</span>
                                <span className="text-xs text-slate-500 ml-2">({action.category})</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <h6 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                          <FileCheck className="w-4 h-4 text-[#1E0F69]" />
                          Deliverables
                        </h6>
                        <ul className="space-y-2">
                          {phase.deliverables.map((d, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                              {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h6 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                          <ClipboardList className="w-4 h-4 text-[#1E0F69]" />
                          Activities & Ownership
                        </h6>
                        <div className="space-y-2">
                          {phase.activities.map((a, i) => (
                            <div key={i} className={`flex items-center justify-between p-2 rounded-lg ${
                              a.status === 'milestone' ? 'bg-[#EB9105]/10 border border-[#EB9105]/20' : 'bg-white border border-slate-200'
                            }`}>
                              <div className="flex items-center gap-2">
                                {a.status === 'milestone' ? (
                                  <Flag className="w-4 h-4 text-[#EB9105]" />
                                ) : (
                                  <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                                )}
                                <span className="text-sm text-slate-700">{a.task}</span>
                              </div>
                              <Badge variant={a.owner.includes('Client') ? 'secondary' : 'outline'} className="text-xs">
                                {a.owner}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-6 p-4 bg-[#1E0F69]/5 rounded-lg border border-[#1E0F69]/20">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-[#1E0F69] flex-shrink-0 mt-0.5" />
              <div className="text-sm text-slate-700">
                <span className="font-semibold text-[#1E0F69]">Quality Gates:</span> Each phase includes formal review checkpoints before progression. GRAITEC and client stakeholders jointly approve phase completion based on deliverable acceptance and milestone achievement.
              </div>
            </div>
          </div>
        </div>


        {selectedProducts.length > 0 && (
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#EB9105]" />
              Selected Solutions ({selectedProducts.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedProducts.map((product, i) => {
                const engagement = PSO_ENGAGEMENT_DETAILS[product.text];
                return engagement ? (
                  <div key={i} className="col-span-1 md:col-span-2 border rounded-xl overflow-hidden border-[#1E0F69]/30">
                    <div className="flex items-center justify-between p-4 bg-[#1E0F69] text-white">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-[#EB9105]" />
                        <span className="font-semibold">{product.text}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-white/70 bg-white/10 px-2 py-1 rounded">{engagement.timeline}</span>
                        {product.price > 0 && (
                          <span className="text-sm font-mono text-white bg-[#EB9105] px-2 py-1 rounded">${product.price.toLocaleString()}/year</span>
                        )}
                      </div>
                    </div>
                    <div className="p-4 bg-gradient-to-r from-[#1E0F69]/5 to-transparent space-y-4">
                      <p className="text-sm text-slate-700 leading-relaxed">{engagement.scope}</p>
                      <div>
                        <div className="font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                          <ClipboardList className="w-4 h-4 text-[#EB9105]" />
                          Deliverables
                        </div>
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
                        <div className="font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                          <Flag className="w-4 h-4 text-[#1E0F69]" />
                          Engagement Phases
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {engagement.phases.map((phase, pi) => (
                            <div key={pi} className="p-2.5 bg-white rounded-lg border border-[#1E0F69]/15">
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
                        <div className="font-semibold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-emerald-600" />
                          Key Outcomes
                        </div>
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
                  <div key={i} className="flex items-start gap-3 p-4 bg-gradient-to-r from-[#1E0F69]/5 to-transparent rounded-lg border border-[#1E0F69]/20">
                    <ArrowRight className="w-5 h-5 text-[#EB9105] flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-slate-900">{product.text}</div>
                      <div className="text-sm text-slate-500 mt-1">{product.description}</div>
                      {product.price > 0 && (
                        <div className="text-sm font-medium text-[#EB9105] mt-2">
                          ${product.text === 'GRAITEC ASA Premium Support'
                            ? calculateASATieredPrice(seatCounts[product.text] || data.subscriptions.totalAssets || 10).toLocaleString()
                            : product.price.toLocaleString()}/year
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-gradient-to-r from-[#1E0F69] to-[#2a1485] rounded-xl p-6 text-white">
          <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#EB9105]" />
            Success Metrics & KPIs
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h5 className="font-semibold text-[#EB9105] mb-2">Quality Metrics</h5>
              <ul className="text-sm space-y-1 text-white/90">
                <li>• Design errors detected & resolved</li>
                <li>• Clash reduction percentage</li>
                <li>• Change order frequency</li>
                <li>• Rework reduction</li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-[#EB9105] mb-2">Efficiency Metrics</h5>
              <ul className="text-sm space-y-1 text-white/90">
                <li>• Project timeline reduction</li>
                <li>• RFI resolution time</li>
                <li>• Time to generate estimates</li>
                <li>• Coordination time savings</li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold text-[#EB9105] mb-2">Adoption Metrics</h5>
              <ul className="text-sm space-y-1 text-white/90">
                <li>• User activation rates</li>
                <li>• Feature adoption rates</li>
                <li>• Training completion</li>
                <li>• Support ticket volume</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 flex justify-between items-center text-sm text-slate-400">
          <div>Generated by GRAITEC Usage Optimizer</div>
          <div>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </div>
      </div>
    </div>
  );
}

function getActionForCategory(category: string, level: "foundation" | "development" | "optimization"): string {
  const actions: Record<string, Record<string, string>> = {
    // AEC categories
    "Model Management": {
      foundation: "Implement centralized file storage with Vault or Forma Data Management CDE",
      development: "Establish naming conventions and folder structures across teams",
      optimization: "Deploy automated workflows for version control and archival"
    },
    "Collaboration & Coordination": {
      foundation: "Set up Forma Design Collaboration for real-time multi-user coordination",
      development: "Implement clash detection workflows with Navisworks integration",
      optimization: "Enable cross-platform model federation and automated clash reporting"
    },
    "CAD/BIM Standards": {
      foundation: "Create standardized templates, families, and company content libraries",
      development: "Deploy IDEATE by GRAITEC tools for standards enforcement",
      optimization: "Automate QA/QC checks with custom scripts and validation tools"
    },
    "Support and Training": {
      foundation: "Conduct skills assessment and create role-based learning paths",
      development: "Implement regular training sessions with certified instructors",
      optimization: "Develop internal champions program and knowledge sharing platform"
    },
    "Project Delivery": {
      foundation: "Define project BIM execution plans and deliverable requirements",
      development: "Standardize workflows from design through construction handoff",
      optimization: "Implement digital twin capabilities for facilities management"
    },
    // MFG categories
    "Data Management": {
      foundation: "Implement Vault Professional for centralized PDM with lifecycle management",
      development: "Establish BOM standards and revision control procedures across teams",
      optimization: "Deploy automated workflows for ECO processing and data synchronization"
    },
    "PLM": {
      foundation: "Deploy Fusion Manage for change management and supplier collaboration",
      development: "Implement ECR/ECO workflows with automated routing and approvals",
      optimization: "Enable real-time cross-functional visibility with custom dashboards"
    },
    "Design Automation": {
      foundation: "Establish CAD-to-CAM digital thread with GRAITEC CMS and integrated CNC programming workflows",
      development: "Deploy Advance Workshop MES for production tracking, optimize factory layouts with Factory Design Utilities",
      optimization: "Implement digital twins with FlexSim simulation and connect IoT sensors for predictive manufacturing intelligence"
    }
  };

  return actions[category]?.[level] || "Assess current state and define improvement roadmap";
}
