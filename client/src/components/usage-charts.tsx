import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend, Tooltip, LineChart, Line, Area, AreaChart } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Lightbulb, Info, Sparkles, Loader2, CheckCircle, AlertTriangle, ArrowRight, Download } from "lucide-react";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AnalysisResult } from "@/lib/excel-parser";
import * as XLSX from "xlsx";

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
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [workflowAnalysis, setWorkflowAnalysis] = useState<Array<{name: string; strengths: string[]; weaknesses: string[]; recommendations: string[]}> | null>(null);
  const [workflowAnalysisLoading, setWorkflowAnalysisLoading] = useState(false);
  const [showWorkflowAnalysis, setShowWorkflowAnalysis] = useState(false);
  const [workflowAnalysisError, setWorkflowAnalysisError] = useState<string | null>(null);
  
  const data = fullData.usage.chartData;

  const top10 = data.slice(0, 10);
  const top20 = data.slice(0, 20);

  // Generate Insights - Industry-aligned analysis
  const insights = useMemo(() => {
    const findings: { category: string; insight: string }[] = [];
    const lowerNames = data.map(d => d.name.toLowerCase());
    
    // Helper to check usage
    const hasProduct = (keywords: string[]) => lowerNames.some(name => keywords.some(kw => name.includes(kw)));
    const getUsageDays = (keywords: string[]) => data
      .filter(d => keywords.some(kw => d.name.toLowerCase().includes(kw)))
      .reduce((sum, d) => sum + d.value, 0);

    // Categorize industry presence
    const hasArchitecture = hasProduct(['revit', '3ds max', 'formit', 'twinmotion']);
    const hasConstruction = hasProduct(['build', 'plangrid', 'bim 360', 'navisworks', 'takeoff', 'docs']);
    const hasManufacturing = hasProduct(['inventor', 'fusion', 'vault', 'alias', 'moldflow', 'netfabb', 'powermill', 'powershape', 'powerinspect', 'featurecam', 'nastran', 'cfd', 'vred', 'hsm', 'cam']);
    const hasCivilEngineering = hasProduct(['civil 3d', 'infraworks', 'recap', 'grading']);
    
    // Usage metrics
    const revitDays = getUsageDays(['revit']);
    const civil3dDays = getUsageDays(['civil 3d']);
    const inventorDays = getUsageDays(['inventor']);
    const fusionDays = getUsageDays(['fusion']);
    const autocadDays = getUsageDays(['autocad']);
    const navisworksDays = getUsageDays(['navisworks']);
    const vaultDays = getUsageDays(['vault']);
    const accDays = getUsageDays(['docs', 'build', 'bim 360', 'construction cloud', 'forma']);

    // === ARCHITECTURE INSIGHTS ===
    if (hasArchitecture) {
      if (revitDays > 100 && !hasProduct(['bim collaborate', 'collaborate pro', 'design collaboration'])) {
        findings.push({
          category: "Architecture",
          insight: "High Revit usage detected without cloud collaboration. Forma Design Collaboration enables real-time co-authoring across locations, reducing coordination latency by up to 50%."
        });
      }
      if (revitDays > 50 && !hasProduct(['dynamo'])) {
        findings.push({
          category: "Architecture",
          insight: "Consider Dynamo automation for repetitive Revit tasks like sheet generation, annotation, and code compliance checks to improve productivity."
        });
      }
      if (hasProduct(['3ds max', 'twinmotion']) && revitDays > 20) {
        findings.push({
          category: "Architecture",
          insight: "Visualization tools paired with Revit detected. Ensure Twinmotion for Revit integration is active for real-time walkthrough capabilities directly from BIM models."
        });
      }
    }

    // === CONSTRUCTION INSIGHTS ===
    if (hasConstruction) {
      if (navisworksDays > 20 && !hasProduct(['coordinate', 'build'])) {
        findings.push({
          category: "Construction",
          insight: "Navisworks coordination is active but cloud-based issue tracking appears limited. Forma Build centralizes clash issues, RFIs, and submittals in one connected platform."
        });
      }
      if (accDays > 10) {
        findings.push({
          category: "Construction",
          insight: "Autodesk Forma usage detected. Maximize value with Forma Connect integrations to eliminate duplicate data entry between field and finance systems."
        });
      }
      if (hasProduct(['plangrid', 'build']) && !hasProduct(['takeoff', 'cost'])) {
        findings.push({
          category: "Construction",
          insight: "Field management is active but cost integration may be underutilized. Connect field data (issues, RFIs) to cost activities for real-time budget impact visibility."
        });
      }
    }

    // === MANUFACTURING INSIGHTS ===
    if (hasManufacturing) {
      // Additional manufacturing usage metrics
      const moldflowDays = getUsageDays(['moldflow']);
      const powerMillDays = getUsageDays(['powermill']);
      const powerShapeDays = getUsageDays(['powershape']);
      const featureCAMDays = getUsageDays(['featurecam']);
      const netfabbDays = getUsageDays(['netfabb']);
      const aliasDays = getUsageDays(['alias']);
      const vredDays = getUsageDays(['vred']);
      const nastranDays = getUsageDays(['nastran']);
      const cfdDays = getUsageDays(['cfd']);
      const camDays = powerMillDays + featureCAMDays + getUsageDays(['cam', 'hsm']);
      
      // Inventor workflow insights
      if (inventorDays > 50 && !vaultDays) {
        findings.push({
          category: "Manufacturing",
          insight: "High Inventor usage without Vault detected. Implementing Vault Professional ensures version control, design reuse, BOM management, and protects IP assets with automated revision tracking."
        });
      }
      if (inventorDays > 100 && !hasProduct(['nastran', 'cfd', 'simulation'])) {
        findings.push({
          category: "Manufacturing",
          insight: "Significant Inventor design activity without simulation detected. Inventor Nastran or CFD integration enables early-stage stress/thermal analysis, reducing costly physical prototypes by up to 40%."
        });
      }
      if (inventorDays > 30 && hasProduct(['sheet metal', 'sheetmetal']) || (inventorDays > 80)) {
        findings.push({
          category: "Manufacturing",
          insight: "Sheet metal fabrication detected. Inventor 2025's enhanced Flange, Face, and Cut features with direct manipulation can accelerate enclosure and bracket design by 30%."
        });
      }
      
      // Fusion workflow insights
      if (fusionDays > 20) {
        findings.push({
          category: "Manufacturing",
          insight: "Fusion usage detected. Leverage integrated CAD/CAM and Generative Design to optimize part geometry for material savings and additive/subtractive manufacturing."
        });
      }
      if (fusionDays > 50 && !hasProduct(['manage'])) {
        findings.push({
          category: "Manufacturing",
          insight: "High Fusion usage without Fusion Manage. Fusion Manage provides enterprise PLM, supplier collaboration, and change management for complex product development."
        });
      }
      if (inventorDays > 30 && !hasProduct(['fusion'])) {
        findings.push({
          category: "Manufacturing",
          insight: "Inventor without Fusion detected. Fusion complements Inventor with cloud-based CAM programming, generative design, and electronics integration for mechatronic products."
        });
      }
      
      // Vault and PDM insights
      if (vaultDays > 10 && !hasProduct(['manage', 'professional'])) {
        findings.push({
          category: "Manufacturing",
          insight: "Vault Basic in use. Upgrading to Vault Professional adds change order workflows, lifecycle automation, and ERP integration via Vault Data APIs for seamless manufacturing handoff."
        });
      }
      if (vaultDays > 50) {
        findings.push({
          category: "Manufacturing",
          insight: "Strong Vault adoption detected. GRAITEC PowerPack for Vault adds watermarking, status-based file restrictions, batch PDF export, and advanced search capabilities."
        });
      }
      
      // Moldflow and plastics insights
      if (moldflowDays > 10) {
        findings.push({
          category: "Manufacturing",
          insight: "Moldflow simulation active. Ensure results are shared with tool designers early—Moldflow's fill/pack/warp analysis can reduce mold modification cycles by 50% when integrated upstream."
        });
      }
      if (inventorDays > 30 && hasProduct(['plastic', 'injection', 'mold']) && !moldflowDays) {
        findings.push({
          category: "Manufacturing",
          insight: "Plastic part design detected without Moldflow. Moldflow Adviser validates gate locations and predicts weld lines before cutting steel, avoiding costly tool rework."
        });
      }
      if (moldflowDays > 20 && hasProduct(['conformal', '3d print', 'additive'])) {
        findings.push({
          category: "Manufacturing",
          insight: "Conformal cooling opportunity: Moldflow can validate additive-manufactured cooling channels for cycle time reductions of 20-40% on complex injection tools."
        });
      }
      
      // CAM and machining insights
      if (camDays > 20) {
        findings.push({
          category: "Manufacturing",
          insight: "CAM programming active. PowerMill's Dynamic Motion Technology and automated toolpath optimization can reduce machining time by 25% while extending tool life."
        });
      }
      if (powerMillDays > 10 && !hasProduct(['powerinspect'])) {
        findings.push({
          category: "Manufacturing",
          insight: "PowerMill without PowerInspect detected. Integrating inspection verification ensures machined parts meet tolerances before removal from fixtures, reducing scrap rates."
        });
      }
      if (powerShapeDays > 10) {
        findings.push({
          category: "Manufacturing",
          insight: "PowerShape surface modeling active. Leverage electrode design automation and mold parting line tools to accelerate tooling preparation for complex geometry."
        });
      }
      if ((inventorDays > 50 || fusionDays > 30) && !camDays) {
        findings.push({
          category: "Manufacturing",
          insight: "High CAD activity without CAM detected. Fusion's integrated CAM or PowerMill for Inventor enables seamless design-to-manufacture workflows with associative updates."
        });
      }
      
      // Simulation insights
      if (nastranDays > 10) {
        findings.push({
          category: "Manufacturing",
          insight: "Nastran FEA active. Combine with Inventor stress analysis for quick in-CAD checks, reserving Nastran for complex nonlinear, fatigue, and composite analysis scenarios."
        });
      }
      if (cfdDays > 10) {
        findings.push({
          category: "Manufacturing",
          insight: "CFD simulation active. Early-stage thermal and flow analysis on enclosures, heat sinks, and ducting prevents costly redesigns in downstream manufacturing."
        });
      }
      if ((inventorDays > 50 || fusionDays > 30) && !nastranDays && !cfdDays) {
        findings.push({
          category: "Manufacturing",
          insight: "Significant mechanical design without simulation. Inventor Nastran's linear static and modal analysis validates designs before prototyping, reducing development costs."
        });
      }
      
      // Additive manufacturing insights
      if (netfabbDays > 5) {
        findings.push({
          category: "Manufacturing",
          insight: "Netfabb additive manufacturing active. Utilize build simulation to predict thermal distortion and optimize support structures before printing, reducing failed builds."
        });
      }
      if (hasProduct(['generative', '3d print', 'additive']) && !netfabbDays) {
        findings.push({
          category: "Manufacturing",
          insight: "Additive manufacturing detected without Netfabb. Netfabb provides mesh repair, build optimization, and lattice generation for production-ready 3D printed parts."
        });
      }
      
      // Industrial design insights
      if (aliasDays > 10) {
        findings.push({
          category: "Manufacturing",
          insight: "Alias surface design active. Ensure data exchange with downstream engineering tools (Inventor/Fusion) is streamlined via STEP or direct translation for Class-A surface handoff."
        });
      }
      if (vredDays > 10) {
        findings.push({
          category: "Manufacturing",
          insight: "VRED visualization detected. Leverage real-time ray tracing for design reviews and VR experiences to accelerate executive and customer approval cycles."
        });
      }
      if (aliasDays > 5 && !vredDays) {
        findings.push({
          category: "Manufacturing",
          insight: "Alias without VRED detected. VRED provides photorealistic rendering and virtual prototyping for design validation before physical prototyping."
        });
      }
    }

    // === CIVIL ENGINEERING INSIGHTS ===
    if (hasCivilEngineering) {
      if (civil3dDays > 50 && !hasProduct(['infraworks'])) {
        findings.push({
          category: "Civil Engineering",
          insight: "High Civil 3D usage without InfraWorks. InfraWorks enables rapid conceptual optioneering and stakeholder visualization before detailed design."
        });
      }
      if (civil3dDays > 30) {
        findings.push({
          category: "Civil Engineering",
          insight: "Ensure Civil 3D templates include pre-built standards (layers, styles, label styles). Well-configured templates can reduce drawing setup time by 70%."
        });
      }
      if (hasProduct(['recap'])) {
        findings.push({
          category: "Civil Engineering",
          insight: "Reality capture in use. ReCap Pro can auto-extract surface features from point clouds with ~95% accuracy, accelerating existing conditions modeling."
        });
      }
    }

    // === CROSS-INDUSTRY INSIGHTS ===
    // Version fragmentation
    const versions = new Set<string>();
    data.forEach(d => {
      const match = d.name.match(/20\d{2}/);
      if (match) versions.add(match[0]);
    });
    if (versions.size > 2) {
      findings.push({
        category: "Standards",
        insight: `${versions.size} different software versions detected (${Array.from(versions).sort().reverse().slice(0, 3).join(', ')}...). Standardizing reduces support overhead and ensures file compatibility.`
      });
    }

    // Data management gap
    if (!vaultDays && !accDays && (revitDays > 20 || civil3dDays > 20 || inventorDays > 20)) {
      findings.push({
        category: "Data Management",
        insight: "No centralized data management detected for complex design tools. Implement Vault or Forma Data Management as a Common Data Environment (CDE) to protect IP and enable ISO 19650 compliance."
      });
    }

    // CAD-heavy with low BIM
    if (autocadDays > (revitDays + civil3dDays) * 2 && autocadDays > 100) {
      findings.push({
        category: "Digital Transformation",
        insight: "Usage is heavily CAD-centric. 79% of AEC leaders say future firm growth depends on digital tools. Consider targeted BIM pilot projects to build internal expertise."
      });
    }

    return findings.slice(0, 8);
  }, [data]);

  const totalFilteredDays = data.reduce((sum, d) => sum + d.value, 0);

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

  const handleDownloadVersionReport = () => {
    const userProductVersions = fullData.usage.userProductVersions || {};
    const rows: Array<{ User: string; Product: string; 'Oldest Version': string; 'Newest Version': string }> = [];

    // Cloud product keywords — these are excluded from the version report
    // since the report is meant to focus on installable design tools.
    const cloudKeywords = [
      'docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff',
      'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest',
      'construction cloud', 'acc', 'rendering cloud', 'tandem',
      'workshop xr', 'forma', 'cloud models', 'drive', 'desktop connector'
    ];
    const isCloudProduct = (product: string): boolean => {
      const p = product.toLowerCase();
      return cloudKeywords.some(kw => p.includes(kw));
    };

    Object.entries(userProductVersions).forEach(([user, products]) => {
      Object.entries(products).forEach(([product, { min, max }]) => {
        if (isCloudProduct(product)) return;
        rows.push({
          User: user,
          Product: product,
          'Oldest Version': min,
          'Newest Version': max,
        });
      });
    });

    rows.sort((a, b) => {
      const u = a.User.localeCompare(b.User);
      if (u !== 0) return u;
      return a.Product.localeCompare(b.Product);
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Version Report');
    XLSX.writeFile(workbook, 'version_report.xlsx');
  };

  // Calculate 2D / 3D / Cloud category breakdown
  const categoryData = useMemo(() => {
    // 2D Products - Core drafting tools only (AutoCAD LT, DWG TrueView, SketchBook)
    const products2D = ['autocad lt', 'dwg trueview', 'sketchbook'];
    
    // 3D Products - All 3D modeling tools including AutoCAD 3D toolsets
    // Based on Autodesk 3D Products by Industry document
    const products3D = [
      // AEC / Construction / Infrastructure
      'revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit', 'alias',
      // Manufacturing / Product Design & Engineering
      'inventor', 'fusion', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd',
      // Media & Entertainment
      'maya', '3ds max', 'arnold', 'motionbuilder',
      // AutoCAD-based 3D Toolsets
      'autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d',
      // Other 3D tools
      'vred', 'powerinspect', 'featurecam', 'nastran', 'twinmotion', 'fabrication', 'structural bridge', 'robot structural'
    ];
    
    // Cloud Products - Autodesk Forma (formerly ACC), BIM 360, and cloud collaboration tools
    const productsCloud = ['docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff', 'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest', 'construction cloud', 'acc', 'web', 'mobile', 'rendering cloud', 'tandem', 'workshop xr', 'forma', 'cloud models'];

    let days2D = 0;
    let days3D = 0;
    let daysCloud = 0;
    let daysOther = 0;
    
    // Special handling for "AutoCAD" without qualifiers - it's primarily 2D but also 3D
    data.forEach(product => {
      const name = product.name.toLowerCase();
      const days = product.value;
      
      // Check Cloud first (highest priority)
      if (productsCloud.some(kw => name.includes(kw))) {
        daysCloud += days;
      }
      // Check if it's a specific 2D product
      else if (products2D.some(kw => name.includes(kw))) {
        days2D += days;
      }
      // Check if it's a 3D product
      else if (products3D.some(kw => name.includes(kw))) {
        days3D += days;
      }
      // Plain AutoCAD (without specific toolset) counts as 2D
      else if (name.includes('autocad')) {
        days2D += days;
      }
      // Everything else
      else {
        daysOther += days;
      }
    });

    const result = [];
    if (days2D > 0) result.push({ name: '2D CAD', value: days2D, color: '#3b82f6' }); // Blue
    if (days3D > 0) result.push({ name: '3D BIM/MFG', value: days3D, color: '#10b981' }); // Emerald
    if (daysCloud > 0) result.push({ name: 'Cloud', value: daysCloud, color: '#8b5cf6' }); // Violet
    if (daysOther > 0) result.push({ name: 'Other', value: daysOther, color: '#94a3b8' }); // Slate
    
    return result;
  }, [data]);

  const totalCategoryDays = categoryData.reduce((sum, item) => sum + item.value, 0);

  // Calculate Cloud sub-category breakdown based on Autodesk Cloud Solutions
  // IMPORTANT: Only use keywords that are ALSO in the main productsCloud list to ensure alignment
  const cloudSubCategoryData = useMemo(() => {
    // Main Cloud products list (must match productsCloud in categoryData above)
    const mainCloudProducts = ['docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff', 'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest', 'construction cloud', 'acc', 'web', 'mobile', 'rendering cloud', 'tandem', 'workshop xr', 'forma', 'cloud models'];
    
    // Category A: Cloud SaaS Platforms & Applications (End-User Tools)
    const cloudSaasProducts = ['docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff', 'construction cloud', 'acc', 'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest', 'tandem', 'workshop xr', 'forma', 'cloud models'];
    
    // Category B: Cloud Platforms & APIs (Developers & Integrations)
    const cloudApiProducts = ['aps', 'forge', 'platform services'];
    
    // Category C: Cloud Services for Desktop Products
    const desktopCloudProducts = ['rendering cloud', 'web', 'mobile'];

    let daysSaas = 0;
    let daysApi = 0;
    let daysDesktop = 0;
    const foundSaas: string[] = [];
    const foundApi: string[] = [];
    const foundDesktop: string[] = [];
    
    data.forEach(product => {
      const name = product.name.toLowerCase();
      const days = product.value;
      
      // Only count products that are in the main Cloud category
      if (!mainCloudProducts.some(kw => name.includes(kw))) return;
      
      // Check SaaS products first
      if (cloudSaasProducts.some(kw => name.includes(kw))) {
        daysSaas += days;
        foundSaas.push(product.name);
      }
      // Check API products
      else if (cloudApiProducts.some(kw => name.includes(kw))) {
        daysApi += days;
        foundApi.push(product.name);
      }
      // Check Desktop Cloud Services
      else if (desktopCloudProducts.some(kw => name.includes(kw))) {
        daysDesktop += days;
        foundDesktop.push(product.name);
      }
    });

    const result = [];
    if (daysSaas > 0) result.push({ name: 'SaaS Platforms', value: daysSaas, color: '#8b5cf6', description: foundSaas.slice(0, 4).join(', ') + (foundSaas.length > 4 ? ` +${foundSaas.length - 4} more` : '') });
    if (daysApi > 0) result.push({ name: 'Cloud APIs', value: daysApi, color: '#a78bfa', description: foundApi.slice(0, 4).join(', ') + (foundApi.length > 4 ? ` +${foundApi.length - 4} more` : '') });
    if (daysDesktop > 0) result.push({ name: 'Desktop Cloud Services', value: daysDesktop, color: '#c4b5fd', description: foundDesktop.slice(0, 4).join(', ') + (foundDesktop.length > 4 ? ` +${foundDesktop.length - 4} more` : '') });
    
    return result;
  }, [data]);

  const totalCloudSubDays = cloudSubCategoryData.reduce((sum, item) => sum + item.value, 0);

  // Calculate 2D CAD sub-category breakdown
  // Now simplified since AutoCAD toolsets (Architecture, MEP, etc.) are categorized as 3D
  // 2D category only contains: AutoCAD LT, DWG TrueView, SketchBook, and plain AutoCAD
  const cadSubCategoryData = useMemo(() => {
    // 3D products that should NOT be counted (for exclusion check)
    const products3D = [
      'revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit', 'alias',
      'inventor', 'fusion', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd',
      'maya', '3ds max', 'arnold', 'motionbuilder',
      'autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d',
      'vred', 'powerinspect', 'featurecam', 'nastran', 'twinmotion', 'fabrication', 'structural bridge', 'robot structural'
    ];
    
    // Cloud products that should NOT be counted
    const productsCloud = ['docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff', 'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest', 'construction cloud', 'acc', 'web', 'mobile', 'rendering cloud', 'tandem', 'workshop xr', 'forma', 'cloud models'];
    
    // AutoCAD LT - Lightweight 2D drafting
    const autocadLT = ['autocad lt'];
    
    // Utilities - DWG viewing and sketching
    const utilities = ['dwg trueview', 'sketchbook'];

    let daysLT = 0;
    let daysUtils = 0;
    let daysPlainAutoCAD = 0;
    const foundLT: string[] = [];
    const foundUtils: string[] = [];
    const foundPlain: string[] = [];
    
    data.forEach(product => {
      const name = product.name.toLowerCase();
      const days = product.value;
      
      // First, check if this is a Cloud or 3D product - skip if so
      if (productsCloud.some(kw => name.includes(kw))) return;
      if (products3D.some(kw => name.includes(kw))) return;
      
      // Now check 2D sub-categories
      if (autocadLT.some(kw => name.includes(kw))) {
        daysLT += days;
        foundLT.push(product.name);
      }
      else if (utilities.some(kw => name.includes(kw))) {
        daysUtils += days;
        foundUtils.push(product.name);
      }
      // Plain AutoCAD (no specific toolset qualifier) - must contain 'autocad'
      else if (name.includes('autocad')) {
        daysPlainAutoCAD += days;
        foundPlain.push(product.name);
      }
    });

    const result = [];
    if (daysLT > 0) result.push({ name: 'AutoCAD LT', value: daysLT, color: '#3b82f6', description: foundLT.slice(0, 4).join(', ') + (foundLT.length > 4 ? ` +${foundLT.length - 4} more` : '') });
    if (daysPlainAutoCAD > 0) result.push({ name: 'AutoCAD', value: daysPlainAutoCAD, color: '#60a5fa', description: foundPlain.slice(0, 4).join(', ') + (foundPlain.length > 4 ? ` +${foundPlain.length - 4} more` : '') });
    if (daysUtils > 0) result.push({ name: 'Utilities', value: daysUtils, color: '#93c5fd', description: foundUtils.slice(0, 4).join(', ') + (foundUtils.length > 4 ? ` +${foundUtils.length - 4} more` : '') });
    
    return result;
  }, [data]);

  const totalCADSubDays = cadSubCategoryData.reduce((sum, item) => sum + item.value, 0);

  // Calculate 3D BIM/MFG sub-category breakdown
  // Based on Autodesk 3D Products by Industry document
  const bimSubCategoryData = useMemo(() => {
    // Main 3D products list (must match products3D in categoryData above)
    const main3DProducts = [
      'revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit', 'alias',
      'inventor', 'fusion', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd',
      'maya', '3ds max', 'arnold', 'motionbuilder',
      'autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d',
      'vred', 'powerinspect', 'featurecam', 'nastran', 'twinmotion', 'fabrication', 'structural bridge', 'robot structural'
    ];
    
    // AEC / Construction / Infrastructure (3D BIM & Design)
    const aecConstruction = ['revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit'];
    
    // Manufacturing / Product Design & Engineering (3D CAD / CAE / CAM)
    const manufacturing = ['inventor', 'fusion', 'alias', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd', 'powerinspect', 'featurecam', 'nastran', 'robot structural'];
    
    // Media & Entertainment (3D Content Creation)
    const mediaEntertainment = ['maya', '3ds max', 'arnold', 'motionbuilder', 'vred', 'twinmotion'];
    
    // AutoCAD-based 3D Toolsets
    const autocad3DToolsets = ['autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d'];

    let daysAEC = 0;
    let daysMFG = 0;
    let daysMedia = 0;
    let daysAutoCAD3D = 0;
    const foundAEC: string[] = [];
    const foundMFG: string[] = [];
    const foundMedia: string[] = [];
    const foundAutoCAD3D: string[] = [];
    
    data.forEach(product => {
      const name = product.name.toLowerCase();
      const days = product.value;
      
      // Only count products that are in the main 3D category
      if (!main3DProducts.some(kw => name.includes(kw))) return;
      
      // Check AutoCAD 3D toolsets first (most specific match)
      if (autocad3DToolsets.some(kw => name.includes(kw))) {
        daysAutoCAD3D += days;
        foundAutoCAD3D.push(product.name);
      }
      else if (aecConstruction.some(kw => name.includes(kw))) {
        daysAEC += days;
        foundAEC.push(product.name);
      }
      else if (manufacturing.some(kw => name.includes(kw))) {
        daysMFG += days;
        foundMFG.push(product.name);
      }
      else if (mediaEntertainment.some(kw => name.includes(kw))) {
        daysMedia += days;
        foundMedia.push(product.name);
      }
    });

    const result = [];
    if (daysAEC > 0) result.push({ name: 'AEC/Construction', value: daysAEC, color: '#10b981', description: foundAEC.slice(0, 4).join(', ') + (foundAEC.length > 4 ? ` +${foundAEC.length - 4} more` : '') });
    if (daysMFG > 0) result.push({ name: 'Manufacturing', value: daysMFG, color: '#34d399', description: foundMFG.slice(0, 4).join(', ') + (foundMFG.length > 4 ? ` +${foundMFG.length - 4} more` : '') });
    if (daysMedia > 0) result.push({ name: 'Media & Entertainment', value: daysMedia, color: '#6ee7b7', description: foundMedia.slice(0, 4).join(', ') + (foundMedia.length > 4 ? ` +${foundMedia.length - 4} more` : '') });
    if (daysAutoCAD3D > 0) result.push({ name: 'AutoCAD 3D Toolsets', value: daysAutoCAD3D, color: '#a7f3d0', description: foundAutoCAD3D.slice(0, 4).join(', ') + (foundAutoCAD3D.length > 4 ? ` +${foundAutoCAD3D.length - 4} more` : '') });
    
    return result;
  }, [data]);

  const totalBIMSubDays = bimSubCategoryData.reduce((sum, item) => sum + item.value, 0);

  // Calculate "Other" category breakdown - products that don't fit 2D/3D/Cloud
  const otherSubCategoryData = useMemo(() => {
    // Define all known product categories to exclude
    const products2D = ['autocad lt', 'dwg trueview', 'sketchbook'];
    const products3D = [
      'revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit', 'alias',
      'inventor', 'fusion', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd',
      'maya', '3ds max', 'arnold', 'motionbuilder',
      'autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d',
      'vred', 'powerinspect', 'featurecam', 'nastran', 'twinmotion', 'fabrication', 'structural bridge', 'robot structural'
    ];
    const productsCloud = ['docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff', 'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest', 'construction cloud', 'acc', 'web', 'mobile', 'rendering cloud', 'tandem', 'workshop xr', 'forma', 'cloud models'];

    // Sub-categories for "Other"
    const utilityProducts = ['vault', 'a360', 'viewer', 'design review', 'configurator', 'fbx review', 'stingray'];
    const analysisProducts = ['simulation', 'cfd', 'insight', 'green building', 'spacemaker'];
    const collaborationProducts = ['buzzsaw', 'constructware', 'glue', 'live', 'shared views'];
    const legacyProducts = ['softimage', 'toxik', 'smoke', 'flame', 'lustre', 'inferno', 'flare', 'matchmover', 'composite'];

    let daysUtility = 0;
    let daysAnalysis = 0;
    let daysCollaboration = 0;
    let daysLegacy = 0;
    let daysUnknown = 0;
    const foundUtility: string[] = [];
    const foundAnalysis: string[] = [];
    const foundCollaboration: string[] = [];
    const foundLegacy: string[] = [];
    const foundUnknown: string[] = [];
    
    data.forEach(product => {
      const name = product.name.toLowerCase();
      const days = product.value;
      
      // Skip products already in main categories
      if (productsCloud.some(kw => name.includes(kw))) return;
      if (products2D.some(kw => name.includes(kw))) return;
      if (products3D.some(kw => name.includes(kw))) return;
      if (name.includes('autocad')) return; // Plain AutoCAD goes to 2D
      
      // Now categorize "Other" products
      if (utilityProducts.some(kw => name.includes(kw))) {
        daysUtility += days;
        foundUtility.push(product.name);
      } else if (analysisProducts.some(kw => name.includes(kw))) {
        daysAnalysis += days;
        foundAnalysis.push(product.name);
      } else if (collaborationProducts.some(kw => name.includes(kw))) {
        daysCollaboration += days;
        foundCollaboration.push(product.name);
      } else if (legacyProducts.some(kw => name.includes(kw))) {
        daysLegacy += days;
        foundLegacy.push(product.name);
      } else {
        daysUnknown += days;
        foundUnknown.push(product.name);
      }
    });

    const result = [];
    if (daysUtility > 0) result.push({ name: 'Utilities', value: daysUtility, color: '#64748b', description: foundUtility.slice(0, 3).join(', ') + (foundUtility.length > 3 ? ` +${foundUtility.length - 3} more` : '') });
    if (daysAnalysis > 0) result.push({ name: 'Analysis Tools', value: daysAnalysis, color: '#475569', description: foundAnalysis.slice(0, 3).join(', ') + (foundAnalysis.length > 3 ? ` +${foundAnalysis.length - 3} more` : '') });
    if (daysCollaboration > 0) result.push({ name: 'Collaboration', value: daysCollaboration, color: '#334155', description: foundCollaboration.slice(0, 3).join(', ') + (foundCollaboration.length > 3 ? ` +${foundCollaboration.length - 3} more` : '') });
    if (daysLegacy > 0) result.push({ name: 'Legacy Products', value: daysLegacy, color: '#1e293b', description: foundLegacy.slice(0, 3).join(', ') + (foundLegacy.length > 3 ? ` +${foundLegacy.length - 3} more` : '') });
    if (daysUnknown > 0) result.push({ name: 'Uncategorized', value: daysUnknown, color: '#94a3b8', description: foundUnknown.slice(0, 3).join(', ') + (foundUnknown.length > 3 ? ` +${foundUnknown.length - 3} more` : '') });
    
    return result;
  }, [data]);

  const totalOtherSubDays = otherSubCategoryData.reduce((sum, item) => sum + item.value, 0);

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

  const WORKFLOW_COLORS = ['#EB9105', '#1E0F69', '#10b981', '#3b82f6', '#8b5cf6'];

  const workflowData = useMemo(() => {
    const userProductMap = fullData.usage.totalDaysByUserProduct;
    if (!userProductMap || Object.keys(userProductMap).length === 0) return [];

    const excludedTerms = [
      'smart block', 'markup', 'extension', 'plugin', 'add-in', 'add-on', 'content catalog',
      'desktop connector', 'connector', 'trace', 'vault', 'driver', 'dwg history', 'drive',
      'cloud model', 'cloud models', 'cloud worksharing', 'worksharing',
      'bim 360', 'bim360', 'docs', 'acc', 'construction cloud', 'forma',
      'rendering', 'tandem', 'forma', 'insight', 'web', 'mobile',
      'performance', 'feedback', 'desktop', 'viewer', 'info360',
      'collaboration for', 'design collaboration', 'model coordination',
      'assemble', 'takeoff', 'plangrid', 'buildingconnected', 'pype', 'proest',
      'workshop xr', 'buzzsaw', 'glue', 'field', 'live', 'structural precast',
      'shared views', 'share views', 'my insights', 'activity insights',
      'count', 'purge', 'compare', 'featured apps',
      'autocad web', 'autocad mobile', 'design review', 'a360',
      'configurator', 'fbx review', 'stingray', 'simulation',
      'green building', 'spacemaker', 'softimage', 'arnold', 'motionbuilder',
      'sketchbook', 'dwg trueview', 'batch standards', 'etransmit',
      'sheet set', 'reference manager', 'security', 'migration',
      'cloud',
    ];

    const normalizeProduct = (name: string): string | null => {
      const lower = name.toLowerCase().trim();
      if (excludedTerms.some(term => lower.includes(term))) return null;
      if (lower === 'unknown product') return null;

      if (lower.includes('autocad') && lower.includes('architecture')) return 'AutoCAD Architecture';
      if (lower.includes('autocad') && lower.includes('mep')) return 'AutoCAD MEP';
      if (lower.includes('autocad') && lower.includes('electrical')) return 'AutoCAD Electrical';
      if (lower.includes('autocad') && lower.includes('mechanical')) return 'AutoCAD Mechanical';
      if (lower.includes('autocad') && (lower.includes('map') || lower.includes('map 3d'))) return 'AutoCAD Map 3D';
      if (lower.includes('autocad') && lower.includes('plant')) return 'AutoCAD Plant 3D';
      if (lower.includes('autocad lt')) return 'AutoCAD LT';
      if (lower.includes('autocad')) return 'AutoCAD';
      if (lower.includes('revit')) return 'Revit';
      if (lower.includes('civil 3d') || lower.includes('civil3d')) return 'Civil 3D';
      if (lower.includes('inventor')) return 'Inventor';
      if (lower.includes('navisworks')) return 'Navisworks';
      if (lower.includes('infraworks')) return 'InfraWorks';
      if (lower.includes('3ds max')) return '3ds Max';
      if (lower.includes('maya')) return 'Maya';
      if (lower.includes('fusion')) return 'Fusion';
      if (lower.includes('recap')) return 'ReCap';
      if (lower.includes('advance steel')) return 'Advance Steel';
      if (lower.includes('robot structural')) return 'Robot Structural';
      if (lower.includes('fabrication')) return 'Fabrication';
      if (lower.includes('powermill')) return 'PowerMill';
      if (lower.includes('powershape')) return 'PowerShape';
      if (lower.includes('nastran')) return 'Nastran';
      if (lower.includes('moldflow')) return 'Moldflow';
      if (lower.includes('cfd')) return 'CFD';
      if (lower.includes('alias')) return 'Alias';
      if (lower.includes('vred')) return 'VRED';
      if (lower.includes('formit')) return 'FormIt';
      if (lower.includes('twinmotion')) return 'Twinmotion';
      return null;
    };

    const pairCounts: Record<string, number> = {};
    const trioCounts: Record<string, number> = {};

    Object.values(userProductMap).forEach(products => {
      const productNames = new Set<string>();
      Object.keys(products).forEach(p => {
        const normalized = normalizeProduct(p);
        if (normalized) productNames.add(normalized);
      });

      const sorted = Array.from(productNames).sort();
      if (sorted.length < 2) return;

      for (let i = 0; i < sorted.length; i++) {
        for (let j = i + 1; j < sorted.length; j++) {
          const pairKey = `${sorted[i]} + ${sorted[j]}`;
          pairCounts[pairKey] = (pairCounts[pairKey] || 0) + 1;
          for (let k = j + 1; k < sorted.length; k++) {
            const trioKey = `${sorted[i]} + ${sorted[j]} + ${sorted[k]}`;
            trioCounts[trioKey] = (trioCounts[trioKey] || 0) + 1;
          }
        }
      }
    });

    const topPairs = Object.entries(pairCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    const topTrios = Object.entries(trioCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const combined = [...topTrios, ...topPairs];
    const seen = new Set<string>();
    const unique: [string, number][] = [];
    for (const [name, count] of combined) {
      if (!seen.has(name) && count >= 2) {
        seen.add(name);
        unique.push([name, count]);
      }
      if (unique.length >= 3) break;
    }

    if (unique.length < 3) {
      for (const [name, count] of [...topPairs, ...topTrios]) {
        if (!seen.has(name) && count >= 1) {
          seen.add(name);
          unique.push([name, count]);
        }
        if (unique.length >= 3) break;
      }
    }

    return unique
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, value], i) => ({
        name,
        value,
        color: WORKFLOW_COLORS[i % WORKFLOW_COLORS.length],
      }));
  }, [fullData]);

  const totalWorkflowUsers = workflowData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="w-full">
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
              <div className="flex items-center gap-3">
                <CardTitle>Usage Distribution</CardTitle>
                <span className="text-sm font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full" data-testid="usage-total-days">
                  {totalFilteredDays.toLocaleString()} days
                </span>
              </div>
              <CardDescription>Top {data.length} products by days of usage & version analysis</CardDescription>
            </div>
          </div>
        </div>
        
        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
          <CardContent className="p-6 pt-0 space-y-8 divide-y divide-slate-100">
            {/* Usage Timeline Chart */}
            {fullData.usage.timeline && fullData.usage.timeline.length > 0 && (
              <div className="pb-8">
                <div className="mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Category Breakdown</h3>
                      <p className="text-slate-500 text-sm">
                        {fullData.usage.timeline.length > 30 ? 'Monthly' : 'Daily'} distribution of software usage by category
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-0.5 bg-[#3b82f6]"></div>
                        <span className="text-slate-600">2D CAD</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-0.5 bg-[#10b981]"></div>
                        <span className="text-slate-600">3D BIM/MFG</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-0.5 bg-[#8b5cf6]"></div>
                        <span className="text-slate-600">Cloud</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="h-[200px] w-full" data-testid="usage-timeline-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fullData.usage.timeline} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <XAxis 
                        dataKey="date" 
                        tick={{ fontSize: 10 }} 
                        tickFormatter={(date) => {
                          if (date.length === 7) {
                            const [year, month] = date.split('-');
                            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                            return `${months[parseInt(month) - 1]} ${year.slice(2)}`;
                          }
                          const d = new Date(date);
                          return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        }}
                        interval="preserveStartEnd"
                      />
                      <YAxis tick={{ fontSize: 10 }} />
                      <RechartsTooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          borderColor: 'hsl(var(--border))',
                          borderRadius: 'var(--radius)',
                          color: 'hsl(var(--foreground))'
                        }}
                        formatter={(value: number, name: string) => {
                          const labels: Record<string, string> = {
                            cad2d: '2D CAD',
                            bim3d: '3D BIM/MFG',
                            cloud: 'Cloud'
                          };
                          return [`${value} days`, labels[name] || name];
                        }}
                        labelFormatter={(label) => {
                          if (label.length === 7) {
                            const [year, month] = label.split('-');
                            const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                            return `${months[parseInt(month) - 1]} ${year}`;
                          }
                          return new Date(label).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="cad2d" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        dot={false}
                        name="cad2d"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="bim3d" 
                        stroke="#10b981" 
                        strokeWidth={2}
                        dot={false}
                        name="bim3d"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="cloud" 
                        stroke="#8b5cf6" 
                        strokeWidth={2}
                        dot={false}
                        name="cloud"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
            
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
                    <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-slate-900">Version Year Analysis</h3>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleDownloadVersionReport}
                            data-testid="button-export-version-report"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Export
                        </Button>
                    </div>
                    <p className="text-slate-500 text-sm">Distribution of software usage by version year</p>
                </div>
                
                {versionData.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div className="flex items-center gap-4">
                            {/* Pie chart with centered text */}
                            <div className="h-[250px] w-[250px] relative flex-shrink-0">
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
                                    >
                                        {versionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 5) % COLORS.length]} strokeWidth={2} stroke="#fff" />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomPieTooltip />} wrapperStyle={{ zIndex: 50 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                                
                                {/* Center Stat - z-index lower than tooltip */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 1 }}>
                                    <div className="text-center">
                                        <div className="text-2xl font-bold text-slate-800">{versionData.length}</div>
                                        <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Versions</div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Legend - separate from pie */}
                            <div className="flex flex-col gap-2">
                                {versionData.map((entry, index) => (
                                    <div key={entry.name} className="flex items-center gap-2 text-sm">
                                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[(index + 5) % COLORS.length] }}></div>
                                        <span className="text-slate-700">{entry.name}</span>
                                        <span className="text-slate-400 text-xs">({((entry.value / totalUsageDays) * 100).toFixed(0)}%)</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {workflowData.length > 0 && (
                        <div className="flex items-center gap-4">
                            <div className="h-[250px] w-[250px] relative flex-shrink-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={workflowData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={2}
                                            dataKey="value"
                                        >
                                            {workflowData.map((entry, index) => (
                                                <Cell key={`cell-wf-${index}`} fill={entry.color} strokeWidth={2} stroke="#fff" />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            wrapperStyle={{ zIndex: 50 }}
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const d = payload[0].payload;
                                                    const pct = totalWorkflowUsers > 0 ? ((d.value / totalWorkflowUsers) * 100).toFixed(1) : '0';
                                                    return (
                                                        <div className="bg-white p-2 border border-slate-200 shadow-lg rounded text-xs max-w-xs">
                                                            <p className="font-bold">{d.name}</p>
                                                            <p>{d.value} users ({pct}%)</p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 1 }}>
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-slate-800">Top</div>
                                        <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Workflows</div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3 min-w-0">
                                {workflowData.map((entry, index) => {
                                    const pct = totalWorkflowUsers > 0 ? ((entry.value / totalWorkflowUsers) * 100).toFixed(0) : '0';
                                    return (
                                        <div key={index} className="flex items-center gap-3 text-lg" data-testid={`workflow-legend-${index}`}>
                                            <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }}></div>
                                            <span className="text-slate-700 font-medium">{entry.name}</span>
                                            <span className="text-slate-400 text-base">({pct}%)</span>
                                        </div>
                                    );
                                })}
                                <button
                                    data-testid="btn-analyze-workflows"
                                    disabled={workflowAnalysisLoading}
                                    onClick={async () => {
                                        setWorkflowAnalysisLoading(true);
                                        setShowWorkflowAnalysis(false);
                                        setWorkflowAnalysisError(null);
                                        try {
                                            const res = await fetch('/api/analyze-workflows', {
                                                method: 'POST',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({
                                                    workflows: workflowData.slice(0, 3).map(w => w.name),
                                                })
                                            });
                                            if (!res.ok) {
                                                const err = await res.json().catch(() => ({}));
                                                throw new Error(err.userMessage || err.error || 'Analysis failed');
                                            }
                                            const data = await res.json();
                                            if (data.analysis) {
                                                setWorkflowAnalysis(data.analysis);
                                                setShowWorkflowAnalysis(true);
                                                setHoveredCategory(null);
                                            }
                                        } catch (err: any) {
                                            console.error('Workflow analysis failed:', err);
                                            setWorkflowAnalysisError(err.message || 'Failed to analyze workflows');
                                        } finally {
                                            setWorkflowAnalysisLoading(false);
                                        }
                                    }}
                                    className="mt-2 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#EB9105] to-[#d4820a] text-white text-sm font-semibold rounded-lg hover:from-[#d4820a] hover:to-[#c0750a] transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {workflowAnalysisLoading ? (
                                        <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing...</>
                                    ) : (
                                        <><Sparkles className="h-4 w-4" /> Analyze Workflows</>
                                    )}
                                </button>
                                {workflowAnalysisError && (
                                    <p className="text-xs text-red-500 mt-1">{workflowAnalysisError}</p>
                                )}
                            </div>
                        </div>
                        )}
                    </div>

                    {showWorkflowAnalysis && workflowAnalysis && workflowAnalysis.length > 0 && (
                        <div className="mt-6 animate-in fade-in slide-in-from-top-2 duration-300">
                            <div className="flex items-center gap-2 mb-4">
                                <Sparkles className="h-4 w-4 text-[#EB9105]" />
                                <h4 className="text-sm font-bold text-slate-900">AI Workflow Analysis</h4>
                                <button onClick={() => setShowWorkflowAnalysis(false)} className="ml-auto text-xs text-slate-400 hover:text-slate-600">Dismiss</button>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                {workflowAnalysis.map((wf, i) => (
                                    <div key={i} className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden" data-testid={`workflow-analysis-${i}`}>
                                        <div className="px-4 py-3 bg-gradient-to-r from-[#1E0F69] to-[#2d1a8a]">
                                            <h5 className="text-sm font-bold text-white">{wf.name}</h5>
                                        </div>
                                        <div className="p-4 space-y-3">
                                            <div>
                                                <div className="flex items-center gap-1.5 mb-1.5">
                                                    <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                                                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide">Strengths</span>
                                                </div>
                                                <ul className="space-y-1">
                                                    {wf.strengths.map((s, j) => (
                                                        <li key={j} className="text-xs text-slate-600 pl-5 relative before:content-[''] before:absolute before:left-1.5 before:top-[6px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-emerald-400">{s}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5 mb-1.5">
                                                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                                    <span className="text-xs font-bold text-amber-700 uppercase tracking-wide">Weaknesses</span>
                                                </div>
                                                <ul className="space-y-1">
                                                    {wf.weaknesses.map((w, j) => (
                                                        <li key={j} className="text-xs text-slate-600 pl-5 relative before:content-[''] before:absolute before:left-1.5 before:top-[6px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-amber-400">{w}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5 mb-1.5">
                                                    <ArrowRight className="h-3.5 w-3.5 text-blue-500" />
                                                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wide">Recommendations</span>
                                                </div>
                                                <ul className="space-y-1">
                                                    {wf.recommendations.map((r, j) => (
                                                        <li key={j} className="text-xs text-slate-600 pl-5 relative before:content-[''] before:absolute before:left-1.5 before:top-[6px] before:w-1.5 before:h-1.5 before:rounded-full before:bg-blue-400">
                                                            {r.split(/\b(GRAITEC|Autodesk)\b/).map((part, k) =>
                                                                part === 'GRAITEC' || part === 'Autodesk' ? <strong key={k}>{part}</strong> : part
                                                            )}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Product Category Breakdown - full width below version chart */}
                    <div className="flex flex-col lg:flex-row items-start gap-6 mt-6">
                            <div className="flex items-center gap-4 flex-shrink-0">
                                <div className="h-[250px] w-[250px] relative flex-shrink-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={categoryData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={2}
                                                dataKey="value"
                                                onClick={(_, index) => {
                                                    const name = categoryData[index]?.name;
                                                    if (['2D CAD', '3D BIM/MFG', 'Cloud', 'Other'].includes(name || '')) {
                                                        setHoveredCategory(hoveredCategory === name ? null : name);
                                                    }
                                                }}
                                            >
                                                {categoryData.map((entry, index) => {
                                                    const hasDrillDown = ['2D CAD', '3D BIM/MFG', 'Cloud', 'Other'].includes(entry.name);
                                                    return (
                                                        <Cell 
                                                            key={`cell-cat-${index}`} 
                                                            fill={entry.color} 
                                                            strokeWidth={hoveredCategory === entry.name ? 4 : 2} 
                                                            stroke={hoveredCategory === entry.name ? '#1E0F69' : '#fff'}
                                                            style={{ cursor: hasDrillDown ? 'pointer' : 'default', transition: 'all 0.2s ease' }}
                                                        />
                                                    );
                                                })}
                                            </Pie>
                                            <Tooltip 
                                                wrapperStyle={{ zIndex: 50 }}
                                                content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    const d = payload[0].payload;
                                                    const pct = ((d.value / totalCategoryDays) * 100).toFixed(1);
                                                    const hasDrillDown = ['2D CAD', '3D BIM/MFG', 'Cloud', 'Other'].includes(d.name);
                                                    const hintColor = d.name === 'Cloud' ? 'text-violet-600' : d.name === '3D BIM/MFG' ? 'text-emerald-600' : d.name === 'Other' ? 'text-slate-600' : 'text-blue-600';
                                                    return (
                                                        <div className="bg-white p-2 border border-slate-200 shadow-lg rounded text-xs">
                                                            <p className="font-bold">{d.name}</p>
                                                            <p>{d.value.toLocaleString()} days ({pct}%)</p>
                                                            {hasDrillDown && <p className={`${hintColor} mt-1 text-[10px]`}>Click to see breakdown →</p>}
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 1 }}>
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-slate-800">Category</div>
                                            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Breakdown</div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex flex-col gap-3">
                                    {categoryData.map((item, i) => {
                                        const pct = ((item.value / totalCategoryDays) * 100).toFixed(0);
                                        const hasDrillDown = ['2D CAD', '3D BIM/MFG', 'Cloud', 'Other'].includes(item.name);
                                        return (
                                            <div 
                                                key={i} 
                                                data-testid={`category-legend-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                                                className={`flex items-center gap-3 text-lg transition-all duration-200 ${hoveredCategory === item.name ? 'scale-105 font-bold' : ''} ${hasDrillDown ? 'cursor-pointer hover:scale-105' : ''}`}
                                                onClick={() => hasDrillDown && setHoveredCategory(hoveredCategory === item.name ? null : item.name)}
                                            >
                                                <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                                                <span className="text-slate-700 font-medium">{item.name}</span>
                                                <span className="text-slate-400 text-base">({pct}%)</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            
                            {hoveredCategory && (
                                <div className="flex-1 min-w-0 animate-in fade-in slide-in-from-right-4 duration-300">
                                    {hoveredCategory === 'Cloud' && cloudSubCategoryData.length > 0 && (
                                        <div className="p-4 bg-violet-50 rounded-xl relative z-10 shadow-lg">
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-3 h-3 rounded-full bg-violet-500"></div>
                                                <h4 className="text-sm font-bold text-violet-900">Autodesk Cloud Solutions Breakdown</h4>
                                            </div>
                                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                                                {cloudSubCategoryData.map((item, i) => {
                                                    const pct = totalCloudSubDays > 0 ? ((item.value / totalCloudSubDays) * 100).toFixed(0) : 0;
                                                    return (
                                                        <div key={i} className="bg-white rounded-lg p-3 border border-violet-100 shadow-sm">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                                    <span className="font-semibold text-sm text-slate-800">{item.name}</span>
                                                                </div>
                                                                <span className="text-xs font-mono text-violet-600 bg-violet-100 px-2 py-0.5 rounded">{pct}%</span>
                                                            </div>
                                                            <p className="text-xs text-slate-500 mb-2">{item.description}</p>
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-lg font-bold text-slate-700">{item.value.toLocaleString()}</span>
                                                                <span className="text-xs text-slate-400">days</span>
                                                            </div>
                                                            <div className="mt-2 h-1.5 bg-violet-100 rounded-full overflow-hidden">
                                                                <div 
                                                                    className="h-full rounded-full transition-all duration-500" 
                                                                    style={{ width: `${pct}%`, backgroundColor: item.color }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-[10px] text-violet-500 mt-3 text-center">SaaS Platforms, Cloud APIs, Desktop Cloud Services</p>
                                        </div>
                                    )}
                                    
                                    {hoveredCategory === '2D CAD' && cadSubCategoryData.length > 0 && (
                                        <div className="p-4 bg-blue-50 rounded-xl relative z-10 shadow-lg">
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                                <h4 className="text-sm font-bold text-blue-900">AutoCAD Product Family Breakdown</h4>
                                            </div>
                                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                                                {cadSubCategoryData.map((item, i) => {
                                                    const pct = totalCADSubDays > 0 ? ((item.value / totalCADSubDays) * 100).toFixed(0) : 0;
                                                    return (
                                                        <div key={i} className="bg-white rounded-lg p-3 border border-blue-100 shadow-sm">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                                    <span className="font-semibold text-sm text-slate-800">{item.name}</span>
                                                                </div>
                                                                <span className="text-xs font-mono text-blue-600 bg-blue-100 px-2 py-0.5 rounded">{pct}%</span>
                                                            </div>
                                                            <p className="text-xs text-slate-500 mb-2">{item.description}</p>
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-lg font-bold text-slate-700">{item.value.toLocaleString()}</span>
                                                                <span className="text-xs text-slate-400">days</span>
                                                            </div>
                                                            <div className="mt-2 h-1.5 bg-blue-100 rounded-full overflow-hidden">
                                                                <div 
                                                                    className="h-full rounded-full transition-all duration-500" 
                                                                    style={{ width: `${pct}%`, backgroundColor: item.color }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-[10px] text-blue-500 mt-3 text-center">Core Drafting, Architecture, Engineering, Infrastructure</p>
                                        </div>
                                    )}
                                    
                                    {hoveredCategory === '3D BIM/MFG' && bimSubCategoryData.length > 0 && (
                                        <div className="p-4 bg-emerald-50 rounded-xl relative z-10 shadow-lg">
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                                <h4 className="text-sm font-bold text-emerald-900">3D Design & Engineering Breakdown</h4>
                                            </div>
                                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                                                {bimSubCategoryData.map((item, i) => {
                                                    const pct = totalBIMSubDays > 0 ? ((item.value / totalBIMSubDays) * 100).toFixed(0) : 0;
                                                    return (
                                                        <div key={i} className="bg-white rounded-lg p-3 border border-emerald-100 shadow-sm">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                                    <span className="font-semibold text-sm text-slate-800">{item.name}</span>
                                                                </div>
                                                                <span className="text-xs font-mono text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded">{pct}%</span>
                                                            </div>
                                                            <p className="text-xs text-slate-500 mb-2">{item.description}</p>
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-lg font-bold text-slate-700">{item.value.toLocaleString()}</span>
                                                                <span className="text-xs text-slate-400">days</span>
                                                            </div>
                                                            <div className="mt-2 h-1.5 bg-emerald-100 rounded-full overflow-hidden">
                                                                <div 
                                                                    className="h-full rounded-full transition-all duration-500" 
                                                                    style={{ width: `${pct}%`, backgroundColor: item.color }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-[10px] text-emerald-500 mt-3 text-center">AEC/BIM, Manufacturing, Visualization, Simulation</p>
                                        </div>
                                    )}
                                    
                                    {hoveredCategory === 'Other' && otherSubCategoryData.length > 0 && (
                                        <div className="p-4 bg-slate-100 rounded-xl relative z-10 shadow-lg">
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-3 h-3 rounded-full bg-slate-500"></div>
                                                <h4 className="text-sm font-bold text-slate-900">Other Products Breakdown</h4>
                                            </div>
                                            <div className={`grid grid-cols-1 gap-3 ${otherSubCategoryData.length >= 4 ? 'xl:grid-cols-2' : 'xl:grid-cols-2'}`}>
                                                {otherSubCategoryData.map((item, i) => {
                                                    const pct = totalOtherSubDays > 0 ? ((item.value / totalOtherSubDays) * 100).toFixed(0) : 0;
                                                    return (
                                                        <div key={i} className="bg-white rounded-lg p-3 border border-slate-200 shadow-sm">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <div className="flex items-center gap-2">
                                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                                                                    <span className="font-semibold text-sm text-slate-800">{item.name}</span>
                                                                </div>
                                                                <span className="text-xs font-mono text-slate-600 bg-slate-200 px-2 py-0.5 rounded">{pct}%</span>
                                                            </div>
                                                            <p className="text-xs text-slate-500 mb-2">{item.description}</p>
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-lg font-bold text-slate-700">{item.value.toLocaleString()}</span>
                                                                <span className="text-xs text-slate-400">days</span>
                                                            </div>
                                                            <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                                                <div 
                                                                    className="h-full rounded-full transition-all duration-500" 
                                                                    style={{ width: `${pct}%`, backgroundColor: item.color }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-[10px] text-slate-500 mt-3 text-center">Utilities, Analysis, Collaboration, Legacy & Uncategorized</p>
                                        </div>
                                    )}
                                </div>
                            )}
                    </div>
                </>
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
