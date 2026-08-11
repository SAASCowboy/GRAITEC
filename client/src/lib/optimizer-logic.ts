import type { AnalysisResult } from "@/lib/excel-parser";

// Industry mode type
export type IndustryMode = 'AEC' | 'MFG';

// Category definitions for each industry mode
export const AEC_CATEGORIES = [
  "Model Management",
  "Collaboration & Coordination", 
  "CAD/BIM Standards",
  "Support and Training",
  "Project Delivery"
] as const;

export const MFG_CATEGORIES = [
  "Data Management",
  "PLM",
  "Collaboration & Coordination",
  "Support and Training",
  "Design Automation"
] as const;

// Get categories based on industry mode
export const getCategoriesForMode = (mode: IndustryMode): readonly string[] => {
  return mode === 'AEC' ? AEC_CATEGORIES : MFG_CATEGORIES;
};

// Map AEC categories to MFG categories
export const AEC_TO_MFG_CATEGORY_MAP: Record<string, string> = {
  "Model Management": "Data Management",
  "Collaboration & Coordination": "Collaboration & Coordination",
  "CAD/BIM Standards": "PLM",
  "Support and Training": "Support and Training",
  "Project Delivery": "Design Automation"
};

export const MFG_TO_AEC_CATEGORY_MAP: Record<string, string> = {
  "Data Management": "Model Management",
  "Collaboration & Coordination": "Collaboration & Coordination",
  "PLM": "CAD/BIM Standards",
  "Support and Training": "Support and Training",
  "Design Automation": "Project Delivery"
};

// ASA Premium Support tiered pricing
// 1-10 users: $149/seat, 11-20 users: $1,490 flat, 21+: $1,490 + $298 per 10-seat tier
export const calculateASATieredPrice = (seats: number): number => {
  if (seats <= 0) return 0;
  if (seats <= 10) return seats * 149;
  if (seats <= 20) return 1490;
  // 21+: $1,490 base + $298 per additional 10-seat tier
  const additionalTiers = Math.ceil((seats - 20) / 10);
  return 1490 + (additionalTiers * 298);
};

export const getUsageLevel = (usageMap: Record<string, number>, keywords: string[]) => {
  const usageKeys = Object.keys(usageMap).map(k => k.toLowerCase());
  const totalDays = usageKeys
    .filter(key => keywords.some(kw => key.includes(kw)))
    .reduce((sum, key) => sum + (usageMap[Object.keys(usageMap).find(k => k.toLowerCase() === key) || ''] || 0), 0);
  
  if (totalDays > 100) return "High";
  if (totalDays > 20) return "Medium";
  if (totalDays > 0) return "Low";
  return "None";
};

export const getDays = (usageMap: Record<string, number>, keywords: string[]) => {
  const usageKeys = Object.keys(usageMap).map(k => k.toLowerCase());
  return usageKeys
    .filter(key => keywords.some(kw => key.includes(kw)))
    .reduce((sum, key) => sum + (usageMap[Object.keys(usageMap).find(k => k.toLowerCase() === key) || ''] || 0), 0);
};

export const hasUsage = (usageMap: Record<string, number>, keywords: string[]) => {
  const usageKeys = Object.keys(usageMap).map(k => k.toLowerCase());
  return usageKeys.some(key => keywords.some(kw => key.includes(kw)));
};

export const getLowUsageOnComplexProductsCount = (data: AnalysisResult) => {
  // All 3D products based on Autodesk 3D Products by Industry document
  const complexKeywords = [
    // AEC / Construction / Infrastructure
    'revit', 'civil 3d', 'civil3d', 'infraworks', 'advance steel', 'plant 3d', 'autocad plant', 'recap', 'navisworks', 'formit',
    // Manufacturing / Product Design & Engineering
    'inventor', 'fusion', 'alias', 'powermill', 'powershape', 'netfabb', 'moldflow', 'cfd', 'powerinspect', 'featurecam', 'nastran', 'robot structural',
    // Media & Entertainment
    'maya', '3ds max', 'arnold', 'motionbuilder', 'vred', 'twinmotion',
    // AutoCAD-based 3D Toolsets
    'autocad architecture', 'autocad mep', 'autocad electrical', 'autocad map', 'map 3d'
  ];
  
  return data.usage.flexCandidates.filter(candidate => {
    const productLower = candidate.product.toLowerCase();
    return complexKeywords.some(kw => productLower.includes(kw));
  }).length;
};

// Count unique users who have used products matching keywords
export const getUniqueUserCount = (data: AnalysisResult, keywords: string[]): number => {
  const userProductMap = data.usage.totalDaysByUserProduct;
  let count = 0;
  
  Object.entries(userProductMap).forEach(([_user, products]) => {
    const hasMatchingProduct = Object.keys(products).some(product => 
      keywords.some(kw => product.toLowerCase().includes(kw.toLowerCase()))
    );
    if (hasMatchingProduct) count++;
  });
  
  return count;
};

// Mapping from products to their associated Autodesk product keywords and abbreviations
export const PRODUCT_USER_MAPPING: Record<string, { keywords: string[], abbrev: string }> = {
  // GRAITEC Products
  "GRAITEC PowerPack for Advance Steel": { keywords: ["advance steel"], abbrev: "AS" },
  "GRAITEC PowerPack for Revit": { keywords: ["revit"], abbrev: "RVT" },
  "GRAITEC PowerPack for Inventor": { keywords: ["inventor"], abbrev: "INV" },
  "GRAITEC PowerPack for Vault": { keywords: ["vault", "inventor", "autocad"], abbrev: "VLT" },
  "GRAITEC Advance Design": { keywords: ["revit", "advance steel", "civil"], abbrev: "RVT/AS" },
  "Strucsoft MWF Pro Metal by GRAITEC": { keywords: ["revit"], abbrev: "RVT" },
  "Strucsoft MWF Pro Wood by GRAITEC": { keywords: ["revit"], abbrev: "RVT" },
  "IDEATE Software Bundle by GRAITEC": { keywords: ["revit"], abbrev: "RVT" },
  "GRAITEC FileSync": { keywords: ["docs", "bim 360", "construction cloud", "forma", "revit", "civil"], abbrev: "Forma" },
  "GRAITEC Advance Workshop": { keywords: ["advance steel", "revit"], abbrev: "AS/RVT" },
  
  // Autodesk Products
  "Autodesk Vault Professional": { keywords: ["inventor", "autocad"], abbrev: "INV/ACAD" },
  "Forma Data Management": { keywords: ["forma data management", "docs", "revit", "civil", "autocad"], abbrev: "RVT/C3D" },
  "Autodesk Navisworks Manage": { keywords: ["revit", "civil", "navisworks"], abbrev: "RVT/C3D" },
  "Forma Design Collaboration": { keywords: ["design collaboration", "collaborate pro", "revit", "civil 3d"], abbrev: "RVT/C3D" },
  "Forma Build Unlimited": { keywords: ["forma build", "construction cloud", "bim 360", "docs"], abbrev: "Forma" },
  "Forma Build": { keywords: ["forma build", "build", "construction cloud", "bim 360", "revit"], abbrev: "Forma" },
  "Autodesk Revit": { keywords: ["autocad", "civil"], abbrev: "ACAD/C3D" },
  "Autodesk AutoCAD": { keywords: ["autocad lt", "dwg"], abbrev: "ACAD-LT" },
  "Autodesk Inventor Professional": { keywords: ["autocad", "fusion"], abbrev: "ACAD" },
  "Autodesk Civil 3D": { keywords: ["autocad", "infraworks"], abbrev: "ACAD" },
  "Autodesk InfraWorks": { keywords: ["civil 3d", "civil3d", "autocad"], abbrev: "C3D" },
  "Forma Takeoff": { keywords: ["takeoff", "docs", "bim 360", "revit"], abbrev: "Forma" },
  "AEC Collection": { keywords: ["revit", "autocad", "civil", "navisworks"], abbrev: "RVT/ACAD" },
  "Product Design & Manufacturing Collection": { keywords: ["inventor", "autocad", "fusion"], abbrev: "INV/ACAD" }
};

// Legacy mapping for backwards compatibility
export const GRAITEC_PRODUCT_USER_MAPPING: Record<string, string[]> = Object.fromEntries(
  Object.entries(PRODUCT_USER_MAPPING).map(([key, value]) => [key, value.keywords])
);

