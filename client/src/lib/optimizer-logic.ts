import type { AnalysisResult } from "@/lib/excel-parser";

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
  "GRAITEC BIM Designers for Revit": { keywords: ["revit"], abbrev: "RVT" },
  "GRAITEC Opentree by GRAITEC": { keywords: ["revit"], abbrev: "RVT" },
  "GRAITEC Fabrication Suite": { keywords: ["advance steel", "revit"], abbrev: "AS/RVT" },
  "GRAITEC FileSync": { keywords: ["docs", "bim 360", "construction cloud", "revit", "civil"], abbrev: "ACC" },
  "GRAITEC Advance Workshop": { keywords: ["advance steel", "revit"], abbrev: "AS/RVT" },
  
  // Autodesk Products
  "Autodesk Vault Professional": { keywords: ["inventor", "autocad"], abbrev: "INV/ACAD" },
  "Autodesk Docs": { keywords: ["revit", "civil", "autocad"], abbrev: "RVT/C3D" },
  "Autodesk Navisworks Manage": { keywords: ["revit", "civil", "navisworks"], abbrev: "RVT/C3D" },
  "Autodesk BIM Collaborate Pro": { keywords: ["revit", "civil 3d"], abbrev: "RVT/C3D" },
  "Autodesk ACC Build": { keywords: ["construction cloud", "bim 360", "docs"], abbrev: "ACC" },
  "Autodesk Build": { keywords: ["construction cloud", "bim 360", "revit"], abbrev: "ACC" },
  "Autodesk Revit": { keywords: ["autocad", "civil"], abbrev: "ACAD/C3D" },
  "Autodesk AutoCAD": { keywords: ["autocad lt", "dwg"], abbrev: "ACAD-LT" },
  "Autodesk Inventor Professional": { keywords: ["autocad", "fusion"], abbrev: "ACAD" },
  "Autodesk Civil 3D": { keywords: ["autocad", "infraworks"], abbrev: "ACAD" },
  "Autodesk InfraWorks": { keywords: ["civil 3d", "civil3d", "autocad"], abbrev: "C3D" },
  "Autodesk Takeoff": { keywords: ["docs", "bim 360", "revit"], abbrev: "ACC" },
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
          rationale = `**Enterprise-grade Model Management Bundle** detected with **${days} days** of usage. This comprehensive solution includes Autodesk Docs, Model Coordination, Design Collaboration, Navisworks Manage, Assemble, Tandem, ReCap Pro, and Insight - providing unlimited access for the entire team. Your organization has achieved **optimal model management maturity** with automated clash detection, quantity takeoff, and digital twin capabilities.`;
      }
      else if (_hasUsage(['vault professional', 'construction cloud', 'bim 360'])) {
          score = 5;
          const days = _getDays(['vault professional', 'construction cloud', 'bim 360']);
          rationale = `**Advanced CDE adoption** detected with **${days} days** of usage across the team. This indicates a **high level of maturity** in handling secure, centralized model management, ensuring data integrity and facilitating sophisticated cloud-based workflows. The organization is effectively leveraging premium data environments to mitigate risk and streamline project delivery.`;
      }
      else if (_hasUsage(['vault', 'docs', 'autodesk docs'])) {
          score = 3;
          const days = _getDays(['vault', 'docs', 'autodesk docs']);
          rationale = `**Basic data management tools** are in use (**${days} days**), providing a fundamental layer of security. However, there are **significant opportunities** to deepen cloud integration and automation. Consider upgrading to the Autodesk Model Management Bundle for unlimited access to comprehensive CDE capabilities, automatic clash detection, and digital twin functionality.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Workflows appear **primarily file-based** despite **${days} days** of complex design tool usage. This reliance on local or network-based file storage introduces **high risks** regarding data loss, version conflicts, and overwrites. The Autodesk Model Management Bundle would provide a structured Common Data Environment (CDE) with unlimited team access, automatic clash detection, and real-time collaboration.`;
      }
      else {
          score = 1;
          rationale = "**No centralized data management** system was detected in the usage patterns. This presents a **critical risk** to data integrity and project continuity. The Autodesk Model Management Bundle offers a comprehensive solution with Autodesk Docs, Model Coordination, Navisworks Manage, and digital twin capabilities for enterprise-wide model management.";
      }
      break;

    case "Collaboration & Coordination":
      if (_hasUsage(['model management bundle', 'model management'])) {
          score = 5;
          const days = _getDays(['model management bundle', 'model management']);
          rationale = `**Enterprise-grade collaboration** with the Model Management Bundle (**${days} days** usage). This comprehensive solution includes Model Coordination for automatic clash detection, Design Collaboration for multi-discipline worksharing, and Navisworks Manage for advanced 5D analysis. Your team has **unlimited access** to real-time cloud coordination across all stakeholders.`;
      }
      else if (_hasUsage(['collaborate pro', 'bim 360 design'])) {
          score = 5;
          const days = _getDays(['collaborate pro', 'bim 360 design']);
          rationale = `**Real-time cloud worksharing** is actively used (**${days} days**), demonstrating a **mature collaborative environment**. The team is effectively breaking down silos between disciplines, enabling simultaneous co-authoring and reducing coordination latency. This high level of alignment minimizes rework and accelerates project timelines.`;
      }
      else if (_hasUsage(['collaborate', 'bim 360 coordinate'])) {
          score = 4;
          const days = _getDays(['collaborate', 'bim 360 coordinate']);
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

    case "Project Delivery":
      if (_hasUsage(['build', 'plangrid', 'takeoff'])) {
          score = 5;
          const days = _getDays(['build', 'plangrid', 'takeoff']);
          rationale = `**Integrated construction lifecycle** is active (**${days} days**), connecting design data directly to the field. This **seamless handover process** minimizes data loss and ensures that the field team is building from the most current information, closing the loop between office and jobsite.`;
      }
      else if (_hasUsage(['docs'])) {
          score = 2;
          const days = _getDays(['docs']);
          rationale = `**Basic cloud document storage** is in use (**${days} days**), allowing for file sharing. However, **limited connectivity to field-specific tools** means that construction administration likely relies on disjointed emails and downloaded PDFs, increasing the risk of building from outdated plans.`;
      }
      else {
          score = 1;
          rationale = "**Traditional delivery methods** appear to be the norm, with **no integrated digital delivery tools** detected. This high-friction workflow increases the risk of information loss during handover and makes tracking project status difficult.";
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
}

export const getOptimizerRecommendations = (data: AnalysisResult, userScores?: Record<string, number>) => {
  const usageMap = data.usage.totalDaysByProduct;
  const _hasUsage = (kw: string[]) => hasUsage(usageMap, kw);
  const _getUsageLevel = (kw: string[]) => getUsageLevel(usageMap, kw);
  const _getLowUsage = () => getLowUsageOnComplexProductsCount(data);

  const getEffectiveScore = (section: string) => {
    const { score: dataScore } = calculateSectionScore(section, data);
    const userScore = userScores?.[section] ?? 1;
    return (dataScore + (userScore * 2)) / 3;
  };

  const filterByScore = (recs: Recommendation[], section: string) => {
    const effectiveScore = getEffectiveScore(section);
    return recs
      .filter(r => r.condition && effectiveScore >= r.scoreRange[0] && effectiveScore <= r.scoreRange[1])
      .map(({ scoreRange, ...rest }) => rest)
      .slice(0, 5);
  };

  return [
    {
      title: "Model Management",
      recommendations: filterByScore([
        {
          text: "Autodesk Docs Quick Start",
          description: "Foundational implementation service to establish your Common Data Environment (CDE). Our certified consultants work with your team to design an optimal folder structure aligned with your project phases and disciplines, configure granular permission levels for internal and external stakeholders, and set up automated notifications for document updates. The engagement includes hands-on training sessions covering file uploads, version history, markup tools, and mobile access. We ensure your team transitions smoothly from traditional file servers to secure cloud storage with clear governance policies and documented workflows.",
          shortDescription: "Establish secure cloud document management",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud']) || _hasUsage(['revit', 'civil']),
          type: "service",
          price: 3500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Vault Professional Up & Ready",
          description: "Expert-led implementation service designed to deploy Vault Professional quickly and correctly. Our engineers configure your server environment for optimal performance, design custom lifecycle states matching your ECO/ECN processes, set up revision schemes aligned to industry standards (ASME Y14.35M), and establish category-based property definitions. The engagement includes integration with Inventor/AutoCAD, automated file naming conventions, BOM management setup, and comprehensive user training. We document all configurations and provide admin training to ensure your team can maintain the system independently.",
          shortDescription: "Complete Vault deployment and configuration",
          condition: _hasUsage(['inventor', 'autocad']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC FileSync",
          description: "Enterprise file synchronization between Autodesk Construction Cloud, BIM 360, Procore, SharePoint, OneDrive, and local servers. Our solution provides automated backups with configurable retention policies, real-time bidirectional updates triggered by file changes, and scheduled syncing for bandwidth optimization during off-hours. Advanced conflict resolution handles simultaneous edits gracefully, while detailed audit logs track all file movements for compliance. The platform includes a web dashboard for monitoring sync status, email alerts for failures, and REST API for custom integrations. Eliminate version conflicts and ensure teams always work on current data regardless of which platform they prefer.",
          shortDescription: "Multi-platform file synchronization",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud', 'revit', 'civil']),
          type: "product",
          price: 1800,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Vault Optimization Workshop",
          description: "A consultative deep-dive into your existing Vault implementation to identify workflow bottlenecks and unlock productivity gains. Our experts analyze your lifecycle states for redundant transitions, review category properties for inconsistencies, audit search configurations for performance issues, and examine file-naming conventions for standardization opportunities. We deliver a prioritized action plan with quick wins and long-term improvements, including specific recommendations for lifecycle simplification, property cleanup scripts, and search optimization. Follow-up implementation support ensures recommendations translate into measurable time savings for your engineering team.",
          shortDescription: "Optimize existing Vault workflows",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 4500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Vault",
          description: "20+ productivity tools that transform Vault administration and user experience. File/folder property sync ensures metadata consistency across entire project hierarchies with one click. Automated job processing converts IDW/DWG files to PDF/DWF on check-in, with configurable output paths and watermarking. Batch property editing updates thousands of files in seconds rather than hours. Status change controls enforce approval workflows and prevent unauthorized state transitions. Configuration reports export complete Vault settings for documentation and disaster recovery. Advanced BOM comparison highlights changes between revisions for ECO reviews. Automates the repetitive admin tasks that consume hours each week while improving data governance across engineering teams.",
          shortDescription: "Advanced Vault automation tools",
          condition: _hasUsage(['vault']),
          type: "product",
          price: 2400,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "ACC Advanced Administration",
          description: "Training for BIM managers on advanced ACC features that unlock enterprise-level control. Learn to create custom attributes for project-specific metadata, build automated workflows using ACC Bridge that trigger actions based on document events, leverage API integrations to connect ACC with your ERP, CRM, or BI systems, and configure enterprise permission templates for rapid project setup. The course covers member management strategies for large organizations, cross-project reporting using Data Connector, and governance best practices for multi-region deployments. Participants receive hands-on exercises with their own data and a reference guide for ongoing administration.",
          shortDescription: "Master advanced cloud administration",
          condition: _hasUsage(['construction cloud', 'bim 360']),
          type: "training",
          price: 2000,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Autodesk Vault Professional",
          description: "Enterprise-grade data management for CAD/engineering files. Revision control, lifecycle management, Bill of Materials (BOM), and secure access across distributed teams.",
          shortDescription: "Enterprise PDM for engineering data",
          condition: !_hasUsage(['vault']),
          type: "autodesk",
          price: 595,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Docs",
          description: "Cloud-based document management for AEC projects. Centralized file storage, version control, markup tools, and access from anywhere. Foundation of Autodesk Construction Cloud.",
          shortDescription: "Cloud document management platform",
          condition: !_hasUsage(['docs', 'construction cloud', 'bim 360']),
          type: "autodesk",
          price: 455,
          scoreRange: [1, 3] as [number, number]
        }
      ], "Model Management")
    },
    {
      title: "Collaboration & Coordination",
      recommendations: filterByScore([
        {
          text: "Navisworks Essentials Training",
          description: "Comprehensive instruction on model aggregation, basic clash detection, and viewpoint creation designed for teams beginning their coordination journey. The course covers importing models from Revit, Civil 3D, IFC, and other formats, organizing project files using selection sets and search criteria, running your first clash tests with appropriate tolerances, and creating viewpoints with redlines for team communication. Participants learn to generate clash reports for distribution and establish a sustainable weekly coordination cadence. Includes hands-on exercises with real project data and best practices from experienced coordinators.",
          shortDescription: "Foundation for model coordination",
          condition: _hasUsage(['revit', 'civil']) && !_hasUsage(['navisworks']),
          type: "training",
          price: 1200,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "BIM Coordination Services",
          description: "GRAITEC provides dedicated BIM coordinators for your projects, bringing experienced professionals into your workflow without the overhead of full-time hires. Services include weekly clash detection runs using standardized tolerance matrices, preparation and facilitation of coordination meetings with documented action items, issue tracking through ACC Build or your preferred platform, and trend reporting to identify repeat offenders and systemic issues. Our coordinators integrate with your project team, attending design reviews and milestone meetings to ensure coordination stays aligned with project schedules. Ideal for peak workload periods or projects requiring specialized expertise.",
          shortDescription: "Outsourced coordination expertise",
          condition: _hasUsage(['navisworks']) || _hasUsage(['revit', 'civil']),
          type: "service",
          price: 5000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Navisworks Manage Advanced",
          description: "Advanced training covering 4D simulation, Clash Detective automation, search sets, and integration with issue tracking for coordinators ready to optimize their workflow. Master the art of clash grouping to reduce noise from thousands of clashes to actionable items, create automated clash tests that run on schedule, build smart search sets using object properties for precise selections, and link clashes directly to ACC Issues for seamless tracking. The course includes 4D scheduling with Timeliner, connecting project schedules to model objects for construction sequence visualization. Participants work through real coordination scenarios and leave with templates they can apply immediately.",
          shortDescription: "Advanced clash detection techniques",
          condition: _hasUsage(['navisworks']),
          type: "training",
          price: 1500,
          scoreRange: [2, 3] as [number, number]
        },
        {
          text: "BIM Collaborate Pro Essentials",
          description: "In-depth training on real-time Revit cloud worksharing that transforms how distributed teams collaborate on shared models. Master central model creation and hosting in ACC, configure team member permissions and design review workflows, understand package publishing and consumption for consultant coordination, and establish communication protocols using integrated commenting and markup tools. The course covers conflict resolution strategies when multiple users edit simultaneously, best practices for model organization to minimize synchronization conflicts, and troubleshooting common cloud worksharing issues. Ideal for multi-office firms and projects with external consultants.",
          shortDescription: "Enable real-time cloud worksharing",
          condition: _hasUsage(['revit', 'civil 3d']),
          type: "training",
          price: 1500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Coordination Workflow Optimization",
          description: "Consultancy engagement to streamline your existing coordination process and eliminate wasted effort. Our experts review your current clash detection workflows, analyze report metrics to identify bottlenecks, and recommend improvements based on industry benchmarks. Deliverables include optimized clash grouping strategies that reduce review time by 40-60%, automated reporting templates with executive summaries and discipline-specific details, integration configurations connecting Navisworks to ACC Issues or other tracking systems, and documented standard operating procedures for your coordination team. We benchmark your process against industry standards and provide a roadmap for continuous improvement.",
          shortDescription: "Optimize coordination efficiency",
          condition: _hasUsage(['navisworks', 'collaborate']),
          type: "service",
          price: 3500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Bluebeam Essentials Training",
          description: "Training on digital markup, document comparison, and collaborative review workflows that move your team from paper-based processes to efficient digital documentation. Learn to create custom tool sets tailored to your discipline, use layers and statuses for organized markup management, compare drawing versions with overlay and alignment tools to quickly identify changes, and run Studio sessions for real-time collaborative reviews with distributed teams. The course covers PDF creation best practices from CAD sources, batch processing for large drawing sets, and integration with document management systems. Participants receive a custom tool chest aligned to their typical review workflows.",
          shortDescription: "Digital markup & collaboration fundamentals",
          condition: _hasUsage(['revit', 'civil', 'autocad']) && !_hasUsage(['bluebeam']),
          type: "training",
          price: 1200,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "ACC Build Implementation",
          description: "Full implementation of Autodesk Build for field collaboration that connects design coordination directly to construction activities. Our consultants configure project templates including custom RFI forms, submittal workflows, and quality checklists aligned to your standards. The engagement covers mobile deployment for field teams with offline capabilities, issue type configuration with automated routing rules, integration with design review workflows in Docs, and training for both office and field personnel. We establish reporting dashboards tracking RFI cycle times, issue resolution rates, and quality trends. Your team leaves with a fully configured platform and the knowledge to onboard future projects independently.",
          shortDescription: "Extend coordination to the field",
          condition: _hasUsage(['collaborate', 'bim 360']),
          type: "service",
          price: 6000,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Autodesk Navisworks Manage",
          description: "Industry-leading clash detection and model coordination software. Aggregate models from multiple disciplines, run automated clash tests, and create 4D simulations.",
          shortDescription: "Advanced clash detection & 4D simulation",
          condition: !_hasUsage(['navisworks']),
          type: "autodesk",
          price: 3555,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk BIM Collaborate Pro",
          description: "Real-time cloud worksharing for Revit and Civil 3D. Co-author models simultaneously across offices with automatic synchronization and design review tools.",
          shortDescription: "Real-time cloud design collaboration",
          condition: !_hasUsage(['bim collaborate', 'collaborate pro', 'c4r']),
          type: "autodesk",
          price: 1500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Autodesk ACC Build",
          description: "Construction project management platform connecting office to field. RFI tracking, submittals, quality checklists, safety management, and mobile access for field teams.",
          shortDescription: "Connected field operations platform",
          condition: !_hasUsage(['build', 'bim 360 field']),
          type: "autodesk",
          price: 835,
          scoreRange: [2, 5] as [number, number]
        }
      ], "Collaboration & Coordination")
    },
    {
      title: "CAD/BIM Standards",
      recommendations: filterByScore([
        {
          text: "BIMUp 'Up & Ready' Implementation",
          description: "Comprehensive BIM implementation based on GRAITEC's proven BIMUp methodology, designed to establish production-ready environments in weeks rather than months. Our consultants configure Revit/Civil 3D templates with your branding and standards, create custom family libraries tailored to your project types, establish naming conventions and parameter schemas, and document standard operating procedures. The engagement includes role-based training ensuring each team member understands their specific workflows—from modelers to project managers. We establish quality control checkpoints, model review protocols, and deliverable automation to maximize consistency and efficiency across all projects.",
          shortDescription: "Complete BIM standards setup",
          condition: _hasUsage(['revit', 'civil']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "CAD Standards Development",
          description: "Creation of standardized AutoCAD templates, layer schemes, and plot styles that ensure consistent deliverables across all projects and disciplines. Our CAD specialists work with your team leads to document existing best practices, reconcile variations between offices or teams, and create a unified standard. Deliverables include DWT template files with pre-configured layers, styles, and blocks; CTB/STB plot styles matching your brand guidelines; a layer standards matrix with color, linetype, and lineweight assignments; and a CAD standards manual your team can reference. Training sessions cover template usage, layer management, and quality checking procedures.",
          shortDescription: "Establish CAD standards library",
          condition: _hasUsage(['autocad']),
          type: "service",
          price: 4500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Revit Template Development",
          description: "Custom Revit template creation with project parameters, view templates, schedules, and annotation families precisely aligned to your company standards and deliverable requirements. Our template specialists analyze your typical projects to identify common elements, create shared parameter files ensuring data consistency, build view templates for each drawing type (plans, sections, elevations, details), and develop schedules with proper formatting and filters. We include starter views, scope boxes, reference planes, and workset structures for multi-user projects. The engagement produces templates for each project type you deliver, with documentation and training to ensure proper adoption across your team.",
          shortDescription: "Custom Revit template creation",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 6000,
          scoreRange: [2, 3] as [number, number]
        },
        {
          text: "IDEATE Software Bundle by GRAITEC",
          description: "Complete Revit productivity suite with 6 powerful modules. • BIMLink: Excel↔Revit bidirectional data sync, material takeoffs, bulk parameter editing • Explorer: Advanced model browser with integrated Warnings Manager and QA/QC tools • Sticky: Embed live Excel, Word, and PDF content directly in Revit sheets • StyleManager: Find, audit, and cleanup duplicate styles and materials • IdeateApps: 10 mini-tools including ViewCreator, SmartDelete, Renumber, SpellCheck • Automation: Run batch tasks in background - model health checks, PDF/DWG exports, family updates, scheduled overnight processing • Saves hundreds of hours on data management and repetitive tasks",
          shortDescription: "Complete Revit data & productivity suite",
          condition: _hasUsage(['revit']),
          type: "product",
          price: 2495,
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
          price: 2375,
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
          price: 3100,
          scoreRange: [2, 5] as [number, number]
        }
      ], "CAD/BIM Standards")
    },
    {
      title: "Support and Training",
      recommendations: filterByScore([
        {
          text: "Comprehensive Skills Assessment",
          description: "Evaluate your team's current software proficiency levels with structured assessments designed by industry experts. Each team member completes role-specific evaluations covering core competencies, advanced techniques, and workflow efficiency. Our analysis identifies knowledge gaps by discipline and seniority level, benchmarks performance against industry standards, and creates personalized learning paths prioritized by business impact. Deliverables include individual skill profiles, team heat maps showing strengths and weaknesses, and a recommended training investment plan with ROI projections. Perfect for organizations planning technology upgrades or expanding into new service areas.",
          shortDescription: "Identify training needs across team",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks']),
          type: "service",
          price: 2500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Autodesk Essentials Training Bundle",
          description: "Foundational training package covering core Autodesk applications tailored to your team's primary workflows. Choose from AutoCAD, Revit, Inventor, Civil 3D, or custom combinations. Each half-day session is led by Autodesk Certified Instructors who bring real project experience to the classroom. Curriculum covers interface navigation, drawing/modeling fundamentals, annotation and documentation, and basic customization. Hands-on exercises use sample projects relevant to your industry, and participants receive reference materials for ongoing learning. Optional follow-up sessions available to reinforce concepts and address questions that arise during application.",
          shortDescription: "Core software fundamentals training",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil']),
          type: "training",
          price: 3500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Custom Onboarding Program",
          description: "Structured onboarding program for new hires that dramatically reduces ramp-up time and ensures productivity from the first week. We work with your team leads to document company standards, file management conventions, and software best practices specific to your organization. The program includes templated training schedules by role, mentor pairing recommendations, checkpoint assessments to verify competency, and reference guides new employees can use independently. Covers everything from network drive structures and naming conventions to CAD/BIM standards and project setup procedures. Organizations typically see 50% faster time-to-productivity for new team members.",
          shortDescription: "Tailored new hire training",
          condition: _getLowUsage() > 5,
          type: "service",
          price: 2500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Role-Based Advanced Training",
          description: "Specialized training tracks designed for different roles within your organization: BIM Coordinators learn advanced clash detection and model management; Project Managers master resource planning and progress tracking using design data; Designers focus on productivity techniques and advanced modeling; CAD Managers receive template development and standards enforcement training. Each track is tailored to actual job responsibilities and daily workflows, ensuring relevance and immediate applicability. Training includes role-specific exercises, peer collaboration sessions, and take-home resources aligned to your company's technology stack and project types.",
          shortDescription: "Training aligned to job roles",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks']),
          type: "training",
          price: 4000,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "GRAITEC ASA Premium Support",
          description: "Priority access to GRAITEC's expert application engineers who understand both the software and industry workflows. Premium support includes dedicated case management with named contacts who know your environment, remote assistance sessions for complex issues, proactive health checks that identify potential problems before they impact projects, and guaranteed response times with escalation paths. The unique 'Ask an Expert' feature provides real-time training up to 15 minutes with an industry specialist—perfect for quick how-to questions that don't warrant a full support ticket. Coverage spans Autodesk products, GRAITEC solutions, and workflow optimization.",
          shortDescription: "Priority technical support",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks', 'vault', 'advance']),
          type: "service",
          price: 149 * Math.max(data.subscriptions.totalAssets || 1, 10),
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Autodesk Certification Prep",
          description: "Comprehensive preparation courses for Autodesk Certified Professional (ACP) exams that validate expertise to clients and employers. Each certification track includes practice tests that mirror actual exam format and difficulty, study materials covering all exam objectives with visual guides and tutorials, and instructor-led review sessions where experienced professionals share exam strategies and clarify complex topics. Participants receive access to hands-on lab environments for practice and a study schedule optimized for working professionals. Certification credentials differentiate your team in competitive markets and demonstrate commitment to technical excellence.",
          shortDescription: "Prepare for professional certification",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil']),
          type: "training",
          price: 1800,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Continuous Learning Program",
          description: "Annual training subscription that keeps your team current with evolving technology and best practices. The program includes quarterly live sessions covering new software features and workflow improvements, immediate access to update training when new versions release, and full access to GRAITEC's learning management system with 200+ hours of on-demand content organized by skill level and topic. Managers receive usage reports showing team engagement and skill development progress. The LMS includes bookmarking, certificates of completion, and custom playlists for role-based learning paths. Ideal for organizations committed to continuous improvement and employee development.",
          shortDescription: "Ongoing education subscription",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks']),
          type: "service",
          price: 6000,
          scoreRange: [4, 5] as [number, number]
        }
      ], "Support and Training")
    },
    {
      title: "Project Delivery",
      recommendations: filterByScore([
        {
          text: "Digital Delivery Assessment",
          description: "Comprehensive review of your current project delivery workflows to identify digitization opportunities and technology gaps. Our consultants interview key stakeholders across disciplines, observe actual work processes, and analyze document flows from design through construction handover. The assessment evaluates your current technology stack utilization, identifies manual processes ripe for automation, benchmarks your digital maturity against industry leaders, and provides a prioritized roadmap for improvement. Deliverables include a current-state process map, gap analysis against best practices, recommended tool and process investments with ROI projections, and a phased implementation timeline.",
          shortDescription: "Evaluate delivery modernization",
          condition: _hasUsage(['revit', 'civil', 'autocad', 'navisworks']),
          type: "service",
          price: 2500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC Advance Workshop",
          description: "Manufacturing execution system (MES) for rebar, steel, and precast fabrication that bridges the gap between BIM design and shop floor production. Import models directly from Revit, Advance Steel, or Tekla; generate optimized cutting lists and CNC files; track production progress in real-time with barcode scanning; and manage stock inventory across multiple locations. The system includes production scheduling with resource leveling, waste tracking and optimization algorithms, quality control checkpoints, and shipment tracking through delivery. Integration with ERP systems ensures accurate job costing and inventory valuation. Customers report 25-40% reduction in material waste and 30% improvement in production throughput.",
          shortDescription: "Fabrication workflow automation",
          condition: _hasUsage(['advance steel', 'revit']),
          type: "product",
          price: 5500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "BIM Execution Plan Workshop",
          description: "Collaborative workshop to define BIM standards and project delivery requirements that align all stakeholders from day one. Our facilitators guide your team through establishing project roles and responsibilities using a RACI matrix, defining Level of Development (LOD) requirements by discipline and project phase, specifying model element authoring responsibilities, and documenting file naming conventions and exchange formats. The workshop produces a comprehensive BIM Execution Plan document tailored to your project or organizational standards, including model coordination procedures, quality assurance checkpoints, and deliverable specifications. Essential for complex projects with multiple consultants or organizations pursuing ISO 19650 compliance.",
          shortDescription: "Define project BIM standards",
          condition: _hasUsage(['revit', 'civil 3d']),
          type: "service",
          price: 3500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "ACC Build Field Deployment",
          description: "Full implementation of Autodesk Build for field teams that connects your office design and coordination workflows directly to jobsite activities. Our deployment includes mobile device configuration with offline capabilities for areas with limited connectivity, custom RFI forms with automated routing and escalation rules, quality inspection checklists linked to model elements for visual context, safety management modules with incident tracking and OSHA compliance reporting, and daily log templates tailored to your documentation requirements. We configure integration with your existing Docs workflows so field issues flow seamlessly back to the design team. Training covers both office administrators and field personnel to ensure adoption.",
          shortDescription: "Connected field operations",
          condition: _hasUsage(['construction cloud', 'bim 360']),
          type: "service",
          price: 7500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Digital Twin Strategy",
          description: "Strategic consultancy to develop your organization's digital twin roadmap, connecting design data to operations, facilities management, and asset lifecycle tracking. We assess your current data architecture, identify high-value use cases specific to your asset types, and design integration pathways between design authoring tools, IoT sensors, CMMS/CAFM systems, and analytics platforms. Deliverables include a technology architecture diagram, vendor evaluation criteria, pilot project scope definition, and a multi-year implementation roadmap with resource requirements and expected ROI. The engagement addresses data governance, change management, and skill development needed to operationalize digital twins across your portfolio.",
          shortDescription: "Plan for operational digital twins",
          condition: _hasUsage(['build', 'construction cloud']),
          type: "service",
          price: 8500,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Autodesk Build",
          description: "Complete construction project management connecting office to field. RFIs, submittals, quality, safety, cost management, and real-time mobile access.",
          shortDescription: "End-to-end construction management",
          condition: !_hasUsage(['build']),
          type: "autodesk",
          price: 835,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Autodesk Takeoff",
          description: "Quantification tool for 2D and 3D construction takeoffs. Extract quantities from PDFs and models for accurate estimating and bid preparation.",
          shortDescription: "2D/3D quantity takeoff for estimating",
          condition: !_hasUsage(['takeoff']),
          type: "autodesk",
          price: 835,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Civil 3D",
          description: "Civil engineering design and documentation software. Survey, site design, grading, pipe networks, corridors, and construction documentation.",
          shortDescription: "Civil engineering BIM software",
          condition: !_hasUsage(['civil 3d', 'civil3d']),
          type: "autodesk",
          price: 2920,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk InfraWorks",
          description: "Infrastructure design and visualization software. Conceptual design, analysis, and visualization for roads, bridges, and drainage systems.",
          shortDescription: "Infrastructure conceptual design",
          condition: !_hasUsage(['infraworks']),
          type: "autodesk",
          price: 3095,
          scoreRange: [2, 4] as [number, number]
        }
      ], "Project Delivery")
    }
  ];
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
  flexSavings: number
): SuccessOutcome[] => {
  const usageMap = data.usage.totalDaysByProduct;
  const _hasUsage = (kw: string[]) => hasUsage(usageMap, kw);
  const _getDays = (kw: string[]) => getDays(usageMap, kw);

  const sections = [
    "Model Management",
    "Collaboration & Coordination", 
    "CAD/BIM Standards",
    "Support and Training",
    "Project Delivery"
  ];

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
              metric: "Version Conflict Rate",
              current: score < 3 ? "High (untracked)" : "Moderate",
              target: "<1% monthly",
              benchmark: "Industry leaders achieve <0.5% conflict rate with proper CDE implementation"
            },
            {
              metric: "Data Recovery Time",
              current: score < 3 ? ">4 hours" : "1-2 hours",
              target: "<15 minutes",
              benchmark: "Cloud-based PDM systems enable 95% faster recovery than file-based systems"
            },
            {
              metric: "File Search Efficiency",
              current: score < 3 ? "Manual search" : "Partial indexing",
              target: "<30 seconds",
              benchmark: "Vault Professional users report 75% reduction in file retrieval time"
            }
          ],
          roiBenchmarks: [
            {
              label: "Productivity Gain",
              value: "15-25%",
              industry: "AEC firms report 20% average time savings with centralized data management"
            },
            {
              label: "Risk Reduction",
              value: "$50K-200K/yr",
              industry: "Avoided costs from data loss, version errors, and rework per mid-size firm"
            },
            {
              label: "Payback Period",
              value: "6-9 months",
              industry: "Typical CDE implementation payback for organizations with 50+ users"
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
              metric: "Clash Detection Coverage",
              current: navisworksDays > 0 ? `${navisworksDays} days active` : "Not implemented",
              target: "100% of coordinated trades",
              benchmark: "74% of contractors using BIM report significant reduction in RFIs"
            },
            {
              metric: "Rework Rate",
              current: score < 3 ? "8-10% (industry avg)" : "4-6%",
              target: "<1%",
              benchmark: "ACC users report 36% reduction in rework through early clash detection"
            },
            {
              metric: "Coordination Cycle Time",
              current: score < 3 ? "Weekly manual review" : "2-3 day cycles",
              target: "Real-time",
              benchmark: "Cloud worksharing reduces coordination latency by 75%"
            }
          ],
          roiBenchmarks: [
            {
              label: "Rework Cost Savings",
              value: "20-40%",
              industry: "BIM coordination typically saves 3-5% of total project cost in avoided rework"
            },
            {
              label: "Schedule Improvement",
              value: "10-15%",
              industry: "Coordinated projects show 50% improvement in on-time completion rates"
            },
            {
              label: "Defect Reduction",
              value: "41%",
              industry: "Autodesk Construction Cloud benchmark for clash-resolved projects"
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
              metric: "Template Adoption",
              current: score < 3 ? "Inconsistent" : "Partial",
              target: "100% project compliance",
              benchmark: "Organizations with enforced templates report 30% faster project setup"
            },
            {
              metric: "Automation Level",
              current: bimDays > cadDays ? "BIM-capable" : "Manual processes",
              target: "80% automated schedules/tagging",
              benchmark: "IDEATE users report 50% reduction in documentation time"
            },
            {
              metric: "Deliverable Consistency",
              current: score < 3 ? "Variable quality" : "Mostly consistent",
              target: "Zero non-conformance",
              benchmark: "ISO 19650 compliant firms achieve 95%+ deliverable acceptance"
            }
          ],
          roiBenchmarks: [
            {
              label: "Documentation Time",
              value: "25-50% faster",
              industry: "Standardized BIM environments reduce CD production by 30% average"
            },
            {
              label: "Error Reduction",
              value: "60-80%",
              industry: "Automated standards checking reduces manual QA effort by 70%"
            },
            {
              label: "Training Efficiency",
              value: "40% faster onboarding",
              industry: "New hires reach productivity 40% faster with documented standards"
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
              metric: "Software Proficiency",
              current: lowUsageUsers > 10 ? `${lowUsageUsers} users underutilizing` : `${lowUsageUsers} minor gaps`,
              target: "90%+ team proficiency",
              benchmark: "Trained teams show 75-240% productivity increase on modeled tasks"
            },
            {
              metric: "License Utilization",
              current: `${utilizationRate}% ratio`,
              target: ">85% active utilization",
              benchmark: "Optimized license pools achieve 90%+ utilization with Flex supplements"
            },
            {
              metric: "Support Ticket Volume",
              current: score < 3 ? "High/unknown" : "Moderate",
              target: "25% reduction YoY",
              benchmark: "Proactive training reduces support requests by 40% on average"
            }
          ],
          roiBenchmarks: [
            {
              label: "Productivity per User",
              value: "25-35% increase",
              industry: "Certified professionals demonstrate 30% higher output than untrained peers"
            },
            {
              label: "License Cost Optimization",
              value: `$${flexSavings.toLocaleString()}/yr potential`,
              industry: "Right-sized licensing typically saves 15-30% of subscription spend"
            },
            {
              label: "Employee Retention",
              value: "20% improvement",
              industry: "Investment in training correlates with 20% higher technical staff retention"
            }
          ],
          timeframe: "90 days",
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
              metric: "Design-to-Field Latency",
              current: score < 3 ? "Days (manual handoff)" : "Hours",
              target: "Real-time sync",
              benchmark: "ACC Build users report 75% faster drawing distribution to field"
            },
            {
              metric: "RFI Processing Time",
              current: score < 3 ? "5-7 days average" : "2-3 days",
              target: "<24 hours",
              benchmark: "Digital RFI workflows reduce response time by 60%"
            },
            {
              metric: "Punch List Efficiency",
              current: score < 3 ? "Paper-based" : "Partial digital",
              target: "100% mobile capture",
              benchmark: "Mobile punch lists reduce closeout time by 40%"
            }
          ],
          roiBenchmarks: [
            {
              label: "Project Acceleration",
              value: "5-10%",
              industry: "Integrated delivery reduces overall project duration by 5-10%"
            },
            {
              label: "Change Order Reduction",
              value: "25-35%",
              industry: "Connected workflows reduce field-originated change orders by 30%"
            },
            {
              label: "Handover Efficiency",
              value: "50% faster",
              industry: "Digital handover packages reduce closeout admin by 50%"
            }
          ],
          timeframe: "120 days",
          priority: index === 0 ? "high" : "medium",
          category: section
        });
        break;
    }
  });

  return outcomes.slice(0, 2);
};