export const calculateSectionScore = (sectionTitle: string, data: AnalysisResult) => {
  const usageMap = data.usage.totalDaysByProduct;
  const _hasUsage = (kw: string[]) => hasUsage(usageMap, kw);
  const _getDays = (kw: string[]) => getDays(usageMap, kw);
  const _getUsageLevel = (kw: string[]) => getUsageLevel(usageMap, kw);
  const _getLowUsage = () => getLowUsageOnComplexProductsCount(data);

  let score = 1;
  let rationale = "";

  switch (sectionTitle) {
    case "Model Management":
      if (_hasUsage(['model management bundle', 'model management'])) {
          score = 5;
          const days = _getDays(['model management bundle', 'model management']);
          rationale = `**Enterprise-grade Model Management Bundle** detected with **${days} days** of usage. This comprehensive solution includes Forma Data Management, Model Coordination, Design Collaboration, Navisworks Manage, Assemble, Tandem, ReCap Pro, and Insight - providing unlimited access for the entire team. Your organization has achieved **optimal model management maturity** with automated clash detection, quantity takeoff, and digital twin capabilities.`;
      }
      else if (_hasUsage(['vault professional', 'construction cloud', 'bim 360', 'cloud models', 'forma'])) {
          score = 5;
          const days = _getDays(['vault professional', 'construction cloud', 'bim 360', 'cloud models', 'forma']);
          rationale = `**Advanced CDE adoption** detected with **${days} days** of usage across the team. This indicates a **high level of maturity** in handling secure, centralized model management, ensuring data integrity and facilitating sophisticated cloud-based workflows. The organization is effectively leveraging premium data environments to mitigate risk and streamline project delivery.`;
      }
      else if (_hasUsage(['vault', 'docs', 'autodesk docs', 'cloud models', 'forma data management'])) {
          score = 3;
          const days = _getDays(['vault', 'docs', 'autodesk docs', 'cloud models', 'forma data management']);
          rationale = `**Basic data management tools** are in use (**${days} days**), providing a fundamental layer of security. However, there are **significant opportunities** to deepen cloud integration and automation. Consider upgrading to the Autodesk Model Management Bundle for unlimited access to comprehensive CDE capabilities, automatic clash detection, and digital twin functionality.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Workflows appear **primarily file-based** despite **${days} days** of complex design tool usage. This reliance on local or network-based file storage introduces **high risks** regarding data loss, version conflicts, and overwrites. The Autodesk Model Management Bundle would provide a structured Common Data Environment (CDE) with unlimited team access, automatic clash detection, and real-time collaboration.`;
      }
      else {
          score = 1;
          rationale = "**No centralized data management** system was detected in the usage patterns. This presents a **critical risk** to data integrity and project continuity. The Autodesk Model Management Bundle offers a comprehensive solution with Forma Data Management, Model Coordination, Navisworks Manage, and digital twin capabilities for enterprise-wide model management.";
      }
      break;

    case "Collaboration & Coordination":
      if (_hasUsage(['model management bundle', 'model management'])) {
          score = 5;
          const days = _getDays(['model management bundle', 'model management']);
          rationale = `**Enterprise-grade collaboration** with the Model Management Bundle (**${days} days** usage). This comprehensive solution includes Model Coordination for automatic clash detection, Design Collaboration for multi-discipline worksharing, and Navisworks Manage for advanced 5D analysis. Your team has **unlimited access** to real-time cloud coordination across all stakeholders.`;
      }
      else if (_hasUsage(['collaborate pro', 'bim 360 design', 'design collaboration'])) {
          score = 5;
          const days = _getDays(['collaborate pro', 'bim 360 design', 'design collaboration']);
          rationale = `**Real-time cloud worksharing** is actively used (**${days} days**), demonstrating a **mature collaborative environment**. The team is effectively breaking down silos between disciplines, enabling simultaneous co-authoring and reducing coordination latency. This high level of alignment minimizes rework and accelerates project timelines.`;
      }
      else if (_hasUsage(['collaborate', 'bim 360 coordinate', 'cloud models', 'design collaboration'])) {
          score = 4;
          const days = _getDays(['collaborate', 'bim 360 coordinate', 'cloud models', 'design collaboration']);
          rationale = `**Cloud coordination is active** with **${days} days** of usage, showing a strong commitment to issue resolution. Consider upgrading to the Autodesk Model Management Bundle for unlimited team access to Design Collaboration, Model Coordination, and Navisworks Manage in one comprehensive package.`;
      }
      else if (_hasUsage(['navisworks manage'])) {
          score = 3;
          const days = _getDays(['navisworks manage']);
          rationale = `**Clash detection** is being performed using Navisworks (**${days} days**), indicating a **defined quality control process**. The Model Management Bundle would add cloud-based Model Coordination for automated clash detection integrated with real-time Design Collaboration, shortening iteration cycles significantly.`;
      }
      else if (_hasUsage(['bluebeam'])) {
          score = 3;
          const days = _getDays(['bluebeam']);
          rationale = `**Digital markup and collaboration** workflows are established using Bluebeam (**${days} days**). This enables document review and markup coordination across teams. The Autodesk Model Management Bundle would add automatic 3D clash detection and integrated issue tracking across disciplines.`;
      }
      else if (_hasUsage(['navisworks'])) {
          score = 2;
          const days = _getDays(['navisworks']);
          rationale = `**Basic model review tools** are being used (**${days} days**), but **multidisciplinary coordination appears limited**. The Model Management Bundle provides automatic cloud clash detection, issue tracking, and unlimited team access - upgrading coordination from reactive to proactive.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Design work is **happening in silos** (**${days} days** detected) without evidence of integrated coordination tools. The Autodesk Model Management Bundle would connect disciplines through Design Collaboration and automatic Model Coordination, significantly reducing late-stage rework.`;
      }
      else {
          score = 1;
          rationale = "**No specialized coordination tools** were detected. The Autodesk Model Management Bundle offers a comprehensive solution with automatic clash detection, Design Collaboration, Navisworks Manage, and unlimited team access to eliminate inter-disciplinary conflicts.";
      }
      break;

    case "CAD/BIM Standards":
      const bimLevel = _getUsageLevel(['revit', 'civil 3d']);
      const cadLevel = _getUsageLevel(['autocad']);
      const bimDays = _getDays(['revit', 'civil 3d']);
      const cadDays = _getDays(['autocad']);
      const hasIDEATE = _hasUsage(['ideate', 'graitec']);
      const hasModelMgmtBundle = _hasUsage(['model management bundle', 'model management']);

      if (hasIDEATE && hasModelMgmtBundle) {
          score = 5;
          rationale = `**Optimal standards maturity** achieved. The team combines IDEATE productivity tools with the Autodesk Model Management Bundle, enabling **automated workflows**, consistent deliverables, and enterprise-wide BIM standards enforcement. Assemble provides quantity takeoff validation while Design Collaboration ensures standards are maintained across disciplines.`;
      }
      else if (hasIDEATE) {
          score = 5;
          rationale = `**Excellent standards maturity** detected. The team is actively using specialized productivity tools (IDEATE by GRAITEC) alongside core BIM platforms. This indicates a focus on **automation, consistent deliverables**, and efficiency beyond out-of-the-box capabilities.`;
      }
      else if (hasModelMgmtBundle && bimLevel === 'High') {
          score = 4;
          rationale = `**Strong BIM standards foundation** with Model Management Bundle (**${bimDays} days** BIM usage). Design Collaboration and Model Coordination ensure cross-discipline consistency. Adding IDEATE productivity tools would automate repetitive tasks and further optimize deliverable quality.`;
      }
      else if (bimLevel === 'High') {
          score = 3;
          rationale = `**High adoption** of BIM authoring tools (**${bimDays} days**) suggests a defined environment. However, the **absence of specialized productivity add-ons** suggests the team may be performing repetitive tasks manually. The Autodesk Model Management Bundle with Assemble would provide quantity validation, and IDEATE tools would automate documentation tasks.`;
      }
      else if (bimLevel === 'Medium') {
          score = 3;
          rationale = `The organization is in a **transition phase**, with **${bimDays} days** of BIM usage versus **${cadDays} days** of CAD. While BIM standards likely exist, **mixed adoption** suggests they may not be rigorously enforced. The Model Management Bundle with Design Collaboration would enforce standards across teams.`;
      }
      else if (cadLevel === 'High') {
          score = 2;
          rationale = `There is a **heavy reliance on AutoCAD** (**${cadDays} days**) compared to BIM tools. Standards are likely **limited to visual layer and plot styles** rather than data-centric BIM standards. Transitioning to the Autodesk Model Management Bundle would enable automated validation and consistent deliverables.`;
      }
      else {
          score = 1;
          rationale = "**Low usage** of standardized design tools was detected. **Deliverables are likely inconsistent** across projects and users. The Autodesk Model Management Bundle provides enterprise-wide standards enforcement through Design Collaboration and Assemble for quantity validation.";
      }
      break;

    case "Support and Training":
      const strugglingUsers = _getLowUsage();
      
      if (strugglingUsers === 0) {
          score = 5;
          rationale = "**Adoption rates are excellent**, with almost no users showing low engagement on complex tools. This suggests **effective onboarding** and a continuous learning culture where staff are comfortable and productive with their software investments.";
      } else if (strugglingUsers < 5) {
          score = 4;
          rationale = `**Overall adoption is good**, but **${strugglingUsers} users** are showing low usage on complex toolsets. This minor gap suggests that while most staff are enabled, a **targeted intervention** or "refresher" training for specific individuals could achieve 100% proficiency.`;
      } else if (strugglingUsers < 10) {
          score = 3;
          rationale = `**Adoption gaps are evident**, with **${strugglingUsers} users** showing low usage on primary BIM/CAD tools. This indicates that a segment of the workforce may be **struggling with the transition** or lacking the specific skills needed to utilize the software effectively.`;
      } else if (strugglingUsers < 20) {
          score = 2;
          rationale = `There are **significant adoption challenges**, with **${strugglingUsers} users** struggling to utilize complex software. This represents a **substantial waste of license resources** and suggests that current training programs are not meeting the needs of the wider team.`;
      } else {
          score = 1;
          rationale = `**Critical skill gaps** are likely present, with **${strugglingUsers} users** showing minimal usage of complex software. This **widespread lack of adoption** points to a systemic issue with onboarding or training that requires a comprehensive skills assessment and education program.`;
      }
      break;

    case "Design Automation":
      const hasCAM = _hasUsage(['powermill', 'hsmworks', 'hsm', 'cam']);
      const hasFusion = _hasUsage(['fusion', 'fusion 360']);
      const hasFactoryDesign = _hasUsage(['factory design', 'factory']);
      const hasElectrical = _hasUsage(['autocad electrical', 'electrical']);
      const hasInventorDF = _hasUsage(['inventor']);
      
      if ((hasCAM || hasFactoryDesign) && hasInventorDF && hasFusion) {
          score = 5;
      }
      else if (hasInventorDF && (hasFusion || hasCAM)) {
          score = 4;
      }
      else if (hasInventorDF || hasFusion) {
          score = 3;
      }
      else if (hasElectrical) {
          score = 2;
      }
      else {
          score = 1;
      }
      rationale = "Automate design processes by turning engineering rules into smart workflows. This enables faster quoting, automated 3D models and drawings, accurate BOMs, and more consistent designs, helping teams reduce errors, save time, and accelerate production.";
      break;

    case "Project Delivery":
      if (_hasUsage(['build', 'plangrid', 'takeoff'])) {
          score = 5;
          const days = _getDays(['build', 'plangrid', 'takeoff']);
          rationale = `**Integrated construction lifecycle** is active (**${days} days**), connecting design data directly to the field. This **seamless handover process** minimizes data loss and ensures that the field team is building from the most current information, closing the loop between office and jobsite.`;
      }
      else if (_hasUsage(['docs', 'forma data management'])) {
          score = 2;
          const days = _getDays(['docs', 'forma data management']);
          rationale = `**Basic cloud document storage** is in use (**${days} days**), allowing for file sharing. However, **limited connectivity to field-specific tools** means that construction administration likely relies on disjointed emails and downloaded PDFs, increasing the risk of building from outdated plans.`;
      }
      else {
          score = 1;
          rationale = "**Traditional delivery methods** appear to be the norm, with **no integrated digital delivery tools** detected. This high-friction workflow increases the risk of information loss during handover and makes tracking project status difficult.";
      }
      break;

    // MFG-specific categories
    case "Data Management":
      const hasPlant3D = _hasUsage(['plant 3d', 'autocad plant']);
      const plant3DDays = _getDays(['plant 3d', 'autocad plant']);
      
      if (_hasUsage(['vault professional', 'vault plm'])) {
          score = 5;
          const days = _getDays(['vault professional', 'vault plm']);
          rationale = `**Enterprise-grade PDM/PLM** detected with **${days} days** of Vault Professional usage. Your team has established **robust version control**, lifecycle management, and BOM tracking. Data integrity and engineering change processes are well-managed with automated workflows.`;
          if (hasPlant3D) {
            rationale += ` Plant 3D usage (**${plant3DDays} days**) detected—**PowerPack for Plant 3D** would enhance ISO documentation and pipe support takeoffs.`;
          }
      }
      else if (_hasUsage(['vault'])) {
          score = 3;
          const days = _getDays(['vault']);
          rationale = `**Basic PDM** is in use (**${days} days**), providing version control and file organization. Consider upgrading to Vault Professional with the **GRAITEC PowerPack for Vault** for advanced lifecycle management, automated PDF publishing, and property sync capabilities.`;
          if (hasPlant3D) {
            rationale += ` Plant 3D usage (**${plant3DDays} days**) detected—**PowerPack for Plant 3D** would automate isometric generation and data exports.`;
          }
      }
      else if (_hasUsage(['inventor', 'fusion']) || hasPlant3D) {
          score = 2;
          const cadDays = _getDays(['inventor', 'fusion']);
          const totalDays = cadDays + plant3DDays;
          rationale = `CAD tools are in use (**${totalDays} days**) but **no formal PDM system** detected. This creates risks around version control, overwrites, and lost work. **Vault Professional Up and Ready** would establish proper data management with revision control and BOM management.`;
          if (hasPlant3D) {
            rationale += ` **PowerPack for Plant 3D** would streamline equipment library management and ISO documentation.`;
          }
      }
      else {
          score = 1;
          rationale = "**No centralized data management** detected. Engineering files are likely scattered across network drives with **high risk of data loss** and version conflicts. Vault Professional provides the foundation for secure, organized engineering data.";
      }
      break;

    case "PLM":
      if (_hasUsage(['fusion manage', 'plm 360'])) {
          score = 5;
          const days = _getDays(['fusion manage', 'plm 360']);
          rationale = `**Cloud PLM adoption** is strong (**${days} days**). Your team is effectively managing product lifecycles with **automated change orders**, supplier collaboration, and quality tracking through Fusion Manage.`;
      }
      else if (_hasUsage(['vault professional']) && _hasUsage(['inventor'])) {
          score = 4;
          const days = _getDays(['vault professional', 'inventor']);
          rationale = `**Strong PDM foundation** (**${days} days**) with potential to extend to full PLM. The **Vault Connector** with Fusion Manage would add cloud-based change management, supplier collaboration, and NPI workflows without disrupting existing workflows.`;
      }
      else if (_hasUsage(['vault'])) {
          score = 3;
          const days = _getDays(['vault']);
          rationale = `**Basic PDM** in place (**${days} days**). Product lifecycle processes are likely manual or email-based. Fusion Manage would add **automated ECR/ECO workflows**, supplier portals, and quality management while integrating with your existing Vault data.`;
      }
      else if (_hasUsage(['inventor', 'fusion', 'autocad'])) {
          score = 2;
          const days = _getDays(['inventor', 'fusion', 'autocad']);
          rationale = `Design tools are active (**${days} days**) but **no lifecycle management** detected. Product changes, supplier coordination, and quality tracking are likely handled through spreadsheets and email. Vault PLM bundle would provide integrated PDM + cloud PLM.`;
      }
      else {
          score = 1;
          rationale = "**No PLM tools** detected. Product lifecycle processes are likely fragmented and manual. The **Vault PLM bundle** (Vault Professional + Fusion Manage) provides end-to-end lifecycle management from design through manufacturing.";
      }
      break;

  }

  let label = "High Risk";
  let color = "text-red-500";
  
  if (score === 2) { label = "Lagging"; color = "text-orange-500"; }
  if (score === 3) { label = "Defined"; color = "text-yellow-500"; }
  if (score === 4) { label = "Managed"; color = "text-blue-500"; }
  if (score === 5) { label = "Innovative"; color = "text-emerald-500"; }

  return { score, label, color, rationale };
};

interface Recommendation {
  text: string;
  description: string;
  shortDescription: string;
  condition: boolean;
  type: "service" | "training" | "product" | "autodesk";
  price: number;
  scoreRange: [number, number];
  priceTiers?: Record<string, { label: string; price: number }>;
}

export interface PSOEngagementDetail {
  scope: string;
  deliverables: string[];
  timeline: string;
  phases: { name: string; duration: string; activities: string[] }[];
  outcomes: string[];
}

export const PSO_ENGAGEMENT_DETAILS: Record<string, PSOEngagementDetail> = {
  "MCP A.I. Services": {
    scope: "GRAITEC architects and deploys a Model Context Protocol (MCP) server layer that connects AI assistants directly to your Revit and Autodesk environment. AI is the client; the MCP server is the controlled, standardized toolset for your engineering disciplines — ensuring every AI prompt, query, and action operates within governed, validated boundaries.",
    deliverables: [
      "AI-BIM Readiness Assessment — audit of your Revit/Autodesk environment including data quality scores, metadata gap analysis, and governance recommendations",
      "Configured MCP Server(s) — per-discipline setup (Architecture, Structure, MEP) with secure toolset definitions and validated API connectivity",
      "Agentic Workflow Implementation — at least one end-to-end agentic automation (e.g. Manager RFI prompt→Revit model query, or Revit↔Advance Design AI-driven handoff eliminating manual import/export)",
      "Predictive Pre-dimensioning Library — curated prompt set for structural feasibility queries (framing, reinforcement ratios) that generate directly inside Revit from an early-stage description",
      "RAG Knowledge Base — SharePoint/cloud content connected to a cognitive search index with baseline prompt engineering for standardized AI responses",
      "Team Enablement Package — enablement workshop, governance documentation, and MCP server handover guide for IT and power users"
    ],
    timeline: "8–12 weeks",
    phases: [
      {
        name: "Discovery & AI-BIM Readiness",
        duration: "Weeks 1–2",
        activities: [
          "Current-state Revit workflow mapping across disciplines",
          "Data quality and metadata completeness audit",
          "Autodesk toolchain environment assessment",
          "Governance gap analysis and MCP toolset scoping"
        ]
      },
      {
        name: "MCP Server Configuration",
        duration: "Weeks 3–5",
        activities: [
          "MCP server infrastructure setup and security configuration",
          "Per-discipline toolset definition (Architecture, Structure, MEP)",
          "API connectivity validation with Revit and Autodesk platform",
          "Prompt schema and action boundary definition"
        ]
      },
      {
        name: "Agentic Workflows & RAG Build",
        duration: "Weeks 6–9",
        activities: [
          "Agentic automation implementation (Revit↔Advance Design or Manager RFI workflow)",
          "Predictive pre-dimensioning prompt library development and Revit validation",
          "RAG knowledge base construction from SharePoint/cloud content",
          "Cognitive search index configuration and baseline prompt engineering"
        ]
      },
      {
        name: "Validation & Team Enablement",
        duration: "Weeks 10–12",
        activities: [
          "End-to-end workflow testing and internal validation checks",
          "Team enablement workshop (power users, IT, managers)",
          "Governance documentation and MCP server handover guide",
          "Client sign-off and post-engagement support plan"
        ]
      }
    ],
    outcomes: [
      "Managers query live Revit model data with plain-English prompts — no Revit license or expertise required",
      "Revit↔Advance Design data exchange automated end-to-end, eliminating 10–15 manual import/export steps",
      "Preliminary structural framing and reinforcement ratios generated in Revit from a single early-stage prompt",
      "All AI responses, queries, and model actions governed by standardized MCP server definitions"
    ]
  }
};

export const getOptimizerRecommendations = (data: AnalysisResult, userScores?: Record<string, number>, industryMode: IndustryMode = 'AEC') => {
  const usageMap = data.usage.totalDaysByProduct;
  const _hasUsage = (kw: string[]) => hasUsage(usageMap, kw);
  const _getUsageLevel = (kw: string[]) => getUsageLevel(usageMap, kw);
  const _getLowUsage = () => getLowUsageOnComplexProductsCount(data);
  
  // Get the appropriate categories for the industry mode
  const categories = getCategoriesForMode(industryMode);

  const getEffectiveScore = (section: string) => {
    const { score: dataScore } = calculateSectionScore(section, data);
    const userScore = userScores?.[section] ?? 1;
    return (dataScore + (userScore * 2)) / 3;
  };

  const filterByScore = (recs: Recommendation[], section: string) => {
    const effectiveScore = getEffectiveScore(section);
    const seen = new Set<string>();
    const matched = recs
      .filter(r => r.condition && effectiveScore >= r.scoreRange[0] && effectiveScore <= r.scoreRange[1])
      .map(({ scoreRange, ...rest }) => rest)
      .filter(r => {
        if (seen.has(r.text)) return false;
        seen.add(r.text);
        return true;
      });
    const asaIndex = matched.findIndex(r => r.text === "GRAITEC ASA Premium Support");
    if (asaIndex >= 0 && asaIndex < 3) {
      return matched.slice(0, 3);
    }
    if (asaIndex >= 3) {
      const [asa] = matched.splice(asaIndex, 1);
      const result = matched.slice(0, 2);
      result.push(asa);
      return result;
    }
    return matched.slice(0, 3);
  };

  const aecRecommendations = [
    {
      title: "Model Management",
      recommendations: filterByScore([
        {
          text: "Forma Data Management Essentials Training",
          description: "Foundational training to establish your Common Data Environment (CDE). • 97% faster model access: Cloud reduces file opening from 29 minutes (VPN) to under 1 minute • 33-47% operational cost reduction through centralized document management • 92.6% user satisfaction rating for collaboration effectiveness • Covers folder structures, permission configuration, automated notifications, file uploads, version history, markup tools, and mobile access for seamless transition from traditional file servers.",
          shortDescription: "Cloud document management training",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud', 'forma']) || _hasUsage(['revit', 'civil']),
          type: "training",
          price: 1000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Model Coordination Essentials Training",
          description: "Training on Autodesk Model Coordination for automated clash detection in the cloud. • Learn to set up coordination spaces and configure clash detection rules • Understand clash grouping, filtering, and assignment workflows • Create and manage issues for team resolution tracking • Integrate with Forma Data Management for seamless model publishing • Covers real-time coordination dashboards and reporting • Ideal foundation for teams beginning cloud-based model coordination",
          shortDescription: "Cloud clash detection training",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud', 'forma', 'revit', 'civil', 'navisworks']),
          type: "training",
          price: 500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Vault Professional Up and Ready",
          description: "Expert-led implementation service designed to deploy Vault Professional quickly and correctly. • 1,700 engineering hours saved per month through automated BOM transfers • 54% of work week typically wasted searching files—PDM eliminates this • 2-6 month typical payback period • Our engineers configure lifecycle states matching ECO/ECN processes, set up ASME Y14.35M-aligned revision schemes, and establish category-based properties. Includes Inventor/AutoCAD integration, automated file naming, BOM management, and comprehensive training.",
          shortDescription: "Complete Vault deployment and configuration",
          condition: _hasUsage(['inventor', 'autocad']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC FileSync",
          description: "Enterprise file synchronization between Autodesk Forma, BIM 360, Procore, SharePoint, OneDrive, and local servers. • Eliminates 35% non-productive time spent on file management • 95% reduction in file access delays (hours to minutes for large project files) • Real-time bidirectional updates with advanced conflict resolution • Automated backups with configurable retention policies, detailed audit logs for compliance, web dashboard for monitoring, and REST API for custom integrations. Ensure teams always work on current data.",
          shortDescription: "Multi-platform file synchronization",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud', 'forma', 'revit', 'civil']),
          type: "product",
          price: 5880,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Vault Health Check",
          description: "Comprehensive audit of your Vault environment to identify issues and optimization opportunities. • Server Health: Database performance, disk space, and backup verification • Configuration Review: Lifecycle states, permissions, and property mappings • Data Quality: Orphaned files, broken references, and duplicate detection • Usage Analysis: User activity patterns and adoption metrics • Security Audit: Permission inheritance and access control review • Performance Tuning: Identify and resolve slow search and access issues • Best Practice Gaps: Compare configuration against GRAITEC recommendations • Deliverable: Health report with prioritized remediation plan.",
          shortDescription: "Comprehensive Vault environment audit",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 3750,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Vault",
          description: "20+ productivity tools that transform Vault administration and user experience. File/folder property sync ensures metadata consistency across entire project hierarchies with one click. Automated job processing converts IDW/DWG files to PDF/DWF on check-in, with configurable output paths and watermarking. Batch property editing updates thousands of files in seconds rather than hours. Status change controls enforce approval workflows and prevent unauthorized state transitions. Configuration reports export complete Vault settings for documentation and disaster recovery. Advanced BOM comparison highlights changes between revisions for ECO reviews. Automates the repetitive admin tasks that consume hours each week while improving data governance across engineering teams.",
          shortDescription: "Advanced Vault automation tools",
          condition: _hasUsage(['vault']),
          type: "product",
          price: 245,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Autodesk Vault Professional",
          description: "Enterprise-grade data management for CAD/engineering files. • 1,700 hours/month saved through automated BOM transfers • 54% of engineer time typically wasted on file searches—PDM eliminates this waste • 90% reduction in manufacturing errors from outdated drawings • Revision control, lifecycle management, Bill of Materials (BOM), and secure access across distributed teams with multi-site synchronization.",
          shortDescription: "Enterprise PDM for engineering data",
          condition: !_hasUsage(['vault']),
          type: "autodesk",
          price: 870,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Forma Data Management",
          description: "Cloud-based document management for AEC projects. • 97% faster model access vs VPN (29 min → 1 min) • 40%+ productivity boost for smaller teams • 33% operational cost reduction • Centralized file storage, version control, markup tools, and access from anywhere. Foundation of Autodesk Forma with 400+ integrations.",
          shortDescription: "Cloud document management platform",
          condition: !_hasUsage(['docs', 'construction cloud', 'bim 360', 'forma data management']),
          type: "autodesk",
          price: 540,
          scoreRange: [1, 3] as [number, number]
        }
      ], "Model Management")
    },
    {
      title: "Collaboration & Coordination",
      recommendations: filterByScore([
        {
          text: "Navisworks Manage Essentials Training",
          description: "Comprehensive instruction on model aggregation, basic clash detection, and viewpoint creation. • 10x ROI documented: $200K investment → $2.76M savings on single project • 20% construction time reduction through simulated schedules • 38% fewer change orders with early clash detection • Covers importing models from Revit/Civil 3D/IFC, running clash tests with appropriate tolerances, and creating viewpoints for team communication. Establish a sustainable weekly coordination cadence with real project exercises.",
          shortDescription: "Foundation for model coordination",
          condition: _hasUsage(['revit', 'civil']) && !_hasUsage(['navisworks']),
          type: "training",
          price: 1000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Forma Design Collaboration Essentials Training",
          description: "In-depth training on real-time Revit cloud worksharing that transforms how distributed teams collaborate on shared models. Master central model creation and hosting in Autodesk Forma, configure team member permissions and design review workflows, understand package publishing and consumption for consultant coordination, and establish communication protocols using integrated commenting and markup tools. The course covers conflict resolution strategies when multiple users edit simultaneously, best practices for model organization to minimize synchronization conflicts, and troubleshooting common cloud worksharing issues. Ideal for multi-office firms and projects with external consultants.",
          shortDescription: "Enable real-time cloud worksharing",
          condition: _hasUsage(['revit', 'civil 3d']),
          type: "training",
          price: 1500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Autodesk Navisworks Manage",
          description: "Industry-leading clash detection and model coordination software. • 10x ROI documented: $200K VDC investment → $2.76M savings • 23% reduction in rework costs through virtual conflict resolution • $420K-$7M savings documented on individual projects • Aggregate models from multiple disciplines, run automated clash tests, and create 4D simulations for construction sequence visualization.",
          shortDescription: "Advanced clash detection & 4D simulation",
          condition: !_hasUsage(['navisworks']),
          type: "autodesk",
          price: 2835,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Forma Design Collaboration",
          description: "Real-time cloud worksharing for Revit and Civil 3D. • 83% faster model syncing (Designer Group case study) • 30% improvement in project coordination (Jacobs Engineering) • 79% of BIM users report improved project outcomes • Co-author models simultaneously across offices with automatic synchronization, design review tools, and package publishing for consultant coordination.",
          shortDescription: "Real-time cloud design collaboration",
          condition: !_hasUsage(['bim collaborate', 'collaborate pro', 'c4r', 'design collaboration']),
          type: "autodesk",
          price: 925,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Forma Build Unlimited",
          description: "Comprehensive construction management connecting office to field with unlimited sheets. • Unlimited document sheets (no per-sheet limits) • Project management hub for RFIs, submittals, meeting minutes • Quality management with customizable checklists and issue tracking • Safety management with standardized forms and mobile access • Cost control connecting field data to financial impacts in real-time • Best-in-class mobile app for iOS/Android with offline sync • 24/5 expert support and 200+ pre-built integrations • Single source of truth reducing rework and miscommunication",
          shortDescription: "Unlimited construction management platform",
          condition: !_hasUsage(['build', 'bim 360 field']),
          type: "autodesk",
          price: 1680,
          scoreRange: [2, 5] as [number, number]
        }
      ], "Collaboration & Coordination")
    },
    {
      title: "CAD/BIM Standards",
      recommendations: filterByScore([
        {
          text: "Revit for Architecture Up and Ready",
          description: "Comprehensive BIM implementation for architectural teams. • 634% average ROI across BIM implementations (ASCE study) • 82% of BIM users report very positive productivity impact • Up to 20% reduction in project costs • Production-ready environments in weeks. Configure Revit templates, create custom family libraries, establish naming conventions, and document SOPs. Role-based training and quality control checkpoints for maximum consistency.",
          shortDescription: "Complete Revit architecture deployment",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 19250,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Civil 3D Up and Ready",
          description: "Complete Civil 3D deployment with standardized templates, styles, and workflows. • 20-50% productivity gains from standardization (McKinsey) • 1 hour/day saved per person with proper templates • Deliverables include drawing templates, label styles, pipe networks, corridor configurations, and standards manual. Training covers template usage and quality checking. Includes point description key sets, survey configuration, and band set configuration.",
          shortDescription: "Complete Civil 3D deployment",
          condition: _hasUsage(['civil']),
          type: "service",
          price: 18000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Revit Template Creation Services",
          description: "Expert development of production-ready Revit templates tailored to your firm's standards. • Custom project templates with pre-configured view templates, filters, and schedules • Family library development aligned with company standards and workflows • Sheet layouts with automated title block data • Shared parameter files and naming conventions • Quality control checkpoints and validation rules • Documentation of template usage guidelines for team onboarding • Ensures consistency across all projects and reduces setup time for new projects",
          shortDescription: "Custom Revit template development",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 13500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "IDEATE Software Bundle by GRAITEC",
          description: "Complete Revit productivity suite with 6 powerful modules. • BIMLink: Excel↔Revit bidirectional data sync, material takeoffs, bulk parameter editing • Explorer: Advanced model browser with integrated Warnings Manager and QA/QC tools • Sticky: Embed live Excel, Word, and PDF content directly in Revit sheets • StyleManager: Find, audit, and cleanup duplicate styles and materials • IdeateApps: 10 mini-tools including ViewCreator, SmartDelete, Renumber, SpellCheck • Automation: Run batch tasks in background - model health checks, PDF/DWG exports, family updates, scheduled overnight processing • Saves hundreds of hours on data management and repetitive tasks",
          shortDescription: "Complete Revit data & productivity suite",
          condition: _hasUsage(['revit']),
          type: "product",
          price: 7000,
          priceTiers: {
            "5-seat": { label: "5 Seat Bundle", price: 7000 },
            "75-seat": { label: "75 Seat Bundle", price: 20000 },
            "enterprise": { label: "Enterprise Bundle", price: 30000 }
          },
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "GRAITEC Advance Design",
          description: "Industry-leading FEM structural analysis software. • Materials: Steel, concrete, timber, masonry, composites • Standards: Eurocode, AISC, ACI, CSA compliance • Multi-core solver for static, dynamic, seismic analysis • Bi-directional Revit sync via BIM Connect • Automated load generation: wind, snow, seismic, traffic • Solar panel structure generators for PV projects • Comprehensive post-processing with reinforcement drawings",
          shortDescription: "FEM structural analysis & design",
          condition: _hasUsage(['revit', 'advance steel', 'civil']),
          type: "product",
          price: 4200,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Advance Steel",
          description: "60+ productivity features for steel detailing. • Complex beam types: castellated, cellular, corrugated • Cage ladders with multiple exit options • Platform cover creator for grating and plates • Tower builder for telecom and transmission structures • Advanced stair and railing module • IGES/STEP export for CNC fabrication • 87% of users report increased ROI",
          shortDescription: "Enhanced steel detailing & fabrication",
          condition: _hasUsage(['advance steel']),
          type: "product",
          price: 1500,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Strucsoft MWF Pro Metal by GRAITEC",
          description: "Industry-leading Revit plugin for light gauge steel framing. • Template-driven one-click framing for walls, floors, roofs • Automatic MEP clash detection and resolution • Pre-loaded libraries: ClarkDietrich, CEMCO, iSPAN, MarinoWARE • Auto-frame around openings and penetrations • Direct CNC export: Howick, Pinnacle, FRAMECAD • Shop drawings with BOM and 3D previews • 22% field productivity increase reported",
          shortDescription: "Automated LGS framing for Revit",
          condition: _hasUsage(['revit']),
          type: "product",
          price: 3900,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Strucsoft MWF Pro Wood by GRAITEC",
          description: "Comprehensive Revit plugin for timber framing automation. • Engineer floor cassettes with Forte/WoodWorks integration • Rafters with bird's-mouth cuts and tail options • Custom truss profiles and templates • Multi-layer assemblies: sheathing, furring, gypsum • Supports stick, panelized, and modular construction • Green building and energy code compliance • Auto-generated shop drawings and cut lists",
          shortDescription: "Automated wood framing for Revit",
          condition: _hasUsage(['revit']),
          type: "product",
          price: 3500,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Inventor",
          description: "Productivity toolkit for Inventor users. • iCopy Drawings for batch title block replacement • Geometry simplification for downstream use • Advanced BOM management and export • Streamlined design-to-manufacturing workflows • Batch processing for repetitive tasks • Accelerated documentation generation",
          shortDescription: "Inventor productivity add-ons",
          condition: _hasUsage(['inventor']),
          type: "product",
          price: 1200,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Autodesk Revit",
          description: "Industry-standard BIM authoring software for architectural, structural, and MEP design. Parametric modeling, documentation, and collaboration in a single platform.",
          shortDescription: "BIM authoring for AEC projects",
          condition: !_hasUsage(['revit']),
          type: "autodesk",
          price: 3005,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk AutoCAD",
          description: "Professional 2D/3D CAD software with industry-specific toolsets. Draft, annotate, and design with precision using intelligent tools and automation features.",
          shortDescription: "Professional 2D/3D CAD software",
          condition: !_hasUsage(['autocad']),
          type: "autodesk",
          price: 2095,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Inventor Professional",
          description: "3D mechanical design and engineering software. Parametric modeling, simulation, visualization, and documentation for product development.",
          shortDescription: "3D mechanical CAD & simulation",
          condition: !_hasUsage(['inventor']),
          type: "autodesk",
          price: 2585,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "AEC Collection",
          description: "Comprehensive BIM toolkit including Revit, AutoCAD, Civil 3D, Navisworks, InfraWorks, 3ds Max, and 10+ additional products. Best value for multi-discipline AEC firms.",
          shortDescription: "Complete AEC software bundle",
          condition: !(_hasUsage(['aec collection', 'architecture, engineering']) || (_hasUsage(['revit']) && _hasUsage(['autocad']) && (_hasUsage(['civil']) || _hasUsage(['navisworks'])))),
          type: "autodesk",
          price: 3675,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Product Design & Manufacturing Collection",
          description: "Complete toolkit for mechanical engineers including Inventor, AutoCAD, Fusion, HSM, Factory Design, and more. Covers design through manufacturing.",
          shortDescription: "Complete manufacturing software bundle",
          condition: !(_hasUsage(['product design', 'manufacturing collection', 'pdm collection']) || (_hasUsage(['inventor']) && _hasUsage(['autocad']))),
          type: "autodesk",
          price: 3375,
          scoreRange: [2, 5] as [number, number]
        }
      ], "CAD/BIM Standards")
    },
    {
      title: "Support and Training",
      recommendations: filterByScore([
        {
          text: "BIM Roadmap Workshop",
          description: "Strategic assessment of your team's current BIM maturity and creation of a prioritized improvement plan. • 82% of BIM users report positive productivity impact from proper implementation • 75-240% productivity increase on modeled tasks after training (industry benchmarks) • 20% higher staff retention with technology investment • Our analysis identifies gaps in technology, process, and people, benchmarks against industry standards, and creates a phased roadmap. Deliverables include current-state assessment, gap analysis, and ROI-projected investment plan.",
          shortDescription: "Strategic BIM maturity assessment",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks']),
          type: "service",
          price: 2500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Revit Architecture Essentials Training",
          description: "Foundational Revit training covering core architectural workflows. • 634% average ROI across BIM training implementations • 40% faster new hire productivity with structured training • 35% reduction in time spent on non-productive tasks • Led by Autodesk Certified Instructors covering interface navigation, wall/floor/roof modeling, documentation, scheduling, and basic families. Hands-on exercises with industry-relevant projects and reference materials for ongoing learning.",
          shortDescription: "Core Revit architecture training",
          condition: _hasUsage(['revit']),
          type: "training",
          price: 5000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "AutoCAD Essentials Training",
          description: "Foundational AutoCAD training for new users and those needing structured skill development. • 50% faster time-to-productivity for new team members • 40% faster onboarding documented with structured programs • Covers interface navigation, drawing and editing tools, layers, blocks, annotations, dimensions, layouts, and plotting. Hands-on exercises with real-world scenarios and reference materials for ongoing learning.",
          shortDescription: "Core AutoCAD fundamentals training",
          condition: _hasUsage(['autocad']),
          type: "training",
          price: 5000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Civil 3D Essentials Training",
          description: "Comprehensive Civil 3D training covering survey, surfaces, alignments, profiles, corridors, grading, and pipe networks. The program includes hands-on exercises covering real-world project scenarios, immediate access to practice files and reference materials, and full coverage of current Civil 3D workflows. Covers points and survey, surface creation, alignment and profile design, assembly and corridor modeling, grading, and plan production workflows.",
          shortDescription: "Core Civil 3D training",
          condition: _hasUsage(['civil']),
          type: "training",
          price: 5000,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "GRAITEC ASA Premium Support",
          description: "GRAITEC Advantage Support delivers enhanced technical assistance with proven ROI. • 75% material retention when learning is applied on the job vs 5-10% from self-paced LMS (National Training Laboratories) • 19-23% performance improvement with ongoing coaching vs LMS-only training (Gallup & Sales Executive Council) • BENEFITS: Custom installation and deployment assistance | File and application behavior troubleshooting and resolution | Seamless case escalation for complex issues | Autodesk Forma Account Activation assistance | Autodesk Account and User Management consulting including Usage Reporting | Personalized expert-led how-to guidance for key features and functions | Live support and subscription management for GRAITEC, Autodesk, Ideate, StrucSoft, and Bluebeam software | Seasoned enablement team of subject matter and industry experts",
          shortDescription: "Priority technical support",
          condition: true,
          type: "service",
          price: calculateASATieredPrice(data.subscriptions.totalAssets || 10),
          scoreRange: [1, 5] as [number, number]
        }
      ], "Support and Training")
    },
    {
      title: "Project Delivery",
      recommendations: filterByScore([
        {
          text: "BIM Roadmap Workshop",
          description: "Comprehensive review of your current project delivery workflows to identify digitization opportunities and technology gaps. Our consultants interview key stakeholders across disciplines, observe actual work processes, and analyze document flows from design through construction handover. The assessment evaluates your current technology stack utilization, identifies manual processes ripe for automation, benchmarks your digital maturity against industry leaders, and provides a prioritized roadmap for improvement. Deliverables include a current-state process map, gap analysis against best practices, recommended tool and process investments with ROI projections, and a phased implementation timeline.",
          shortDescription: "Strategic delivery assessment",
          condition: _hasUsage(['revit', 'civil', 'autocad', 'navisworks']),
          type: "service",
          price: 2500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC Advance Workshop",
          description: "Manufacturing execution system (MES) for rebar, steel, and precast fabrication. • 25-40% reduction in material waste documented • 30% improvement in production throughput • Real-time production tracking with barcode scanning • Import models from Revit/Advance Steel/Tekla, generate optimized cutting lists and CNC files, manage stock inventory, production scheduling with resource leveling, and quality control checkpoints. ERP integration for accurate job costing.",
          shortDescription: "Fabrication workflow automation",
          condition: _hasUsage(['advance steel', 'revit']),
          type: "product",
          price: 5500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Forma Build",
          description: "Complete construction project management connecting office to field. • 3x productivity increase documented (CPPI case study) • 75% faster drawing distribution to field teams • 22% field productivity increase reported • RFIs, submittals, quality, safety, cost management, and real-time mobile access with offline capabilities for remote jobsites.",
          shortDescription: "End-to-end construction management",
          condition: !_hasUsage(['build']),
          type: "autodesk",
          price: 1680,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Forma Takeoff",
          description: "Quantification tool for 2D and 3D construction takeoffs. Extract quantities from PDFs and models for accurate estimating and bid preparation.",
          shortDescription: "2D/3D quantity takeoff for estimating",
          condition: !_hasUsage(['takeoff']),
          type: "autodesk",
          price: 1250,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Civil 3D",
          description: "Civil engineering design and documentation software. Survey, site design, grading, pipe networks, corridors, and construction documentation.",
          shortDescription: "Civil engineering BIM software",
          condition: !_hasUsage(['civil 3d', 'civil3d']),
          type: "autodesk",
          price: 2780,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk InfraWorks",
          description: "Infrastructure design and visualization software. Conceptual design, analysis, and visualization for roads, bridges, and drainage systems.",
          shortDescription: "Infrastructure conceptual design",
          condition: !_hasUsage(['infraworks']),
          type: "autodesk",
          price: 2155,
          scoreRange: [2, 4] as [number, number]
        }
      ], "Project Delivery")
    }
  ];

  // MFG-specific recommendations
  const mfgRecommendations = [
    {
      title: "Data Management",
      recommendations: filterByScore([
        {
          text: "Vault Professional Up and Ready",
          description: "Expert-led PDM implementation for manufacturing teams. • 1,700 engineering hours/month saved through automated BOM transfers • 54% of work week typically wasted on file searches—eliminated • 2-6 month payback period • Configure lifecycle states, revision schemes, Inventor/AutoCAD integration, and comprehensive training.",
          shortDescription: "Complete Vault PDM deployment",
          condition: !_hasUsage(['vault professional']),
          type: "service",
          price: 8500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Vault Basic Up and Ready",
          description: "Entry-level Vault deployment for teams new to PDM. • Server Configuration: Install and configure Vault Basic server and clients • Folder Structure: Design file organization matching team workflows • User Setup: Configure user accounts and basic permissions • CAD Integration: Set up Inventor and/or AutoCAD integration for check-in/check-out • File Naming: Establish naming conventions and folder templates • Search Configuration: Configure quick searches for common retrieval patterns • Training: Vault Basic user and admin essentials training included • Ideal starting point for teams transitioning from network file shares to managed PDM",
          shortDescription: "Entry-level PDM deployment",
          condition: !_hasUsage(['vault']),
          type: "service",
          price: 6500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Vault",
          description: "20+ productivity tools for Vault automation. • Property Sync: Automatic metadata population from CAD files • PDF Publisher: Batch generate PDFs with watermarks on lifecycle transitions • BOM Compare: Side-by-side assembly comparison with visual diff • Batch Editor: Mass update properties across thousands of files • Advanced Reporting: Custom reports with scheduling and email delivery • 40% reduction in administrative overhead • Automates repetitive tasks while ensuring data governance compliance",
          shortDescription: "Advanced Vault automation tools",
          condition: _hasUsage(['vault']),
          type: "product",
          price: 245,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Vault Health Check",
          description: "Comprehensive audit of your Vault environment. • Server Health: Database performance, disk space, and backup verification • Configuration Review: Lifecycle states, permissions, and property mappings • Data Quality: Orphaned files, broken references, and duplicate detection • Usage Analysis: User activity patterns and adoption metrics • Security Audit: Permission inheritance and access control review • Performance Tuning: Identify and resolve slow search and access issues • Best Practice Gaps: Compare configuration against GRAITEC recommendations • Deliverable: Health report with prioritized remediation plan.",
          shortDescription: "Comprehensive Vault environment audit",
          condition: true,
          type: "service",
          price: 3750,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Autodesk Vault Professional",
          description: "Enterprise PDM for CAD/engineering files. • Version Control: Check-in/check-out with full revision history and rollback • Lifecycle Management: Configurable states (WIP→Review→Released→Obsolete) with approval workflows • BOM Management: Automatic Bill of Materials extraction from CAD assemblies • Multi-site Sync: Replicate data across distributed engineering teams • Inventor/AutoCAD Integration: Native file references, visualization, and property mapping • Search & Retrieval: Find files 54% faster with category-based properties • Foundation for manufacturing data management with upgrade path to Vault PLM",
          shortDescription: "Enterprise PDM solution",
          condition: !_hasUsage(['vault']),
          type: "autodesk",
          price: 870,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Vault Upgrade",
          description: "Vault Professional server migration service (SER.VLT.OSU). • Kickoff & Project Management (up to 1 hour): Meet stakeholders to define project details and timeline, determine hardware and software requirements for Vault Professional server, schedule installation dates • Vault Professional Server Migration (up to 8 hours): Create Vault backup, in-place upgrade of Vault Server, upgrade SQL Server if required, includes Inventor Content upgrade.",
          shortDescription: "Managed Vault server migration",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 2250,
          scoreRange: [2, 5] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Plant 3D",
          description: "Productivity add-on streamlining process plant design workflows. • Manufacturer Reference System: Auto-reload vendor equipment models with update tracking • Data Manager Tool: Auto-populate line group values and isometric title blocks, eliminating manual entry • Export Supports: Generate pipe support takeoffs with dimensional data exported to Excel • Line Manager: Enhanced ISO sheet numbering with color scheme control and spool assignment • Copy Drawings: Reuse design data between projects and export to native AutoCAD for Revit import • Equipment Library Management: Streamline Inventor/SolidWorks/CATIA vendor model integration • Annual subscription—contact GRAITEC for pricing",
          shortDescription: "Plant 3D workflow automation",
          condition: _hasUsage(['plant 3d', 'autocad plant']),
          type: "product",
          price: 980,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Forma Data Management Essentials Training",
          description: "Foundational training to establish your Common Data Environment (CDE) for manufacturing teams. • 97% faster model access: Cloud reduces file opening from 29 minutes (VPN) to under 1 minute • 33-47% operational cost reduction through centralized document management • 92.6% user satisfaction rating for collaboration effectiveness • Covers folder structures, permission configuration, automated notifications, file uploads, version history, markup tools, and mobile access for seamless transition from traditional file servers.",
          shortDescription: "Cloud document management training",
          condition: true,
          type: "training",
          price: 1000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Forma Data Management",
          description: "Cloud-based document management for engineering and manufacturing teams. • 97% faster model access vs VPN (29 min → 1 min) • 40%+ productivity boost for smaller teams • 33% operational cost reduction • Centralized file storage, version control, markup tools, and access from anywhere. Foundation of Autodesk Forma with 400+ integrations.",
          shortDescription: "Cloud document management platform",
          condition: !_hasUsage(['docs', 'construction cloud', 'bim 360', 'forma data management']),
          type: "autodesk",
          price: 540,
          scoreRange: [1, 3] as [number, number]
        }
      ], "Data Management")
    },
    {
      title: "PLM",
      recommendations: filterByScore([
        {
          text: "Autodesk Vault Connector",
          description: "Free native integration connecting Vault Professional to Fusion Manage (PLM). Included with Vault Professional 2026.1+. • Bi-directional sync of Items, BOMs, and design representations (PDF, STEP, DXF) • Embedded Fusion Manage panel directly inside Vault client — no context switching • Inventor integration for direct Item sync from design environment • Lifecycle state updates triggered by Fusion Manage change orders • NPI/NPD workflows with phase-gate milestones and task assignments • Supplier collaboration portals for RFQs and document exchange • No custom development or third-party connectors needed • Minutes to set up via ADMS Console.",
          shortDescription: "Free PDM-to-PLM connector",
          condition: true,
          type: "autodesk",
          price: 0,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Vault Professional with Fusion Manage Innovate",
          description: "Strategic integration connecting PDM to cloud PLM for extended enterprise. • Architecture Design: Define data flow between desktop PDM and cloud PLM • Connector Configuration: Set up bi-directional sync of items and BOMs • Workspace Design: Create Fusion Manage workspaces for change, quality, and supplier management • Process Mapping: Align Vault lifecycle to Fusion Manage workflows • User Training: Role-based training for engineering, purchasing, and management • Change Management: Implement org-change approach for PLM adoption • Ongoing Support: 90-day hypercare period post go-live • 40% reduction in ECO cycle time",
          shortDescription: "PDM to cloud PLM integration",
          condition: !_hasUsage(['fusion manage', 'plm 360']),
          type: "service",
          price: 23500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Vault Professional with Engineering Change Orders Empower Up",
          description: "Implement engineering change order workflows in Vault Professional. • Change Order Setup: Configure ECO form fields and workflow stages • Item Master: Establish released item management with revision control • Impact Analysis: Set up where-used tracking for change assessment • Approval Workflows: Configure multi-stage approvals with notifications • Effectivity Dating: Manage revision cut-in dates for production • Integration: Connect ECO process to ERP and MRP systems • Reporting: Create change history and approval tracking reports",
          shortDescription: "Engineering change management",
          condition: _hasUsage(['fusion manage', 'plm 360', 'vault']),
          type: "service",
          price: 9250,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Autodesk Fusion Manage",
          description: "Cloud PLM for distributed product teams. • Change Management: Full ECR/ECO workflow with configurable approval matrices • BOM Management: Multi-level BOMs with revision comparison and where-used analysis • NPI Workflows: Phase-gate processes with milestone tracking and task assignments • Supplier Collaboration: Secure portals for RFQs, specs, and document exchange • Quality Tracking: CAPA, NCR, and defect management with root cause analysis • Mobile Access: Review and approve changes from anywhere • Vault Integration: Native connector for PDM-to-PLM data flow • Available as Fusion Manage Extension ($495/year) or standalone enterprise PLM (contact Autodesk for pricing)",
          shortDescription: "Cloud-based product lifecycle management",
          condition: !_hasUsage(['fusion manage', 'plm 360']),
          type: "autodesk",
          price: 495,
          scoreRange: [1, 4] as [number, number]
        }
      ], "PLM")
    },
    {
      title: "Collaboration & Coordination",
      recommendations: filterByScore([
        {
          text: "Navisworks Manage Essentials Training",
          description: "Comprehensive instruction on model aggregation, basic clash detection, and viewpoint creation. • 10x ROI documented: $200K investment → $2.76M savings on single project • 20% construction time reduction through simulated schedules • 38% fewer change orders with early clash detection • Covers importing models from Revit/Civil 3D/IFC, running clash tests with appropriate tolerances, and creating viewpoints for team communication. Establish a sustainable weekly coordination cadence with real project exercises.",
          shortDescription: "Foundation for model coordination",
          condition: _hasUsage(['revit', 'civil']) && !_hasUsage(['navisworks']),
          type: "training",
          price: 1000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Forma Design Collaboration Essentials Training",
          description: "In-depth training on real-time Revit cloud worksharing that transforms how distributed teams collaborate on shared models. Master central model creation and hosting in Autodesk Forma, configure team member permissions and design review workflows, understand package publishing and consumption for consultant coordination, and establish communication protocols using integrated commenting and markup tools. The course covers conflict resolution strategies when multiple users edit simultaneously, best practices for model organization to minimize synchronization conflicts, and troubleshooting common cloud worksharing issues. Ideal for multi-office firms and projects with external consultants.",
          shortDescription: "Enable real-time cloud worksharing",
          condition: _hasUsage(['revit', 'civil 3d']),
          type: "training",
          price: 1500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Autodesk Navisworks Manage",
          description: "Industry-leading clash detection and model coordination software. • 10x ROI documented: $200K VDC investment → $2.76M savings • 23% reduction in rework costs through virtual conflict resolution • $420K-$7M savings documented on individual projects • Aggregate models from multiple disciplines, run automated clash tests, and create 4D simulations for construction sequence visualization.",
          shortDescription: "Advanced clash detection & 4D simulation",
          condition: !_hasUsage(['navisworks']),
          type: "autodesk",
          price: 2835,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Forma Design Collaboration",
          description: "Real-time cloud worksharing for Revit and Civil 3D. • 83% faster model syncing (Designer Group case study) • 30% improvement in project coordination (Jacobs Engineering) • 79% of BIM users report improved project outcomes • Co-author models simultaneously across offices with automatic synchronization, design review tools, and package publishing for consultant coordination.",
          shortDescription: "Real-time cloud design collaboration",
          condition: !_hasUsage(['bim collaborate', 'collaborate pro', 'c4r', 'design collaboration']),
          type: "autodesk",
          price: 925,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Forma Build Unlimited",
          description: "Comprehensive construction management connecting office to field with unlimited sheets. • Unlimited document sheets (no per-sheet limits) • Project management hub for RFIs, submittals, meeting minutes • Quality management with customizable checklists and issue tracking • Safety management with standardized forms and mobile access • Cost control connecting field data to financial impacts in real-time • Best-in-class mobile app for iOS/Android with offline sync • 24/5 expert support and 200+ pre-built integrations • Single source of truth reducing rework and miscommunication",
          shortDescription: "Unlimited construction management platform",
          condition: !_hasUsage(['build', 'bim 360 field']),
          type: "autodesk",
          price: 1680,
          scoreRange: [2, 5] as [number, number]
        },
        {
          text: "Forma Data Management Essentials Training",
          description: "Foundational training to establish your Common Data Environment (CDE) for manufacturing teams. • 97% faster model access: Cloud reduces file opening from 29 minutes (VPN) to under 1 minute • 33-47% operational cost reduction through centralized document management • 92.6% user satisfaction rating for collaboration effectiveness • Covers folder structures, permission configuration, automated notifications, file uploads, version history, markup tools, and mobile access for seamless transition from traditional file servers.",
          shortDescription: "Cloud document management training",
          condition: true,
          type: "training",
          price: 1000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Forma Data Management",
          description: "Cloud-based document management for engineering and manufacturing teams. • 97% faster model access vs VPN (29 min → 1 min) • 40%+ productivity boost for smaller teams • 33% operational cost reduction • Centralized file storage, version control, markup tools, and access from anywhere. Foundation of Autodesk Forma with 400+ integrations.",
          shortDescription: "Cloud document management platform",
          condition: !_hasUsage(['docs', 'construction cloud', 'bim 360', 'forma data management']),
          type: "autodesk",
          price: 540,
          scoreRange: [1, 3] as [number, number]
        }
      ], "Collaboration & Coordination")
    },
    {
      title: "Support and Training",
      recommendations: filterByScore([
        {
          text: "Vault Unlimited Remote Support with Upgrades",
          description: "Unlimited remote technical support for Vault Professional environments with included version upgrades. • Unlimited support incidents — no per-call fees • Troubleshooting: File check-in/out issues, replication errors, permissions, and connectivity • Configuration assistance: Lifecycle, categories, numbering schemes, and property definitions • Performance optimization: Database tuning, IIS configuration, and file store management • Upgrade planning and execution: Compatibility checks, backup strategy, and staged rollout • Covers Vault Basic, Vault Workgroup, and Vault Professional editions.",
          shortDescription: "Unlimited Vault support & upgrades",
          condition: true,
          type: "service",
          price: 3995,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Inventor Professional Essentials Training",
          description: "Comprehensive training on parametric modeling and manufacturing workflows. • Part Modeling: Sketching, features, parameters, and design intent • Assembly Design: Constraints, joints, frame generator, and content center • Sheet Metal: Unfold, flat patterns, corner relief, and bend tables • Drawings: Views, dimensions, annotations, and revision management • iLogic: Rule-based design automation and configuration • Stress Analysis: Built-in FEA for design validation • Export Formats: STEP, IGES, DWG, and neutral format best practices • Hands-on exercises with real manufacturing scenarios",
          shortDescription: "Complete Inventor training",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 8000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "AutoCAD Electrical Essentials Training",
          description: "Foundational training for electrical control design automation. • Project Management: Create and manage multi-sheet electrical projects with cross-referencing • Schematic Design: Insert ladder logic, power, and control components with automatic wire numbering • Component Insertion: Catalog-based symbol placement with automatic tagging and annotation • Wire Management: Intelligent wire routing with automatic conductor labeling and tracking • Panel Layout: Generate and link panel footprints from schematic symbols • Reports: Bill of Materials, wire from/to lists, terminal plans, and PLC I/O reports • Title Blocks: Customize project-wide title block data with auto-updating fields • 3-day instructor-led training with hands-on exercises using industry scenarios",
          shortDescription: "Electrical design fundamentals",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "training",
          price: 5000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "AutoCAD Electrical Up and Ready",
          description: "Complete implementation service for electrical design standardization. • Project Template Setup: Configure title blocks, wire styles, and drawing standards • Symbol Library Configuration: Set up component catalogs matching your vendors and standards • Wire Numbering Schemes: Configure automatic wire labeling matching plant conventions • Panel Layout Standards: Establish footprint libraries and spacing requirements • Report Templates: Customize BOM, wire lists, and terminal reports to your formats • Drawing Standards: Implement layer naming, line styles, and company-specific practices • User Training: Essentials training included for design team",
          shortDescription: "Complete electrical design deployment",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "service",
          price: 7500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "AutoCAD Electrical Empower Up",
          description: "Optimization service for mature electrical design teams. • Workflow Analysis: Identify bottlenecks in schematic creation and documentation • Symbol Library Optimization: Audit and streamline component catalogs • Report Customization: Create project-specific reports and export formats • Integration Assessment: Evaluate connections to PLM, ERP, and manufacturing systems • Automation Opportunities: Identify repetitive tasks for circuit builder automation • Standards Compliance: Review designs against IEC, NFPA, or JIC standards • Template Refinement: Update project templates based on lessons learned • Deliverable: Optimization roadmap with implementation priorities",
          shortDescription: "Optimize electrical workflows",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "service",
          price: 12000,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "AutoCAD Electrical Innovate",
          description: "Strategic transformation for electrical design departments. • Digital Thread Analysis: Map data flow from electrical design through manufacturing and service • Multi-Discipline Coordination: Integrate electrical with mechanical and plant design workflows • Cloud Collaboration: Implement Forma Data Management for distributed team access • Automation Strategy: Design rule-based circuit generation and report automation • Quality Assurance: Implement design validation and error-checking procedures • Knowledge Management: Capture tribal knowledge in reusable templates and standards • Change Process: Establish revision control and approval workflows • Strategic roadmap for electrical design excellence with phased implementation",
          shortDescription: "Strategic electrical transformation",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "service",
          price: 37000,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Inventor Professional Intermediate Training",
          description: "Advanced techniques for experienced Inventor users. • Frame Generator: Structural frame design with notches and end treatments • Tube and Pipe: Routed piping and tubing with fittings and reports • Cable and Harness: Electrical routing with wire lists and nail board drawings • Advanced Assembly: Positional representations, LOD, and assembly simplification • Design Accelerators: Bolted connections, gears, cams, and bearings • iProperties: Managing metadata and custom properties • Weldments: Weld symbols, preparations, and weld bead features • 3-day course building on Essentials knowledge",
          shortDescription: "Advanced Inventor techniques",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 7000,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Inventor Professional Productivity Training",
          description: "Automation and efficiency training for power users. • iLogic: Rule-based design automation and configuration • Design Automation: Parameter-driven families and variants • iCopy: Reusing design patterns across assemblies • Custom Content Center: Creating and managing company-specific libraries • Drawing Automation: Rule-driven annotation and view creation • External Data: Linking Excel spreadsheets and databases to designs • API Introduction: Understanding Inventor's customization capabilities • 2-day course focused on reducing repetitive design tasks",
          shortDescription: "Design automation mastery",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 3000,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Inventor Up and Ready",
          description: "Complete Inventor deployment for new implementations. • Template Configuration: Drawing borders, title blocks, and company standards • iProperties Setup: Configure custom properties for BOM and PDM integration • Content Center: Set up company-specific standard parts and configurations • Styles and Standards: Configure dimension, text, and annotation styles • Drawing Standards: Establish company-specific drawing conventions • Material Library: Configure material database with company specifications • Project File Setup: Configure paths, workspaces, and file locations • Includes Essentials Training for design team",
          shortDescription: "Complete Inventor deployment",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 10000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Inventor Empower Up",
          description: "Optimization service for established Inventor environments. • Workflow Audit: Analyze current design processes for bottlenecks • Template Optimization: Refine drawing templates and iProperties configuration • iLogic Development: Create custom automation rules for repetitive tasks • Content Center Enhancement: Expand and optimize standard parts libraries • Performance Tuning: Optimize large assembly handling and graphics settings • Integration Review: Assess PDM and downstream system connections • Best Practices: Implement naming conventions and folder structures • Deliverable: Optimization report with prioritized improvements",
          shortDescription: "Optimize Inventor workflows",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 17500,
          scoreRange: [3, 4] as [number, number]
        },
        {
          text: "Inventor Innovate",
          description: "Strategic transformation for advanced manufacturing design. • Digital Twin Strategy: Connect Inventor models to IoT and simulation systems • Generative Design: Implement AI-driven topology optimization workflows • Simulation Integration: Connect Nastran and CFD for virtual product testing • Model-Based Definition: Transition from drawings to annotated 3D models • Factory Layout: Integrate with Factory Design Utilities for layout optimization • Cloud Workflows: Implement Fusion 360 collaboration for distributed teams • Manufacturing Integration: Connect design to CAM and CNC systems • Strategic roadmap for design excellence",
          shortDescription: "Strategic design transformation",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 23500,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Vault Professional with Numbering Up and Ready",
          description: "Vault Professional deployment with automated part numbering. • Numbering Schemes: Configure category-based sequential numbering • Number Generation: Automatic part number assignment on lifecycle promotion • Category Setup: Organize files by type with category-specific properties • Naming Conventions: Enforce file naming standards with validation rules • Property Mapping: Auto-populate iProperties from Vault categories • Search Configuration: Set up quick-find and saved searches for fast retrieval • Standard Up and Ready: Includes lifecycle, permissions, and integration setup • Ideal for teams transitioning from manual numbering systems",
          shortDescription: "PDM with auto-numbering",
          condition: !_hasUsage(['vault professional']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Vault Professional with Numbering and Data Loading Up and Ready",
          description: "Vault deployment including migration of existing design data. • Data Assessment: Analyze existing file structures and identify migration scope • Folder Structure: Design optimal Vault folder hierarchy • Bulk Loading: Import existing CAD files with metadata preservation • Property Mapping: Transfer file properties and metadata to Vault format • Reference Resolution: Repair broken links and consolidate assemblies • Quality Verification: Validate migrated data for completeness and accuracy • Cleanup: Remove duplicates and obsolete files during migration • Includes standard Vault Professional Up and Ready configuration with automated numbering",
          shortDescription: "PDM deployment with data migration",
          condition: !_hasUsage(['vault professional']),
          type: "service",
          price: 18500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Vault Professional with Engineering Change Orders Empower Up",
          description: "Implement engineering change order workflows in Vault. • Change Order Setup: Configure ECO form fields and workflow stages • Item Master: Establish released item management with revision control • Impact Analysis: Set up where-used tracking for change assessment • Approval Workflows: Configure multi-stage approvals with notifications • Effectivity Dating: Manage revision cut-in dates for production • Integration: Connect ECO process to ERP and MRP systems • Reporting: Create change history and approval tracking reports",
          shortDescription: "Engineering change management",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 9250,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Vault Professional with Items Empower Up",
          description: "Implement item-based BOM management in Vault Professional. • Item Master Setup: Configure item categories and properties • BOM Extraction: Automatic BOM generation from assembly structures • BOM Comparison: Track changes between assembly revisions • ERP Integration: Connect Vault items to ERP material masters • Where-Used Analysis: Track item usage across all assemblies • Revision Management: Implement item-level revision control • Reporting: Create BOM reports in multiple formats",
          shortDescription: "Item and BOM management",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 10000,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Vault Professional with Data Standard Empower Up",
          description: "Implement Vault Data Standard for custom UI and automation. • Data Standard Configuration: Customize file and folder creation dialogs with business rules • Property Mapping: Auto-populate metadata from CAD properties and user selections • Naming Rules: Enforce automated naming conventions through configurable logic • Category Assignment: Automatic file categorization based on project or discipline • Template Automation: Custom new-file workflows with pre-populated properties • Validation Rules: Prevent incorrect data entry with field-level validation • User Interface: Tailored dialogs matching your engineering workflows",
          shortDescription: "Vault Data Standard customization",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 12250,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Vault Professional with Custom Objects Empower Up",
          description: "Extend Vault with custom objects for specialized data management. • Custom Object Design: Create custom entities (e.g., projects, equipment, tooling) beyond standard file/item objects • Relationship Mapping: Link custom objects to files, items, and other objects with configurable associations • Property Configuration: Define custom properties and behaviors for each object type • Lifecycle Integration: Apply lifecycle management to custom objects with state transitions • Search & Reporting: Include custom objects in Vault search and report capabilities • Workflow Automation: Trigger actions based on custom object state changes • UI Integration: Custom object forms accessible from Vault client interface",
          shortDescription: "Custom Vault object management",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 13000,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Vault Professional with Data Standard and Data Loading Services Empower Up",
          description: "Combined Data Standard implementation with legacy data migration. • Data Standard Setup: Full configuration of custom dialogs, naming rules, and automation • Data Assessment: Analyze existing file structures, metadata, and reference chains • Migration Planning: Map source data to Vault categories, properties, and folder hierarchy • Bulk Loading: Import CAD files with preserved references, metadata, and revision history • Data Cleanup: Remove duplicates, resolve broken references, and standardize naming • Validation: Verify migrated data integrity with automated quality checks • Post-Migration Support: User training on new Data Standard workflows with migrated data",
          shortDescription: "Data Standard + data migration",
          condition: !_hasUsage(['vault professional']),
          type: "service",
          price: 23000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Vault Multi Step Upgrade",
          description: "Complex Vault upgrade spanning multiple versions with full data migration. • Version Path Analysis: Determine required intermediate upgrade steps • Sequential Migration: Execute each upgrade step with validation between versions • Database Conversion: Handle schema changes across multiple version boundaries • Customization Audit: Document and migrate custom behaviors, reports, and integrations through each version • Compatibility Testing: Verify CAD application compatibility at each stage • Performance Baseline: Compare pre/post upgrade metrics to confirm improvements • Extended Support: 60-day post-upgrade support for multi-version transitions • Ideal for organizations that have deferred upgrades across several Vault releases",
          shortDescription: "Multi-version Vault upgrade",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 6250,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Vault Professional with Autodesk Forma Innovate",
          description: "Strategic integration connecting Vault Professional PDM to Autodesk Forma (formerly Autodesk Construction Cloud). • Architecture Design: Define data flow between manufacturing PDM and construction project management • Connector Setup: Configure bi-directional sync between Vault and Forma/BIM 360 • Document Publishing: Automate release of manufacturing documents to construction teams • Cross-Discipline Coordination: Bridge engineering design data with field construction workflows • Access Control: Configure role-based permissions across both platforms • Training: Role-based training for engineering and construction stakeholders • Ideal for firms bridging manufacturing and construction disciplines",
          shortDescription: "Vault to Forma integration",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 9500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Vault Health Check",
          description: "Comprehensive audit of your Vault environment. • Server Health: Database performance, disk space, and backup verification • Configuration Review: Lifecycle states, permissions, and property mappings • Data Quality: Orphaned files, broken references, and duplicate detection • Usage Analysis: User activity patterns and adoption metrics • Security Audit: Permission inheritance and access control review • Performance Tuning: Identify and resolve slow search and access issues • Best Practice Gaps: Compare configuration against GRAITEC recommendations • Deliverable: Health report with prioritized remediation plan",
          shortDescription: "Vault environment audit",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 3750,
          scoreRange: [2, 5] as [number, number]
        },
        {
          text: "Vault One Step Upgrade",
          description: "Managed upgrade to latest Vault version with minimal disruption. • Pre-Upgrade Assessment: Compatibility check and customization inventory • Database Backup: Complete backup with verified restore capability • Test Migration: Upgrade in test environment with user validation • Customization Update: Migrate custom behaviors, reports, and integrations • Client Deployment: Coordinate workstation updates across user base • Post-Upgrade Testing: Verify all workflows function correctly • Rollback Plan: Documented recovery procedure if issues arise • Includes 30 days post-upgrade support",
          shortDescription: "Managed Vault upgrade",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 2250,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Vault Professional with Fusion Manage Innovate",
          description: "Strategic integration connecting PDM to cloud PLM for extended enterprise. • Architecture Design: Define data flow between desktop PDM and cloud PLM • Connector Configuration: Set up bi-directional sync of items and BOMs • Workspace Design: Create Fusion Manage workspaces for change, quality, and supplier management • Process Mapping: Align Vault lifecycle to Fusion Manage workflows • User Training: Role-based training for engineering, purchasing, and management • Change Management: Implement org-change approach for PLM adoption • Ongoing Support: 90-day hypercare period post go-live • Strategic engagement for organizations scaling beyond engineering",
          shortDescription: "PDM to cloud PLM integration",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 23500,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Plant 3D User Essentials Training",
          description: "Comprehensive training for Plant 3D designers and modelers. • Project Setup: Configure project properties, P&ID standards, and folder structure • P&ID Creation: Insert equipment, instruments, and lines with intelligent tagging • 3D Modeling: Route piping, place equipment, and create structural elements • Spec-Driven Design: Use piping specifications for automated component selection • Isometric Generation: Create fabrication isometrics with bill of materials • Orthographic Views: Generate plans, sections, and elevations from 3D model • Collaboration: Work with multiple users on cloud-hosted projects",
          shortDescription: "Plant design fundamentals",
          condition: _hasUsage(['plant 3d', 'autocad plant']),
          type: "training",
          price: 9000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Plant 3D with Forma Design Collaboration Up and Ready",
          description: "Cloud-connected Plant 3D implementation for distributed teams. • Project Setup: Configure cloud-hosted projects with role-based access • P&ID Standards: Implement symbol libraries and tag formats • Piping Specifications: Configure spec-driven component selection • Collaboration Workflows: Set up check-in/check-out and conflict resolution • Isometric Configuration: Customize fabrication isometric styles and outputs • Integration: Connect with Navisworks for coordination and clash detection • Includes User Training for design team",
          shortDescription: "Cloud plant design deployment",
          condition: _hasUsage(['plant 3d', 'autocad plant']),
          type: "service",
          price: 11000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Plant Roadmap Workshop",
          description: "Strategic assessment for plant and process design organizations. • Current State Analysis: Document existing tools, workflows, and pain points • Maturity Assessment: Benchmark against industry best practices • Technology Evaluation: Assess fit of Plant 3D, BIM Collaborate, and supporting tools • Integration Opportunities: Identify connections to engineering databases and EPC workflows • Training Gaps: Assess team skills and develop learning roadmap • Implementation Phases: Prioritize improvements with ROI projections • Deliverable: 3-year digital transformation roadmap for plant engineering",
          shortDescription: "Plant engineering strategy",
          condition: _hasUsage(['plant 3d', 'autocad plant']) || _hasUsage(['autocad']),
          type: "service",
          price: 1000,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "GRAITEC ASA Premium Support",
          description: "GRAITEC Advantage Support delivers enhanced technical assistance with proven ROI. • 75% material retention when learning is applied on the job vs 5-10% from self-paced LMS (National Training Laboratories) • 19-23% performance improvement with ongoing coaching vs LMS-only training (Gallup & Sales Executive Council) • BENEFITS: Custom installation and deployment assistance | File and application behavior troubleshooting and resolution | Seamless case escalation for complex issues | Autodesk Forma Account Activation assistance | Autodesk Account and User Management consulting including Usage Reporting | Personalized expert-led how-to guidance for key features and functions | Live support and subscription management for GRAITEC, Autodesk, Ideate, StrucSoft, and Bluebeam software | Seasoned enablement team of subject matter and industry experts",
          shortDescription: "Priority technical support",
          condition: true,
          type: "service",
          price: calculateASATieredPrice(data.subscriptions.totalAssets || 10),
          scoreRange: [1, 5] as [number, number]
        }
      ], "Support and Training")
    },
    {
      title: "Design Automation",
      recommendations: filterByScore([
        {
          text: "Ruler (CPQ Hub)",
          description: "Your front-end logic engine. It converts complex technical specs into 'sales language,' enabling rule-based quoting and instant 3D engineering outputs. • Syncs BOMs directly to your ERP/PDM • Ensures the digital thread begins at the first customer touchpoint • Web-based rules engine for product configuration with real-time quoting • Auto-generates Inventor assemblies, parts, and BOMs from configurator rules • Automated production drawings and sales documentation without API programming • Integrates with Autodesk Vault for PDM workflows and Design Automation API for cloud-based model generation.",
          shortDescription: "Rule-based quoting and instant 3D engineering outputs",
          condition: true,
          type: "product",
          price: 0,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Strucsoft MWF Pro Metal by GRAITEC",
          description: "Automated light gauge steel framing plugin for Revit. Generates framing layouts, connections, and shop drawings directly within the Revit environment. Includes automated wall, floor, and roof framing with customizable rules, stud spacing, bridging, and bracing. Produces CNC-ready output for roll-forming machines and panel assembly.",
          shortDescription: "Automated steel framing for Revit",
          condition: true,
          type: "product",
          price: 3900,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Advance Steel",
          description: "60+ productivity features extending Advance Steel capabilities for steel detailing and fabrication. • Complex beams, stairs, railings, and handrail tools • Automated connection design and placement • Enhanced numbering and BOM management • CNC export optimization for DSTV/NC1 files • Drawing style automation and batch processing • Clash detection and model validation tools.",
          shortDescription: "Steel detailing productivity suite",
          condition: true,
          type: "product",
          price: 1500,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Inventor Innovate",
          description: "Comprehensive design-to-manufacturing transformation package. Includes discovery of current standards, Inventor Essentials/Intermediate/Productivity Training, configuration assistance, and pilot project support. Jump-starts your Autodesk Inventor implementation with expert-led training and workflow optimization covering parametric modeling, iLogic automation, and frame/routing design.",
          shortDescription: "Full Inventor implementation package",
          condition: _hasUsage(['inventor']) && !_hasUsage(['factory design']),
          type: "service",
          price: 23500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "AutoCAD Electrical Innovate",
          description: "End-to-end AutoCAD Electrical implementation for factory automation design. Includes AutoCAD Basics for Electrical Training, Essentials/Intermediate/Productivity Training, configuration assistance, and template development. Covers schematic design, panel layout, PLC I/O, wire numbering, and report generation for complete electrical control system documentation.",
          shortDescription: "Complete electrical design implementation",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "service",
          price: 37000,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC Advance Workshop",
          description: "Manufacturing Execution System (MES) for steel, rebar, and precast fabrication. • 25-40% reduction in material waste • 30% improvement in production throughput • Real-time production tracking via TouchBox terminals • Import from Revit/Advance Steel/Tekla, generate optimized cutting lists and CNC files • Subcontracting management, stock traceability, delivery route optimization with Google Maps, and ERP integration.",
          shortDescription: "Fabrication MES platform",
          condition: true,
          type: "product",
          price: 5500,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "GRAITEC CMS",
          description: "CAD-to-Machine conversion software connecting design directly to CNC equipment. Available for AutoCAD, Inventor, and SolidWorks. Converts 2D/3D CAD geometry to DSTV (NC1) machine-readable files for automated steel fabrication. Eliminates manual re-entry of part geometry, reduces programming errors, and accelerates time from design to production.",
          shortDescription: "CAD-to-CNC file conversion",
          condition: _hasUsage(['inventor', 'autocad']),
          type: "product",
          price: 2400,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Autodesk Fusion 360",
          description: "Integrated CAD/CAM/CAE platform for product design and manufacturing. Combines parametric and freeform modeling, simulation, generative design, and 2.5-axis to 5-axis CNC programming in a single cloud-connected tool. Enables design-to-manufacturing continuity without file translation.",
          shortDescription: "Integrated CAD/CAM/CAE platform",
          condition: !_hasUsage(['fusion']),
          type: "autodesk",
          price: 680,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "PDMC Collection",
          description: "Product Design & Manufacturing Collection — complete software suite for product development. Includes Inventor Professional, AutoCAD, Fusion 360, Vault Basic, Nastran, HSM CAM, and Factory Design Utilities for layout optimization. • 20% cost savings vs. individual subscriptions • Single license for complete design-through-manufacturing workflow.",
          shortDescription: "Complete manufacturing software suite",
          condition: !_hasUsage(['inventor']) || !_hasUsage(['fusion']),
          type: "autodesk",
          price: 3375,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk PowerMill",
          description: "Advanced 5-axis CNC programming software for high-speed and multi-axis machining of complex parts. Industry-leading toolpath strategies for aerospace, automotive, and mold & die manufacturing. Reduces machining cycle time by up to 30% with optimized toolpaths and collision avoidance.",
          shortDescription: "Advanced 5-axis CNC programming",
          condition: !_hasUsage(['powermill']),
          type: "autodesk",
          price: 7760,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Autodesk FlexSim",
          description: "Discrete event simulation software for factory layout and process optimization. Build 3D digital twins of production lines, warehouses, and logistics systems to test what-if scenarios before physical implementation. Identify bottlenecks, optimize material flow, validate throughput targets, and reduce capital expenditure risk with data-driven simulation.",
          shortDescription: "Factory simulation & digital twin",
          condition: true,
          type: "autodesk",
          price: 0,
          scoreRange: [1, 5] as [number, number]
        }
      ], "Design Automation")
    }
  ];

  // Return appropriate recommendations based on industry mode
  return industryMode === 'MFG' ? mfgRecommendations : aecRecommendations;
};

export interface CatalogItem {
  text: string;
  description: string;
  shortDescription: string;
  type: string;
  price: number;
  sourceCategory: string;
}

export const getFullCatalog = (data: AnalysisResult, industryMode: IndustryMode = 'AEC'): CatalogItem[] => {
  const usageMap = data.usage.totalDaysByProduct;
  const _hasUsage = (kw: string[]) => hasUsage(usageMap, kw);
  const _getUsageLevel = (kw: string[]) => getUsageLevel(usageMap, kw);
  const _getLowUsage = () => getLowUsageOnComplexProductsCount(data);

  const buildItems = (recs: { text: string; description: string; shortDescription: string; condition: boolean; type: string; price: number; scoreRange: [number, number]; priceTiers?: Record<string, { label: string; price: number }> }[], category: string): CatalogItem[] => {
    const seen = new Set<string>();
    return recs.filter(r => {
      if (seen.has(r.text)) return false;
      seen.add(r.text);
      return true;
    }).map(r => ({
      text: r.text,
      description: r.description,
      shortDescription: r.shortDescription,
      type: r.type,
      price: r.price,
      sourceCategory: category,
    }));
  };

  const aecAll: CatalogItem[] = [
    ...buildItems([
      { text: "Forma Data Management Essentials Training", description: "Foundational training for Common Data Environment.", shortDescription: "Cloud document management training", condition: true, type: "training", price: 1000, scoreRange: [1,5] },
      { text: "GRAITEC PowerPack for Revit", description: "100+ productivity features for Revit.", shortDescription: "Revit productivity suite", condition: true, type: "product", price: 1500, scoreRange: [1,5] },
      { text: "IDEATE Software Bundle by GRAITEC", description: "Revit productivity tools: BIMLink, Explorer, Sticky, StyleManager.", shortDescription: "Revit data management tools", condition: true, type: "product", price: 1495, scoreRange: [1,5] },
      { text: "Forma Data Management", description: "Cloud-based document management.", shortDescription: "Cloud document management platform", condition: true, type: "autodesk", price: 540, scoreRange: [1,5] },
      { text: "Forma Design Collaboration", description: "Cloud worksharing and design coordination.", shortDescription: "Cloud design coordination", condition: true, type: "autodesk", price: 925, scoreRange: [1,5] },
      { text: "Forma Build", description: "Field management and quality workflows.", shortDescription: "Construction field management", condition: true, type: "autodesk", price: 1680, scoreRange: [1,5] },
      { text: "Autodesk Navisworks Manage", description: "Clash detection and model coordination.", shortDescription: "Model coordination & clash detection", condition: true, type: "autodesk", price: 2835, scoreRange: [1,5] },
      { text: "AEC Collection", description: "Architecture, Engineering & Construction Collection.", shortDescription: "Complete AEC software suite", condition: true, type: "autodesk", price: 3675, scoreRange: [1,5] },
      { text: "Forma Takeoff", description: "2D/3D quantification for cost estimation.", shortDescription: "Quantity takeoff & estimation", condition: true, type: "autodesk", price: 1250, scoreRange: [1,5] },
      { text: "Autodesk InfraWorks", description: "Infrastructure design and visualization.", shortDescription: "Infrastructure planning & design", condition: true, type: "autodesk", price: 2155, scoreRange: [1,5] },
    ], "Model Management"),
    ...buildItems([
      { text: "Navisworks Manage Essentials Training", description: "Model aggregation and clash detection training.", shortDescription: "Foundation for model coordination", condition: true, type: "training", price: 1000, scoreRange: [1,5] },
      { text: "Forma Design Collaboration Essentials Training", description: "Cloud worksharing and design review training.", shortDescription: "Enable real-time cloud worksharing", condition: true, type: "training", price: 1500, scoreRange: [1,5] },
      { text: "Autodesk Forma Innovate", description: "Full Autodesk Forma platform implementation.", shortDescription: "Complete Autodesk Forma deployment", condition: true, type: "service", price: 25000, scoreRange: [1,5] },
    ], "Collaboration & Coordination"),
    ...buildItems([
      { text: "MCP A.I. Services", description: "Deploy Model Context Protocol (MCP) servers connecting AI assistants to Revit and Autodesk for natural-language model queries, agentic Revit/Advance Design automation, predictive pre-dimensioning, AI-BIM readiness, and RAG knowledge base setup.", shortDescription: "AI + MCP servers connected to Revit", condition: true, type: "service", price: 52000, scoreRange: [1,5] },
      { text: "Revit Essentials Training", description: "Foundational Revit BIM training.", shortDescription: "BIM fundamentals training", condition: true, type: "training", price: 8000, scoreRange: [1,5] },
      { text: "Civil 3D Essentials Training", description: "Infrastructure design fundamentals.", shortDescription: "Civil design fundamentals", condition: true, type: "training", price: 8000, scoreRange: [1,5] },
      { text: "AutoCAD Essentials Training", description: "Core 2D/3D drafting skills.", shortDescription: "CAD fundamentals training", condition: true, type: "training", price: 5000, scoreRange: [1,5] },
      { text: "Revit Template Development", description: "Custom Revit project templates.", shortDescription: "Standardized BIM templates", condition: true, type: "service", price: 12000, scoreRange: [1,5] },
    ], "CAD/BIM Standards"),
    ...buildItems([
      { text: "GRAITEC ASA Premium Support", description: "Enhanced technical assistance with priority support.", shortDescription: "Priority technical support", condition: true, type: "service", price: calculateASATieredPrice(data.subscriptions.totalAssets || 10), scoreRange: [1,5] },
    ], "Support and Training"),
    ...buildItems([
      { text: "VDC/BIM Roadmap Workshop", description: "Strategic assessment for BIM implementation.", shortDescription: "BIM strategy & roadmap", condition: true, type: "service", price: 1000, scoreRange: [1,5] },
    ], "Project Delivery"),
  ];

  const mfgAll: CatalogItem[] = [
    ...buildItems([
      { text: "Vault Professional Up and Ready", description: "Complete Vault implementation service.", shortDescription: "Full PDM deployment", condition: true, type: "service", price: 19500, scoreRange: [1,5] },
      { text: "Vault Professional Empower Up", description: "Vault optimization for mature environments.", shortDescription: "PDM optimization service", condition: true, type: "service", price: 16500, scoreRange: [1,5] },
      { text: "Autodesk Vault Professional", description: "Enterprise PDM for manufacturing.", shortDescription: "Enterprise product data management", condition: true, type: "autodesk", price: 870, scoreRange: [1,5] },
      { text: "GRAITEC PowerPack for Vault", description: "Vault productivity extension.", shortDescription: "Vault workflow automation", condition: true, type: "product", price: 245, scoreRange: [1,5] },
      { text: "GRAITEC PowerPack for Plant 3D", description: "Plant 3D workflow automation.", shortDescription: "Plant 3D workflow automation", condition: true, type: "product", price: 980, scoreRange: [1,5] },
      { text: "Forma Data Management Essentials Training", description: "CDE training for manufacturing teams.", shortDescription: "Cloud document management training", condition: true, type: "training", price: 1000, scoreRange: [1,5] },
      { text: "Forma Data Management", description: "Cloud-based document management.", shortDescription: "Cloud document management platform", condition: true, type: "autodesk", price: 540, scoreRange: [1,5] },
    ], "Data Management"),
    ...buildItems([
      { text: "Autodesk Vault Connector", description: "Free PDM-to-PLM connector.", shortDescription: "Free PDM-to-PLM connector", condition: true, type: "autodesk", price: 0, scoreRange: [1,5] },
      { text: "Vault Professional with Fusion Manage Innovate", description: "PDM to cloud PLM integration.", shortDescription: "PDM to cloud PLM integration", condition: true, type: "service", price: 23500, scoreRange: [1,5] },
      { text: "Vault Professional with Engineering Change Orders Empower Up", description: "ECO workflow implementation.", shortDescription: "Engineering change management", condition: true, type: "service", price: 9250, scoreRange: [1,5] },
      { text: "Autodesk Fusion Manage", description: "Cloud PLM platform.", shortDescription: "Cloud-based product lifecycle management", condition: true, type: "autodesk", price: 495, scoreRange: [1,5] },
    ], "PLM"),
    ...buildItems([
      { text: "Navisworks Manage Essentials Training", description: "Model coordination training.", shortDescription: "Foundation for model coordination", condition: true, type: "training", price: 1000, scoreRange: [1,5] },
      { text: "Forma Design Collaboration Essentials Training", description: "Cloud worksharing training.", shortDescription: "Enable real-time cloud worksharing", condition: true, type: "training", price: 1500, scoreRange: [1,5] },
      { text: "Autodesk Navisworks Manage", description: "Clash detection and coordination.", shortDescription: "Model coordination & clash detection", condition: true, type: "autodesk", price: 2835, scoreRange: [1,5] },
      { text: "Forma Design Collaboration", description: "Cloud design coordination.", shortDescription: "Cloud design coordination", condition: true, type: "autodesk", price: 925, scoreRange: [1,5] },
    ], "Collaboration & Coordination"),
    ...buildItems([
      { text: "Vault Unlimited Remote Support with Upgrades", description: "Unlimited Vault support & upgrades.", shortDescription: "Unlimited Vault support & upgrades", condition: true, type: "service", price: 3995, scoreRange: [1,5] },
      { text: "Inventor Professional Essentials Training", description: "Comprehensive Inventor training.", shortDescription: "Complete Inventor training", condition: true, type: "training", price: 8000, scoreRange: [1,5] },
      { text: "AutoCAD Electrical Essentials Training", description: "Electrical design fundamentals.", shortDescription: "Electrical design fundamentals", condition: true, type: "training", price: 5000, scoreRange: [1,5] },
      { text: "AutoCAD Electrical Up and Ready", description: "Complete electrical design deployment.", shortDescription: "Complete electrical design deployment", condition: true, type: "service", price: 7500, scoreRange: [1,5] },
      { text: "AutoCAD Electrical Empower Up", description: "Electrical workflow optimization.", shortDescription: "Optimize electrical workflows", condition: true, type: "service", price: 12000, scoreRange: [1,5] },
      { text: "AutoCAD Electrical Innovate", description: "End-to-end electrical implementation.", shortDescription: "Complete electrical design implementation", condition: true, type: "service", price: 37000, scoreRange: [1,5] },
      { text: "Vault Professional with Data Standard Empower Up", description: "Vault Data Standard customization.", shortDescription: "Vault Data Standard customization", condition: true, type: "service", price: 12250, scoreRange: [1,5] },
      { text: "Vault Professional with Custom Objects Empower Up", description: "Custom Vault object management.", shortDescription: "Custom Vault object management", condition: true, type: "service", price: 13000, scoreRange: [1,5] },
      { text: "Vault Professional with Data Standard and Data Loading Services Empower Up", description: "Data Standard + data migration.", shortDescription: "Data Standard + data migration", condition: true, type: "service", price: 23000, scoreRange: [1,5] },
      { text: "Vault Multi Step Upgrade", description: "Multi-version Vault upgrade.", shortDescription: "Multi-version Vault upgrade", condition: true, type: "service", price: 6250, scoreRange: [1,5] },
      { text: "Vault Professional with Autodesk Forma Innovate", description: "Vault to Forma integration.", shortDescription: "Vault to Forma integration", condition: true, type: "service", price: 9500, scoreRange: [1,5] },
      { text: "Vault Health Check", description: "Comprehensive Vault environment audit.", shortDescription: "Vault environment audit", condition: true, type: "service", price: 3750, scoreRange: [1,5] },
      { text: "Vault One Step Upgrade", description: "Managed Vault upgrade.", shortDescription: "Managed Vault upgrade", condition: true, type: "service", price: 2250, scoreRange: [1,5] },
      { text: "Plant 3D User Essentials Training", description: "Plant design fundamentals.", shortDescription: "Plant design fundamentals", condition: true, type: "training", price: 9000, scoreRange: [1,5] },
      { text: "Plant 3D with Forma Design Collaboration Up and Ready", description: "Cloud plant design deployment.", shortDescription: "Cloud plant design deployment", condition: true, type: "service", price: 11000, scoreRange: [1,5] },
      { text: "Plant Roadmap Workshop", description: "Plant engineering strategy.", shortDescription: "Plant engineering strategy", condition: true, type: "service", price: 1000, scoreRange: [1,5] },
      { text: "GRAITEC ASA Premium Support", description: "Enhanced technical assistance with priority support.", shortDescription: "Priority technical support", condition: true, type: "service", price: calculateASATieredPrice(data.subscriptions.totalAssets || 10), scoreRange: [1,5] },
    ], "Support and Training"),
    ...buildItems([
      { text: "Ruler (CPQ Hub)", description: "Front-end logic engine converting complex specs into sales language with rule-based quoting.", shortDescription: "Rule-based quoting and instant 3D engineering outputs", condition: true, type: "product", price: 0, scoreRange: [1,5] },
      { text: "Strucsoft MWF Pro Metal by GRAITEC", description: "Automated steel framing for Revit.", shortDescription: "Automated steel framing for Revit", condition: true, type: "product", price: 3900, scoreRange: [1,5] },
      { text: "GRAITEC PowerPack for Advance Steel", description: "60+ productivity features for steel detailing.", shortDescription: "Steel detailing productivity suite", condition: true, type: "product", price: 1500, scoreRange: [1,5] },
      { text: "Inventor Innovate", description: "Full Inventor implementation package.", shortDescription: "Full Inventor implementation package", condition: true, type: "service", price: 23500, scoreRange: [1,5] },
      { text: "GRAITEC Advance Workshop", description: "Fabrication MES platform.", shortDescription: "Fabrication MES platform", condition: true, type: "product", price: 5500, scoreRange: [1,5] },
      { text: "GRAITEC CMS", description: "CAD-to-CNC file conversion.", shortDescription: "CAD-to-CNC file conversion", condition: true, type: "product", price: 2400, scoreRange: [1,5] },
      { text: "Autodesk Fusion 360", description: "Integrated CAD/CAM/CAE platform.", shortDescription: "Integrated CAD/CAM/CAE platform", condition: true, type: "autodesk", price: 680, scoreRange: [1,5] },
      { text: "PDMC Collection", description: "Product Design & Manufacturing Collection.", shortDescription: "Complete manufacturing software suite", condition: true, type: "autodesk", price: 3375, scoreRange: [1,5] },
      { text: "Autodesk PowerMill", description: "Advanced 5-axis CNC programming.", shortDescription: "Advanced 5-axis CNC programming", condition: true, type: "autodesk", price: 7760, scoreRange: [1,5] },
      { text: "Autodesk FlexSim", description: "Factory simulation & digital twin.", shortDescription: "Factory simulation & digital twin", condition: true, type: "autodesk", price: 0, scoreRange: [1,5] },
    ], "Design Automation"),
  ];

  return industryMode === 'MFG' ? mfgAll : aecAll;
};

export interface SuccessOutcome {
  title: string;
  description: string;
  targetMetrics: {
    metric: string;
    current: string;
    target: string;
    benchmark: string;
  }[];
  roiBenchmarks: {
    label: string;
    value: string;
    industry: string;
  }[];
  timeframe: string;
  priority: "high" | "medium";
  category: string;
}

export const generateSuccessOutcomes = (
  data: AnalysisResult,
  userScores: Record<string, number>,
  selectedServices: Set<string>,
  flexSavings: number,
  industryMode: IndustryMode = 'AEC'
): SuccessOutcome[] => {
  const usageMap = data.usage.totalDaysByProduct;
  const _hasUsage = (kw: string[]) => hasUsage(usageMap, kw);
  const _getDays = (kw: string[]) => getDays(usageMap, kw);

  const sections = [...getCategoriesForMode(industryMode)];

  const getEffectiveScore = (section: string) => {
    const { score: dataScore } = calculateSectionScore(section, data);
    const userScore = userScores[section] ?? 1;
    return (dataScore + (userScore * 2)) / 3;
  };

  const sectionScores = sections.map(s => ({
    section: s,
    score: getEffectiveScore(s),
    dataScore: calculateSectionScore(s, data).score,
    userScore: userScores[s] ?? 1
  }));

  const lowestScoreSections = [...sectionScores].sort((a, b) => a.score - b.score).slice(0, 2);

  const outcomes: SuccessOutcome[] = [];

  const totalUsers = data.users.totalUsers;
  const totalAssets = data.subscriptions.totalAssets;
  const flexCandidates = data.usage.flexCandidates.length;
  const utilizationRate = totalUsers > 0 ? Math.round((totalAssets / totalUsers) * 100) : 0;

  lowestScoreSections.forEach((sectionData, index) => {
    const { section, score } = sectionData;
    
    switch (section) {
      case "Model Management":
        outcomes.push({
          title: "Data Governance & Model Security",
          description: "Establish a secure, centralized data management system to protect intellectual property, reduce version conflicts, and enable efficient project data access across teams.",
          targetMetrics: [
            {
              metric: "Model Access Speed",
              current: score < 3 ? "29 min (VPN)" : "5-10 min",
              target: "<1 minute",
              benchmark: "Cloud CDE delivers 97% faster model access (29 min VPN → <1 min cloud)"
            },
            {
              metric: "File Search Time",
              current: score < 3 ? "54% of day wasted" : "20% searching",
              target: "<5% of workday",
              benchmark: "Vault Professional eliminates 54% of time typically wasted on file searches"
            },
            {
              metric: "Manufacturing Error Rate",
              current: score < 3 ? "Industry avg 8-10%" : "4-6%",
              target: "<1%",
              benchmark: "PDM systems achieve 90% reduction in errors from outdated drawings"
            }
          ],
          roiBenchmarks: [
            {
              label: "Engineering Hours Saved",
              value: "1,700 hrs/month",
              industry: "Automated BOM transfers save 1,700 engineering hours monthly per implementation"
            },
            {
              label: "Operational Cost Reduction",
              value: "33-47%",
              industry: "Centralized document management reduces operational costs by 33-47%"
            },
            {
              label: "Payback Period",
              value: "2-6 months",
              industry: "PDM implementations typically pay back within 2-6 months"
            }
          ],
          timeframe: "90 days",
          priority: index === 0 ? "high" : "medium",
          category: section
        });
        break;

      case "Collaboration & Coordination":
        const navisworksDays = _getDays(['navisworks']);
        outcomes.push({
          title: "Cross-Discipline Coordination Excellence",
          description: "Implement real-time coordination workflows to detect clashes early, reduce field conflicts, and accelerate project timelines through connected multidisciplinary collaboration.",
          targetMetrics: [
            {
              metric: "VDC Return on Investment",
              current: navisworksDays > 0 ? `${navisworksDays} days active` : "Not implemented",
              target: "10x ROI minimum",
              benchmark: "Documented: $200K VDC investment → $2.76M savings (10x ROI on single project)"
            },
            {
              metric: "Rework Rate",
              current: score < 3 ? "8-10% (industry avg)" : "4-6%",
              target: "<1%",
              benchmark: "Coordination reduces rework from industry 8-10% to under 1% (23% cost savings)"
            },
            {
              metric: "Change Order Reduction",
              current: score < 3 ? "Industry average" : "Partial improvement",
              target: "38% fewer",
              benchmark: "Early clash detection achieves 38% fewer change orders through virtual resolution"
            }
          ],
          roiBenchmarks: [
            {
              label: "Project Savings",
              value: "$420K-$7M",
              industry: "Documented savings range from $420K to $7M on individual coordination projects"
            },
            {
              label: "Construction Time",
              value: "20% reduction",
              industry: "Simulated schedules in Navisworks reduce construction time by 20%"
            },
            {
              label: "Model Sync Speed",
              value: "83% faster",
              industry: "Forma Design Collaboration delivers 83% faster model syncing (Designer Group case study)"
            }
          ],
          timeframe: "60 days",
          priority: index === 0 ? "high" : "medium",
          category: section
        });
        break;

      case "CAD/BIM Standards":
        const bimDays = _getDays(['revit', 'civil 3d']);
        const cadDays = _getDays(['autocad']);
        outcomes.push({
          title: "Standards-Driven Production Efficiency",
          description: "Develop and enforce comprehensive CAD/BIM standards to ensure consistent deliverables, automate repetitive tasks, and maximize the value of your software investment.",
          targetMetrics: [
            {
              metric: "Productivity Gains",
              current: score < 3 ? "Inconsistent" : "Partial standards",
              target: "20-50% improvement",
              benchmark: "McKinsey: Standardization delivers 20-50% productivity gains across design teams"
            },
            {
              metric: "Daily Time Savings",
              current: bimDays > cadDays ? "BIM-capable" : "Manual processes",
              target: "1 hour/person/day",
              benchmark: "Proper templates save 1 hour per person per day ($1.38M/yr for 25-person firm)"
            },
            {
              metric: "Design Review Time",
              current: score < 3 ? "2 weeks average" : "Several days",
              target: "2 hours",
              benchmark: "93% reduction in design review time (2 weeks → 2 hours with standards)"
            }
          ],
          roiBenchmarks: [
            {
              label: "BIM Implementation ROI",
              value: "634% average",
              industry: "ASCE study: BIM implementations average 634% ROI across projects"
            },
            {
              label: "Project Cost Reduction",
              value: "Up to 20%",
              industry: "Standardized BIM environments reduce project costs by up to 20%"
            },
            {
              label: "User Productivity Impact",
              value: "82% positive",
              industry: "82% of BIM users report very positive productivity impact from standards"
            }
          ],
          timeframe: "120 days",
          priority: index === 0 ? "high" : "medium",
          category: section
        });
        break;

      case "Support and Training":
        const lowUsageUsers = getLowUsageOnComplexProductsCount(data);
        outcomes.push({
          title: "Workforce Enablement & Adoption",
          description: "Close skill gaps and maximize software utilization through targeted training, structured support, and continuous learning programs aligned to actual usage patterns.",
          targetMetrics: [
            {
              metric: "Training ROI",
              current: lowUsageUsers > 10 ? `${lowUsageUsers} users underutilizing` : `${lowUsageUsers} minor gaps`,
              target: "634% average ROI",
              benchmark: "ASCE study: BIM training implementations average 634% return on investment"
            },
            {
              metric: "Productivity Increase",
              current: `${utilizationRate}% utilization`,
              target: "75-240% improvement",
              benchmark: "Trained teams show 75-240% productivity increase on modeled tasks"
            },
            {
              metric: "Non-Productive Time",
              current: score < 3 ? "35% of workday" : "15-20%",
              target: "<10%",
              benchmark: "Structured training reduces non-productive time by 35%"
            }
          ],
          roiBenchmarks: [
            {
              label: "New Hire Productivity",
              value: "40-50% faster",
              industry: "Structured onboarding achieves 50% faster time-to-productivity for new hires"
            },
            {
              label: "License Cost Savings",
              value: `$${flexSavings.toLocaleString()}/yr`,
              industry: "Right-sized licensing with training saves 15-30% of subscription spend"
            },
            {
              label: "Staff Retention",
              value: "20% improvement",
              industry: "Training investment correlates with 20% higher technical staff retention"
            }
          ],
          timeframe: "90 days",
          priority: index === 0 ? "high" : "medium",
          category: section
        });
        break;

      case "Design Automation":
        outcomes.push({
          title: "Design-to-Manufacturing Digital Thread",
          description: "Establish a seamless digital thread from product design through CNC production, connecting CAD/CAM tools, factory layout optimization, and manufacturing execution to eliminate manual handoffs and reduce time-to-production.",
          targetMetrics: [
            {
              metric: "Design-to-Production Time",
              current: score < 3 ? "Manual handoff" : "Partial automation",
              target: "50% reduction",
              benchmark: "Integrated CAD/CAM workflows reduce design-to-production time by 40-60%"
            },
            {
              metric: "CNC Programming Efficiency",
              current: score < 3 ? "Manual/disconnected" : "Semi-automated",
              target: "30% faster",
              benchmark: "Direct CAD-to-CNC output via GRAITEC CMS eliminates manual geometry re-entry"
            },
            {
              metric: "Manufacturing Errors",
              current: score < 3 ? "Frequent rework" : "Occasional issues",
              target: "75% reduction",
              benchmark: "Digital thread continuity reduces manufacturing errors by 60-80%"
            }
          ],
          roiBenchmarks: [
            {
              label: "Material Waste Reduction",
              value: "25-40%",
              industry: "MES systems with optimized cutting reduce material waste by 25-40%"
            },
            {
              label: "Production Throughput",
              value: "30% improvement",
              industry: "Advance Workshop customers report 30% improvement in production throughput"
            },
            {
              label: "Asset Efficiency",
              value: "10-20% increase",
              industry: "Deloitte: Smart factory implementations improve asset efficiency by 10-20%"
            }
          ],
          timeframe: "120 days",
          priority: index === 0 ? "high" : "medium",
          category: section
        });
        break;

      case "Project Delivery":
        outcomes.push({
          title: "Connected Project Lifecycle",
          description: "Bridge the gap between design and construction with integrated digital delivery tools that connect office workflows to field operations, ensuring data continuity from concept to handover.",
          targetMetrics: [
            {
              metric: "Field Productivity",
              current: score < 3 ? "Manual processes" : "Partial digital",
              target: "3x improvement",
              benchmark: "CPPI case study: Forma Build delivers 3x productivity increase for field teams"
            },
            {
              metric: "Drawing Distribution",
              current: score < 3 ? "Days (manual)" : "Hours",
              target: "75% faster",
              benchmark: "Forma Build users report 75% faster drawing distribution to field"
            },
            {
              metric: "Field Team Efficiency",
              current: score < 3 ? "Paper-based" : "Partial digital",
              target: "22% increase",
              benchmark: "Connected field operations deliver 22% field productivity increase"
            }
          ],
          roiBenchmarks: [
            {
              label: "Material Waste Reduction",
              value: "25-40%",
              industry: "Fabrication MES systems reduce material waste by 25-40%"
            },
            {
              label: "Production Throughput",
              value: "30% improvement",
              industry: "Advance Workshop customers report 30% improvement in production throughput"
            },
            {
              label: "Construction Schedule",
              value: "20% faster",
              industry: "Integrated delivery with 4D simulation reduces construction time by 20%"
            }
          ],
          timeframe: "120 days",
          priority: index === 0 ? "high" : "medium",
          category: section
        });
        break;
    }
  });

  // MCP A.I. Services: inject dedicated AI/MCP outcome when selected
  if (selectedServices.has("MCP A.I. Services")) {
    outcomes.push({
      title: "AI Workflow Automation with MCP",
      description: "Deploy a governed Model Context Protocol layer connecting AI assistants directly to Revit and your Autodesk environment — turning natural-language prompts into live model actions, automated cross-application workflows, and instant structural feasibility feedback.",
      targetMetrics: [
        {
          metric: "Model RFI Response Time",
          current: "Hours of manual model lookup",
          target: "< 5 min via AI prompt",
          benchmark: "MCP-powered query delivers live Revit data without opening the application or requiring a Revit license"
        },
        {
          metric: "Revit–Advance Design Handoff Steps",
          current: "10–15 manual steps",
          target: "1 AI-triggered workflow",
          benchmark: "Agentic MCP exchange eliminates manual import/export between BIM authoring and structural analysis tools"
        },
        {
          metric: "Structural Pre-dimensioning Speed",
          current: "1–2 days traditional sizing",
          target: "< 30 min AI-assisted",
          benchmark: "Predictive AI in Revit generates preliminary framing and reinforcement ratios from a single prompt"
        }
      ],
      roiBenchmarks: [
        {
          label: "Non-expert Model Access",
          value: "Zero Revit seats needed",
          industry: "Managers and stakeholders query live Revit data via AI — no license or Revit training required"
        },
        {
          label: "Cross-app Automation",
          value: "60–80% steps eliminated",
          industry: "Agentic Revit↔Advance Design MCP workflows remove repetitive manual import/export"
        },
        {
          label: "Concept Feasibility Speed",
          value: "Days → < 30 min",
          industry: "AI pre-dimensioning in Revit accelerates early structural decisions from days to minutes"
        }
      ],
      timeframe: "8–12 weeks",
      priority: "high",
      category: "CAD/BIM Standards"
    });
  }

  // When MCP A.I. Services is selected its outcome is pushed after the forEach loop,
  // so allow one extra slot to guarantee it is always returned.
  const sliceLimit = selectedServices.has("MCP A.I. Services") ? 3 : 2;
  return outcomes.slice(0, sliceLimit);
};
