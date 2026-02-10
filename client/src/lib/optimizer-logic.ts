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
  "Construction Convergence",
  "Support and Training",
  "Project Delivery"
] as const;

// Get categories based on industry mode
export const getCategoriesForMode = (mode: IndustryMode): readonly string[] => {
  return mode === 'AEC' ? AEC_CATEGORIES : MFG_CATEGORIES;
};

// Map AEC categories to MFG categories
export const AEC_TO_MFG_CATEGORY_MAP: Record<string, string> = {
  "Model Management": "Data Management",
  "Collaboration & Coordination": "PLM",
  "CAD/BIM Standards": "Construction Convergence",
  "Support and Training": "Support and Training",
  "Project Delivery": "Project Delivery"
};

export const MFG_TO_AEC_CATEGORY_MAP: Record<string, string> = {
  "Data Management": "Model Management",
  "PLM": "Collaboration & Coordination",
  "Construction Convergence": "CAD/BIM Standards",
  "Support and Training": "Support and Training",
  "Project Delivery": "Project Delivery"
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
  "Autodesk Build Unlimited": { keywords: ["construction cloud", "bim 360", "docs"], abbrev: "ACC" },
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
      else if (_hasUsage(['vault professional', 'construction cloud', 'bim 360', 'cloud models'])) {
          score = 5;
          const days = _getDays(['vault professional', 'construction cloud', 'bim 360', 'cloud models']);
          rationale = `**Advanced CDE adoption** detected with **${days} days** of usage across the team. This indicates a **high level of maturity** in handling secure, centralized model management, ensuring data integrity and facilitating sophisticated cloud-based workflows. The organization is effectively leveraging premium data environments to mitigate risk and streamline project delivery.`;
      }
      else if (_hasUsage(['vault', 'docs', 'autodesk docs', 'cloud models'])) {
          score = 3;
          const days = _getDays(['vault', 'docs', 'autodesk docs', 'cloud models']);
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
      else if (_hasUsage(['collaborate', 'bim 360 coordinate', 'cloud models'])) {
          score = 4;
          const days = _getDays(['collaborate', 'bim 360 coordinate', 'cloud models']);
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
          rationale = `CAD tools are in use (**${totalDays} days**) but **no formal PDM system** detected. This creates risks around version control, overwrites, and lost work. **Vault Professional Up & Ready** would establish proper data management with revision control and BOM management.`;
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

    case "Construction Convergence":
      const inventorLevel = _getUsageLevel(['inventor']);
      const fusionLevel = _getUsageLevel(['fusion']);
      const inventorDays = _getDays(['inventor']);
      const fusionDays = _getDays(['fusion']);
      const hasCamTools = _hasUsage(['powermill', 'featurecam', 'cam', 'hsm']);
      const hasAdvanceWorkshop = _hasUsage(['advance workshop', 'mes']);
      const hasAdvanceSteel = _hasUsage(['advance steel']);
      const advanceSteelDays = _getDays(['advance steel']);
      const hasMoldflow = _hasUsage(['moldflow']);
      const moldflowDays = _getDays(['moldflow']);
      const hasAccBuild = _hasUsage(['build', 'construction cloud', 'bim 360', 'docs']);
      const accBuildDays = _getDays(['build', 'construction cloud', 'bim 360', 'docs']);
      const hasCloudCollab = _hasUsage(['collaborate', 'cloud models']);
      const cloudCollabDays = _getDays(['collaborate', 'cloud models']);

      // ACC Build is the primary scoring driver for Construction Convergence.
      // Without ACC Build, the maximum score is capped at 3 regardless of other tools.
      if (hasAccBuild && hasCamTools && (hasAdvanceWorkshop || hasMoldflow)) {
          score = 5;
          rationale = `**Full factory-to-field digital thread** achieved with **Autodesk Build** (**${accBuildDays} days**) as the cloud backbone, combined with CAM tools and ${hasAdvanceWorkshop ? 'Advance Workshop MES' : 'Moldflow simulation'}. ACC Build connects engineering data to field teams through **submittal management, RFI tracking, issues logging, design reviews, and mobile 3D model access**. Document control and quality workflows flow through a single cloud platform from Vault through fabrication to on-site installation.`;
      }
      else if (hasAccBuild && (hasCamTools || hasAdvanceWorkshop)) {
          score = 5;
          rationale = `**Cloud-connected manufacturing** powered by **Autodesk Build** (**${accBuildDays} days**) alongside ${hasCamTools ? 'CAM tools' : 'Advance Workshop MES'}. ACC Build serves as the **central hub** for fabrication submittals, shop drawing approvals, RFI resolution, issues tracking, and field installation coordination. Field crews access 3D fabrication models on mobile devices with markup and photo documentation capabilities.`;
          if (hasAdvanceSteel) {
            rationale += ` Advance Steel usage (**${advanceSteelDays} days**) enhances steel fabrication-to-field workflows through ACC Build.`;
          }
      }
      else if (hasAccBuild && (inventorLevel === 'High' || fusionLevel === 'High' || hasAdvanceSteel)) {
          score = 4;
          rationale = `**Autodesk Build adopted** (**${accBuildDays} days**) with strong design tool usage (**${inventorDays + fusionDays + advanceSteelDays} days**). ACC Build capabilities in use or available: **document management, submittal workflows, RFI tracking, design reviews with markups, issues logging, and mobile field access**. Adding CAM integration would complete the design-to-fabrication-to-field digital thread through the ACC Build platform.`;
      }
      else if (hasAccBuild && (inventorLevel === 'Medium' || fusionLevel === 'Medium')) {
          score = 4;
          rationale = `**Autodesk Build foundation** established (**${accBuildDays} days**) with growing design tool adoption (**${inventorDays + fusionDays} days**). ACC Build provides the cloud platform for **submittal management, RFI workflows, document control, design review markups, and field coordination**. Increasing design tool usage and connecting Vault data to ACC would unlock the full factory-to-field digital thread.`;
      }
      else if (hasAccBuild) {
          score = 3;
          rationale = `**Autodesk Build active** (**${accBuildDays} days**) providing cloud-based **document management, submittal tracking, RFI workflows, issues logging, and design review** capabilities. However, limited integration with manufacturing design tools reduces the factory-to-field value. Connecting Vault data to ACC Build through selective publishing and adding CAM workflows would transform ACC Build into the complete construction convergence platform.`;
      }
      else if (hasCamTools && hasAdvanceWorkshop) {
          // Without ACC Build, cap at 3 even with strong internal manufacturing
          score = 3;
          const days = _getDays(['powermill', 'featurecam', 'cam', 'hsm']);
          rationale = `**Strong internal manufacturing integration** with CAM tools (**${days} days**) and Advance Workshop MES — but **no Autodesk Build** to connect factory to field. **ACC Build is essential** for construction convergence: it provides cloud-based submittal management, RFI tracking, issues logging, design review with markups, document control, and mobile 3D model access for field installation teams. Without ACC Build, factory-to-field handoffs remain manual.`;
      }
      else if (hasMoldflow || hasCamTools) {
          score = 3;
          const toolName = hasMoldflow ? 'Moldflow simulation' : 'CAM integration';
          const toolDays = hasMoldflow ? moldflowDays : _getDays(['powermill', 'featurecam', 'cam', 'hsm']);
          rationale = `**${toolName}** is active (**${toolDays} days**), establishing design-to-manufacturing workflows. However, **Autodesk Build is not deployed** — the critical missing platform for construction convergence. ACC Build provides **submittal management** for shop drawing approvals, **RFI workflows** for installation questions, **issues tracking** for field defects, **design reviews** with cloud-based markups, and **mobile 3D access** for field crews. Adding ACC Build would connect factory output to field installation teams.`;
          if (hasAdvanceSteel) {
            rationale += ` Advance Steel detailing (**${advanceSteelDays} days**) would benefit significantly from ACC Build's submittal and field coordination capabilities.`;
          }
      }
      else if (hasAdvanceSteel) {
          score = 2;
          rationale = `**Steel detailing workflows** active (**${advanceSteelDays} days**) but **no Autodesk Build** for cloud collaboration. ACC Build would transform steel fabrication workflows with **submittal tracking** for shop drawing approvals, **RFI management** for erection crew questions, **issues logging** for field defects with photo documentation, and **mobile 3D model viewing** so crews install from current fabrication models.`;
      }
      else if (hasCloudCollab) {
          score = 2;
          rationale = `**Basic cloud collaboration** detected (**${cloudCollabDays} days**) but **Autodesk Build is not in use**. ACC Build is purpose-built for construction convergence with **submittal management, RFI workflows, issues tracking, design review markups, document control, daily logs, and mobile field access**. Upgrading to ACC Build would provide the full platform needed to connect factory production with field installation.`;
      }
      else if (inventorLevel === 'High' || fusionLevel === 'High') {
          score = 2;
          rationale = `**Strong 3D design adoption** (**${inventorDays + fusionDays} days**) but **no Autodesk Build** to bridge factory and field. ACC Build provides the cloud platform for **submittal management, RFI tracking, issues logging, design reviews, document control, and mobile 3D model access** — publishing engineering data from Vault so contractors, installers, and clients can collaborate without VPN or direct Vault access.`;
      }
      else if (inventorLevel === 'Medium' || fusionLevel === 'Medium') {
          score = 2;
          rationale = `Design tools are in transition (**${inventorDays + fusionDays} days**) and **Autodesk Build is not deployed**. ACC Build is the foundation for construction convergence — it provides **submittal management, RFI workflows, issues tracking, design review markups, document control, daily logs, and mobile field access**. Start with ACC Build to establish the cloud platform, then connect Vault and design tools for a complete factory-to-field digital thread.`;
      }
      else {
          score = 1;
          rationale = "**No Autodesk Build or manufacturing tools** detected. ACC Build is the essential platform for construction convergence — providing **submittal management, RFI workflows, issues tracking with photo documentation, design review markups, document control, daily logs, and mobile 3D model access**. Deploying ACC Build establishes the cloud foundation that connects factory production with field installation teams.";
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
    return recs
      .filter(r => r.condition && effectiveScore >= r.scoreRange[0] && effectiveScore <= r.scoreRange[1])
      .map(({ scoreRange, ...rest }) => rest)
      .slice(0, 5);
  };

  const aecRecommendations = [
    {
      title: "Model Management",
      recommendations: filterByScore([
        {
          text: "Autodesk Docs Quick Start",
          description: "Foundational implementation service to establish your Common Data Environment (CDE). • 97% faster model access: Cloud reduces file opening from 29 minutes (VPN) to under 1 minute • 33-47% operational cost reduction through centralized document management • 92.6% user satisfaction rating for collaboration effectiveness • Our certified consultants design optimal folder structures, configure granular permissions, and set up automated notifications. Training covers file uploads, version history, markup tools, and mobile access for seamless transition from traditional file servers.",
          shortDescription: "Establish secure cloud document management",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud']) || _hasUsage(['revit', 'civil']),
          type: "service",
          price: 3500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Vault Professional Up & Ready",
          description: "Expert-led implementation service designed to deploy Vault Professional quickly and correctly. • 1,700 engineering hours saved per month through automated BOM transfers • 54% of work week typically wasted searching files—PDM eliminates this • 2-6 month typical payback period • Our engineers configure lifecycle states matching ECO/ECN processes, set up ASME Y14.35M-aligned revision schemes, and establish category-based properties. Includes Inventor/AutoCAD integration, automated file naming, BOM management, and comprehensive training.",
          shortDescription: "Complete Vault deployment and configuration",
          condition: _hasUsage(['inventor', 'autocad']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC FileSync",
          description: "Enterprise file synchronization between Autodesk Construction Cloud, BIM 360, Procore, SharePoint, OneDrive, and local servers. • Eliminates 35% non-productive time spent on file management • 95% reduction in file access delays (hours to minutes for large project files) • Real-time bidirectional updates with advanced conflict resolution • Automated backups with configurable retention policies, detailed audit logs for compliance, web dashboard for monitoring, and REST API for custom integrations. Ensure teams always work on current data.",
          shortDescription: "Multi-platform file synchronization",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud', 'revit', 'civil']),
          type: "product",
          price: 5880,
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
          description: "Enterprise-grade data management for CAD/engineering files. • 1,700 hours/month saved through automated BOM transfers • 54% of engineer time typically wasted on file searches—PDM eliminates this waste • 90% reduction in manufacturing errors from outdated drawings • Revision control, lifecycle management, Bill of Materials (BOM), and secure access across distributed teams with multi-site synchronization.",
          shortDescription: "Enterprise PDM for engineering data",
          condition: !_hasUsage(['vault']),
          type: "autodesk",
          price: 595,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Docs",
          description: "Cloud-based document management for AEC projects. • 97% faster model access vs VPN (29 min → 1 min) • 40%+ productivity boost for smaller teams • 33% operational cost reduction • Centralized file storage, version control, markup tools, and access from anywhere. Foundation of Autodesk Construction Cloud with 400+ integrations.",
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
          description: "Comprehensive instruction on model aggregation, basic clash detection, and viewpoint creation. • 10x ROI documented: $200K investment → $2.76M savings on single project • 20% construction time reduction through simulated schedules • 38% fewer change orders with early clash detection • Covers importing models from Revit/Civil 3D/IFC, running clash tests with appropriate tolerances, and creating viewpoints for team communication. Establish a sustainable weekly coordination cadence with real project exercises.",
          shortDescription: "Foundation for model coordination",
          condition: _hasUsage(['revit', 'civil']) && !_hasUsage(['navisworks']),
          type: "training",
          price: 1200,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "BIM Coordination Services",
          description: "GRAITEC provides dedicated BIM coordinators for your projects. • $7M savings achieved in 6 months on MEP coordination project • Rework reduced from industry average 8-10% to under 1% • 5-15% of project costs typically lost to rework—coordination prevents this • Weekly clash detection runs, coordination meeting facilitation with documented action items, issue tracking through Autodesk Build, and trend reporting. Our coordinators integrate with your team for design reviews and milestone meetings.",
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
          description: "Industry-leading clash detection and model coordination software. • 10x ROI documented: $200K VDC investment → $2.76M savings • 23% reduction in rework costs through virtual conflict resolution • $420K-$7M savings documented on individual projects • Aggregate models from multiple disciplines, run automated clash tests, and create 4D simulations for construction sequence visualization.",
          shortDescription: "Advanced clash detection & 4D simulation",
          condition: !_hasUsage(['navisworks']),
          type: "autodesk",
          price: 3555,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk BIM Collaborate Pro",
          description: "Real-time cloud worksharing for Revit and Civil 3D. • 83% faster model syncing (Designer Group case study) • 30% improvement in project coordination (Jacobs Engineering) • 79% of BIM users report improved project outcomes • Co-author models simultaneously across offices with automatic synchronization, design review tools, and package publishing for consultant coordination.",
          shortDescription: "Real-time cloud design collaboration",
          condition: !_hasUsage(['bim collaborate', 'collaborate pro', 'c4r']),
          type: "autodesk",
          price: 944,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Autodesk Build Unlimited",
          description: "Comprehensive construction management connecting office to field with unlimited sheets. • Unlimited document sheets (no per-sheet limits) • Project management hub for RFIs, submittals, meeting minutes • Quality management with customizable checklists and issue tracking • Safety management with standardized forms and mobile access • Cost control connecting field data to financial impacts in real-time • Best-in-class mobile app for iOS/Android with offline sync • 24/5 expert support and 200+ pre-built integrations • Single source of truth reducing rework and miscommunication",
          shortDescription: "Unlimited construction management platform",
          condition: !_hasUsage(['build', 'bim 360 field']),
          type: "autodesk",
          price: 1695,
          scoreRange: [2, 5] as [number, number]
        }
      ], "Collaboration & Coordination")
    },
    {
      title: "CAD/BIM Standards",
      recommendations: filterByScore([
        {
          text: "BIMUp 'Up & Ready' Implementation",
          description: "Comprehensive BIM implementation based on GRAITEC's proven BIMUp methodology. • 634% average ROI across BIM implementations (ASCE study) • 82% of BIM users report very positive productivity impact • Up to 20% reduction in project costs • Production-ready environments in weeks. Configure Revit/Civil 3D templates, create custom family libraries, establish naming conventions, and document SOPs. Role-based training and quality control checkpoints for maximum consistency.",
          shortDescription: "Complete BIM standards setup",
          condition: _hasUsage(['revit', 'civil']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "CAD Standards Development",
          description: "Creation of standardized AutoCAD templates, layer schemes, and plot styles. • 20-50% productivity gains from standardization (McKinsey) • 1 hour/day saved per person with proper templates • 93% reduction in design review time (2 weeks → 2 hours) • $1.38M/year savings for 25-person firm at $85/hr • Deliverables include DWT templates, CTB/STB plot styles, layer standards matrix, and CAD standards manual. Training covers template usage and quality checking.",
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
          description: "Evaluate your team's current software proficiency levels with structured assessments. • 82% of BIM users report positive productivity impact from proper training • 75-240% productivity increase on modeled tasks after training (industry benchmarks) • 20% higher staff retention with training investment • Our analysis identifies knowledge gaps, benchmarks against industry standards, and creates personalized learning paths. Deliverables include skill profiles, team heat maps, and ROI-projected training investment plans.",
          shortDescription: "Identify training needs across team",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks']),
          type: "service",
          price: 2500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Autodesk Essentials Training Bundle",
          description: "Foundational training package covering core Autodesk applications. • 634% average ROI across BIM training implementations • 40% faster new hire productivity with structured training • 35% reduction in time spent on non-productive tasks • Led by Autodesk Certified Instructors covering interface navigation, drawing/modeling fundamentals, annotation, documentation, and basic customization. Hands-on exercises with industry-relevant projects and reference materials for ongoing learning.",
          shortDescription: "Core software fundamentals training",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil']),
          type: "training",
          price: 3500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Custom Onboarding Program",
          description: "Structured onboarding program for new hires that dramatically reduces ramp-up time. • 50% faster time-to-productivity for new team members • 40% faster onboarding documented with structured programs • 1-3 weeks to productivity vs months with ad-hoc training • Includes templated training schedules by role, mentor pairing, checkpoint assessments, and reference guides. Covers CAD/BIM standards, file management conventions, and project setup procedures.",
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
        },
        {
          text: "GRAITEC ASA Premium Support",
          description: "GRAITEC Advantage Support delivers enhanced technical assistance with proven ROI. • 75% material retention when learning is applied on the job vs 5-10% from self-paced LMS (National Training Laboratories) • 19-23% performance improvement with ongoing coaching vs LMS-only training (Gallup & Sales Executive Council) • BENEFITS: Custom installation and deployment assistance | File and application behavior troubleshooting and resolution | Seamless case escalation for complex issues | Autodesk Construction Cloud Account Activation assistance | Autodesk Account and User Management consulting including Usage Reporting | Personalized expert-led how-to guidance for key features and functions | Live support and subscription management for GRAITEC, Autodesk, Ideate, StrucSoft, and Bluebeam software | Seasoned enablement team of subject matter and industry experts",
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
          description: "Manufacturing execution system (MES) for rebar, steel, and precast fabrication. • 25-40% reduction in material waste documented • 30% improvement in production throughput • Real-time production tracking with barcode scanning • Import models from Revit/Advance Steel/Tekla, generate optimized cutting lists and CNC files, manage stock inventory, production scheduling with resource leveling, and quality control checkpoints. ERP integration for accurate job costing.",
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
          description: "Complete construction project management connecting office to field. • 3x productivity increase documented (CPPI case study) • 75% faster drawing distribution to field teams • 22% field productivity increase reported • RFIs, submittals, quality, safety, cost management, and real-time mobile access with offline capabilities for remote jobsites.",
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

  // MFG-specific recommendations
  const mfgRecommendations = [
    {
      title: "Data Management",
      recommendations: filterByScore([
        {
          text: "Vault Professional Up & Ready",
          description: "Expert-led PDM implementation for manufacturing teams. • 1,700 engineering hours/month saved through automated BOM transfers • 54% of work week typically wasted on file searches—eliminated • 2-6 month payback period • Configure lifecycle states, revision schemes, Inventor/AutoCAD integration, and comprehensive training.",
          shortDescription: "Complete Vault PDM deployment",
          condition: !_hasUsage(['vault professional']),
          type: "service",
          price: 8500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Vault",
          description: "20+ productivity tools for Vault automation. • Property Sync: Automatic metadata population from CAD files • PDF Publisher: Batch generate PDFs with watermarks on lifecycle transitions • BOM Compare: Side-by-side assembly comparison with visual diff • Batch Editor: Mass update properties across thousands of files • Advanced Reporting: Custom reports with scheduling and email delivery • 40% reduction in administrative overhead • Automates repetitive tasks while ensuring data governance compliance",
          shortDescription: "Advanced Vault automation tools",
          condition: _hasUsage(['vault']),
          type: "product",
          price: 2400,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Vault Optimization Workshop",
          description: "Deep-dive analysis of your Vault implementation to identify workflow bottlenecks and optimization opportunities. • Lifecycle State Review: Audit state transitions, permissions, and automation triggers • Property Analysis: Identify redundant/missing properties affecting search and reporting • Search Configuration: Optimize saved searches and quick-find parameters • Workflow Efficiency: Streamline approval routing and notification rules • Data Quality Assessment: Find orphaned files, broken links, and inconsistent metadata • Deliverable: Prioritized action plan with implementation roadmap • Average 54% reduction in file search time post-optimization",
          shortDescription: "Optimize existing Vault workflows",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 4500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Autodesk Vault Professional",
          description: "Enterprise PDM for CAD/engineering files. • Version Control: Check-in/check-out with full revision history and rollback • Lifecycle Management: Configurable states (WIP→Review→Released→Obsolete) with approval workflows • BOM Management: Automatic Bill of Materials extraction from CAD assemblies • Multi-site Sync: Replicate data across distributed engineering teams • Inventor/AutoCAD Integration: Native file references, visualization, and property mapping • Search & Retrieval: Find files 54% faster with category-based properties • Foundation for manufacturing data management with upgrade path to Vault PLM",
          shortDescription: "Enterprise PDM solution",
          condition: !_hasUsage(['vault']),
          type: "autodesk",
          price: 595,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "GRAITEC FileSync",
          description: "Automated file synchronization between Vault and external systems. • Bi-directional Sync: Keep Vault files synchronized with SharePoint, network drives, or cloud storage • Scheduled Jobs: Automatic sync on lifecycle transitions or time-based schedules • Selective Replication: Choose folders, file types, or lifecycle states to synchronize • Conflict Resolution: Intelligent handling of simultaneous edits with audit logging • External Collaboration: Share released documents with customers/suppliers without Vault access • Real-time Notifications: Alert stakeholders when synced files change • Reduces manual file management by 70% and ensures teams always access current data",
          shortDescription: "Multi-platform file synchronization",
          condition: true,
          type: "product",
          price: 5880,
          scoreRange: [1, 5] as [number, number]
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
          text: "AutoCAD Plant 3D",
          description: "Industrial plant and process design platform for oil & gas, chemical, and power generation. • P&ID Drafting: Create piping and instrumentation diagrams with PIP, ISA, ISO/DIN, JIS symbol libraries • Spec-Driven Design: Automated component selection based on ANSI/ASME B16 and DIN/ISO catalogs • 3D Piping Modeling: Rapid routing with industry-standard catalogs and parametric equipment templates • Auto Isometric Generation: Generate construction documentation directly from 3D models • Structural Modeling: AISC, CISC, DIN steel sections with stairs, ladders, and railings • Navisworks Integration: Clash detection and coordination with other disciplines • Cloud Collaboration: Real-time teamwork via Autodesk Docs • 74% faster than base AutoCAD for plant design tasks",
          shortDescription: "Industrial plant design platform",
          condition: !_hasUsage(['plant 3d', 'autocad plant']),
          type: "autodesk",
          price: 1900,
          scoreRange: [1, 3] as [number, number]
        }
      ], "Data Management")
    },
    {
      title: "PLM",
      recommendations: filterByScore([
        {
          text: "Fusion Manage Implementation",
          description: "Cloud PLM deployment connecting your entire product lifecycle. • Change Management: Configure ECR/ECO workflows with impact analysis and approval routing • Supplier Portals: Secure external collaboration for quotes, specs, and document exchange • Quality Workflows: CAPA, NCR, and defect tracking with automated escalation • NPI Processes: Phase-gate new product introduction with milestone tracking • Vault Integration: Bi-directional sync of items, BOMs, and neutral files • Custom Workspaces: Tailored dashboards for engineering, purchasing, and management • 40% reduction in ECO cycle time • Average 6-8 week implementation timeline",
          shortDescription: "Cloud PLM deployment and configuration",
          condition: !_hasUsage(['fusion manage', 'plm 360']),
          type: "service",
          price: 12000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Vault Connector Setup",
          description: "Native integration between Vault Professional and Fusion Manage. • Automatic Item Creation: Push Vault items to PLM on lifecycle promotion • BOM Synchronization: Keep engineering and manufacturing BOMs aligned • Neutral Format Export: Automatic STEP/PDF generation for downstream consumers • Bi-directional Updates: Changes in PLM reflect back to Vault metadata • Mapping Configuration: Custom field mapping between systems • Conflict Management: Rules-based handling of simultaneous updates • Eliminates manual data entry between PDM and PLM systems",
          shortDescription: "Connect Vault PDM to cloud PLM",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 5500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "PLM Change Management Training",
          description: "Comprehensive training on ECR/ECO workflows and PLM best practices. • ECR Creation: Initiate change requests with proper categorization and urgency • Impact Analysis: Trace affected items, assemblies, and downstream processes • Approval Routing: Configure multi-level approvals with escalation rules • Effectivity Dating: Manage phase-in/phase-out of revisions • Supplier Collaboration: Share changes with vendors and track acknowledgment • Dashboard Building: Create role-specific views for engineering and management • Hands-on exercises with real manufacturing scenarios",
          shortDescription: "Master PLM change workflows",
          condition: _hasUsage(['fusion manage', 'plm 360', 'vault']),
          type: "training",
          price: 2500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Autodesk Fusion Manage",
          description: "Cloud PLM for distributed product teams. • Change Management: Full ECR/ECO workflow with configurable approval matrices • BOM Management: Multi-level BOMs with revision comparison and where-used analysis • NPI Workflows: Phase-gate processes with milestone tracking and task assignments • Supplier Collaboration: Secure portals for RFQs, specs, and document exchange • Quality Tracking: CAPA, NCR, and defect management with root cause analysis • Mobile Access: Review and approve changes from anywhere • Vault Integration: Native connector for PDM-to-PLM data flow • $93/user/month subscription",
          shortDescription: "Cloud-based product lifecycle management",
          condition: !_hasUsage(['fusion manage', 'plm 360']),
          type: "autodesk",
          price: 1116,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Vault PLM Bundle",
          description: "Combined Vault Professional + Fusion Manage for complete PDM/PLM solution. Desktop CAD management with cloud lifecycle visibility.",
          shortDescription: "Integrated PDM + cloud PLM",
          condition: !_hasUsage(['vault']) && !_hasUsage(['fusion manage']),
          type: "autodesk",
          price: 1700,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Upchain",
          description: "Cloud-native PLM with rapid deployment for distributed teams. • Multi-CAD Support: Works with 23+ CAD programs including SolidWorks, Inventor, AutoCAD, Creo, NX, and Altium • Zero Implementation: Deploy in 14 days with no custom coding or complex configuration • Change Management: Configurable ECR/ECN workflows with impact analysis and approval routing • Supplier Collaboration: Secure portals for RFQs, specs, and document exchange without CAD licenses • BOM Management: Real-time multi-level BOMs with revision comparison • 2D/3D CAD Viewer: View and markup CAD files without native software • Version Control: Automatic tracking of who changed what, when, and why • Role-Based Pricing: $20-$150/user/month based on access level (Participant, Team, Professional)",
          shortDescription: "Cloud PLM with rapid deployment",
          condition: !_hasUsage(['upchain', 'fusion manage', 'plm 360']),
          type: "autodesk",
          price: 1800,
          scoreRange: [1, 4] as [number, number]
        }
      ], "PLM")
    },
    {
      title: "Construction Convergence",
      recommendations: filterByScore([
        {
          text: "GRAITEC CMS (CAD to Machine)",
          description: "Convert CAD files directly to CNC machine code. • Multi-format Support: Process Inventor, SolidWorks, AutoCAD, Advance Steel, and MBS files • DSTV/NC1 Output: Industry-standard formats for steel fabrication equipment • Automatic Nesting: Optimize material usage with intelligent part placement • Machine Library: Pre-configured post-processors for major CNC manufacturers • Batch Processing: Queue multiple parts for overnight NC generation • Visual Verification: 3D preview of toolpaths before machine output • 50% reduction in CNC programming time • Eliminate manual programming errors and reduce scrap",
          shortDescription: "CAD to CNC automation",
          condition: _hasUsage(['inventor', 'autocad', 'solidworks']),
          type: "product",
          price: 3500,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "GRAITEC Advance Workshop",
          description: "Manufacturing Execution System (MES) for steel, rebar, or precast fabrication. • Bundle Management: Organize parts into logical production groups by assembly or shipping sequence • Production Scheduling: Visual Gantt charts with drag-and-drop job sequencing • Real-time Tracking: Barcode/RFID scanning for work-in-progress visibility • Machine Integration: Direct connection to saws, drills, and plasma cutters • Quality Checkpoints: In-process inspection with photo documentation • Shipping & Logistics: Truck loading optimization and delivery tracking • Report Generation: Production KPIs, material utilization, and labor efficiency • 25% improvement in shop floor throughput",
          shortDescription: "Shop floor MES platform",
          condition: _hasUsage(['advance steel', 'inventor', 'revit']),
          type: "product",
          price: 8500,
          scoreRange: [2, 5] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Inventor",
          description: "Hundreds of productivity tools for Inventor. • Frame Generator Extensions: Additional profiles, miters, and connection types • Sheet Metal Tools: Advanced unfold, corner relief, and flat pattern export • BOM Management: Multi-level BOM with custom columns and Excel export • Batch Operations: Mass file operations, property updates, and exports • Drawing Automation: Auto-dimensioning, balloon placement, and revision tables • iProperty Tools: Bulk edit and synchronize properties across assemblies • File Utilities: Find/replace, purge unused, and file cleanup • 30% productivity improvement on typical design tasks",
          shortDescription: "Inventor productivity add-on",
          condition: _hasUsage(['inventor']),
          type: "product",
          price: 1800,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Advance Steel",
          description: "60+ advanced tools for steel detailing and fabrication. • Stairs & Railings Module: Single to multi-flight arrangements with plate/grating landings, open/closed stringers, cage ladders • Advanced Connections: Threaded rod, tube-to-tube, purlin, plates on profile, curved end plates • Platform Cover Creator: Auto-generate grating/plate covers with edge bolts • Easy Batch Plot: Token-based PDF naming with background plotting and DSD file creation • Transmission Tower Designer: Create complex tower frameworks with cage arrangements and bracing schemes • IGES/STEP Export: Send files to fabricators for moulds, pricing, and manufacturing • BIM Sync: Seamless model synchronization with Revit without data loss • Camera Creator: Manage multiple camera instances for documentation • Annual subscription—contact GRAITEC for pricing",
          shortDescription: "Steel detailing productivity add-on",
          condition: _hasUsage(['advance steel']),
          type: "product",
          price: 980,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Factory-to-Field Convergence Assessment",
          description: "Evaluate your design-to-fabrication-to-installation workflow and identify cloud collaboration opportunities. • Current State Analysis: Map how engineering data flows from design through fabrication to field installation • Cloud Readiness: Assess readiness for Autodesk Build adoption and Vault-to-ACC integration • Submittal Workflow Review: Evaluate shop drawing approval processes and identify automation opportunities • Field Coordination Gap Analysis: Identify disconnects between factory production and on-site installation teams • CAM Integration Review: Analyze toolpath generation, NC programming, and machine utilization • ROI Projection: Calculate payback for cloud collaboration, CAM tools, and workflow automation • Deliverable: Prioritized roadmap with factory-to-field digital thread implementation timeline",
          shortDescription: "Factory-to-field workflow assessment",
          condition: _hasUsage(['inventor', 'fusion']),
          type: "service",
          price: 3000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Autodesk Fusion 360 with HSMWorks",
          description: "Integrated CAD/CAM/CAE platform with professional machining capabilities. • Parametric Modeling: Full 3D CAD with assembly and drawing capabilities • HSMWorks CAM: 2.5-axis to 5-axis simultaneous milling, turning, and mill-turn operations • Adaptive Clearing: High-efficiency roughing with constant tool engagement • Simulation: FEA stress analysis, motion studies, and full toolpath verification • Generative Design: AI-driven topology optimization for weight reduction • Electronics: PCB design and 3D enclosure integration • Cloud Collaboration: Team access to designs from anywhere • Post-Processor Library: Support for major CNC controller brands • Single platform eliminates file translation between design and manufacturing",
          shortDescription: "Unified CAD/CAM/CAE platform",
          condition: !_hasUsage(['fusion']),
          type: "autodesk",
          price: 680,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Autodesk PowerMill",
          description: "Advanced CAM software for complex 5-axis machining. • High-Speed Machining: Optimized toolpaths for maximum material removal rates • 5-Axis Strategies: Swarf, flowline, and projection finishing for complex surfaces • Collision Avoidance: Automatic tool and holder interference detection • Robot Machining: Program 6+ axis industrial robots for large-scale parts • Electrode Manufacturing: Specialized EDM electrode workflows • Verification: Full machine simulation with G-code backplot • Post-Processor Library: Support for major CNC controller brands • Ideal for molds, dies, aerospace, and automotive tooling",
          shortDescription: "Advanced 5-axis CAM",
          condition: !_hasUsage(['powermill']),
          type: "autodesk",
          price: 4280,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Vault-to-ACC Cloud Deployment",
          description: "Connect your engineering data to the cloud for external collaboration. • Selective Publishing: Share simplified models and shop drawings from Vault to ACC without exposing internal engineering data • Submittal Workflows: Contractors and installers review and approve fabrication submittals in a centralized cloud hub • Permission Controls: Project-level access ensures external stakeholders see only what they need • Bidirectional Sync: Updates flow between Vault and ACC automatically via Desktop Connector or coolOrange powerSync • Mobile Access: Field crews view 3D fabrication models and installation drawings on tablets/phones • RFI Integration: Installation questions link directly to fabrication models for faster resolution • Deliverable: Configured Vault-to-ACC pipeline with team training and workflow documentation",
          shortDescription: "Vault to ACC cloud integration",
          condition: _hasUsage(['vault', 'inventor', 'advance steel']),
          type: "service",
          price: 5000,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Autodesk Build Unlimited",
          description: "Cloud platform bridging factory and field for manufacturing organizations. • Submittal Management: Track shop drawing approvals, fabrication submittals, and material certifications in one place • RFI Tracking: Field installation teams raise questions linked directly to engineering models and specs • 3D Model Viewing: Installers access fabrication models on mobile devices without CAD software • Issue Management: Photo-documented field issues with GPS pinning for precise location tracking • Quality Checklists: Customizable inspection forms for fabrication QC and installation verification • Document Control: Unlimited sheets with automatic version control and transmittal notifications • 200+ Integrations: Connect to ERP, scheduling, and material tracking systems • 24/5 expert support with best-in-class iOS/Android mobile app and offline sync",
          shortDescription: "Cloud collaboration for factory-to-field",
          condition: true,
          type: "autodesk",
          price: 1695,
          scoreRange: [0, 6] as [number, number]
        },
        {
          text: "Autodesk Moldflow",
          description: "Plastic injection molding simulation for design validation and process optimization. • Fill Analysis: Visualize material flow, weld lines, and air traps before tooling • Cooling Optimization: Design conformal cooling channels to reduce cycle time • Warpage Prediction: Identify and correct distortion caused by uneven cooling or packing • Gate Location: Optimize injection point placement for balanced fill • Pack & Hold: Fine-tune packing pressure profiles for dimensional accuracy • Material Database: Thousands of thermoplastic grades with accurate processing data • DOE Studies: Automate design of experiments for process optimization • Reduces costly mold rework by validating designs before tooling investment",
          shortDescription: "Injection molding simulation",
          condition: _hasUsage(['inventor', 'fusion', 'solidworks']) && !_hasUsage(['moldflow']),
          type: "autodesk",
          price: 8760,
          scoreRange: [1, 4] as [number, number]
        }
      ], "Construction Convergence")
    },
    {
      title: "Support and Training",
      recommendations: filterByScore([
        {
          text: "Manufacturing Skills Assessment",
          description: "Comprehensive evaluation of your team's CAD/CAM/PDM proficiency. • Role-Based Analysis: Assess designers, detailers, CAM programmers, and PDM administrators • Software Proficiency: Evaluate Inventor, Vault, Fusion, and AutoCAD competency levels • Workflow Mapping: Document current processes and identify training opportunities • Gap Analysis: Compare skills against industry benchmarks and job requirements • Learning Paths: Personalized training recommendations for each team member • Priority Matrix: Ranked skill gaps by business impact • ROI Projection: Expected productivity gains from targeted training • Deliverable: Comprehensive report with 90-day implementation plan",
          shortDescription: "Team skills evaluation",
          condition: _hasUsage(['inventor', 'vault', 'fusion', 'autocad']),
          type: "service",
          price: 2500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Inventor Professional Training",
          description: "Comprehensive training on parametric modeling and manufacturing workflows. • Part Modeling: Sketching, features, parameters, and design intent • Assembly Design: Constraints, joints, frame generator, and content center • Sheet Metal: Unfold, flat patterns, corner relief, and bend tables • Drawings: Views, dimensions, annotations, and revision management • iLogic: Rule-based design automation and configuration • Stress Analysis: Built-in FEA for design validation • Export Formats: STEP, IGES, DWG, and neutral format best practices • Hands-on exercises with real manufacturing scenarios • 2-4 day instructor-led sessions",
          shortDescription: "Complete Inventor training",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 2200,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Vault Administration Training",
          description: "Master Vault configuration and PDM administration. • Server Configuration: Installation, backup, and performance tuning • Lifecycle Management: States, transitions, and security permissions • Custom Properties: Define and manage item and file properties • Search Optimization: Configure quick-find and saved searches • Workflow Automation: Job server, actions, and notifications • User Management: Roles, groups, and permission inheritance • Troubleshooting: Log analysis, common issues, and resolution • Best Practices: Naming conventions, folder structures, and governance • 2-day intensive course with lab exercises",
          shortDescription: "PDM administration mastery",
          condition: _hasUsage(['vault']),
          type: "training",
          price: 1800,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "AutoCAD Electrical Essentials Training",
          description: "Foundational training for electrical control design automation. • Project Management: Create and manage multi-sheet electrical projects with cross-referencing • Schematic Design: Insert ladder logic, power, and control components with automatic wire numbering • Component Insertion: Catalog-based symbol placement with automatic tagging and annotation • Wire Management: Intelligent wire routing with automatic conductor labeling and tracking • Panel Layout: Generate and link panel footprints from schematic symbols • Reports: Bill of Materials, wire from/to lists, terminal plans, and PLC I/O reports • Title Blocks: Customize project-wide title block data with auto-updating fields • 3-day instructor-led training with hands-on exercises using industry scenarios",
          shortDescription: "Electrical design fundamentals",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "training",
          price: 2100,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "AutoCAD Electrical Intermediate Training",
          description: "Advanced techniques for experienced electrical designers. • Circuit Builder: Create multi-phase circuits with automatic wire numbering and component tagging • Terminal Strips: Design multi-level terminals with jumper configuration and destination tracking • Custom Symbols: Create company-specific schematic and panel symbols with attributes • Catalog Database: Customize manufacturer catalog data and create new catalog entries • PLC I/O: Advanced programmable controller import/export with address assignment • Cross-Reference: Fine-tune component cross-referencing and contact lists • Dynamic Blocks: Create flexible symbols with parameter-driven behavior • 2-day intensive course building on Essentials knowledge",
          shortDescription: "Advanced electrical techniques",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "training",
          price: 1800,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "AutoCAD Electrical Up and Ready",
          description: "Complete implementation service for electrical design standardization. • Project Template Setup: Configure title blocks, wire styles, and drawing standards • Symbol Library Configuration: Set up component catalogs matching your vendors and standards • Wire Numbering Schemes: Configure automatic wire labeling matching plant conventions • Panel Layout Standards: Establish footprint libraries and spacing requirements • Report Templates: Customize BOM, wire lists, and terminal reports to your formats • Drawing Standards: Implement layer naming, line styles, and company-specific practices • User Training: Essentials training included for design team • 5-day engagement including setup, configuration, and knowledge transfer",
          shortDescription: "Complete electrical design deployment",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "service",
          price: 6500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "AutoCAD Electrical Empower Up",
          description: "Optimization service for mature electrical design teams. • Workflow Analysis: Identify bottlenecks in schematic creation and documentation • Symbol Library Optimization: Audit and streamline component catalogs • Report Customization: Create project-specific reports and export formats • Integration Assessment: Evaluate connections to PLM, ERP, and manufacturing systems • Automation Opportunities: Identify repetitive tasks for circuit builder automation • Standards Compliance: Review designs against IEC, NFPA, or JIC standards • Template Refinement: Update project templates based on lessons learned • Deliverable: Optimization roadmap with implementation priorities",
          shortDescription: "Optimize electrical workflows",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "service",
          price: 4500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "AutoCAD Electrical Innovate",
          description: "Strategic transformation for electrical design departments. • Digital Thread Analysis: Map data flow from electrical design through manufacturing and service • Multi-Discipline Coordination: Integrate electrical with mechanical and plant design workflows • Cloud Collaboration: Implement Autodesk Docs for distributed team access • Automation Strategy: Design rule-based circuit generation and report automation • Quality Assurance: Implement design validation and error-checking procedures • Knowledge Management: Capture tribal knowledge in reusable templates and standards • Change Process: Establish revision control and approval workflows • Strategic roadmap for electrical design excellence with phased implementation",
          shortDescription: "Strategic electrical transformation",
          condition: _hasUsage(['autocad electrical', 'electrical']),
          type: "service",
          price: 8500,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Inventor Essentials Training",
          description: "Foundational 3D mechanical design training for new users. • Sketching Fundamentals: 2D sketch constraints, dimensions, and design intent • Part Modeling: Extrude, revolve, sweep, loft, and work features • Assembly Design: Placing components, constraints, and joints • Drawing Views: Creating and annotating production-quality drawings • Content Center: Using standard parts libraries and configurators • Basic Sheet Metal: Flat patterns and bend calculations • File Management: Best practices for organizing design data • 4-day instructor-led course with hands-on exercises",
          shortDescription: "3D CAD fundamentals",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 2400,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Inventor Intermediate Training",
          description: "Advanced techniques for experienced Inventor users. • Frame Generator: Structural frame design with notches and end treatments • Tube and Pipe: Routed piping and tubing with fittings and reports • Cable and Harness: Electrical routing with wire lists and nail board drawings • Advanced Assembly: Positional representations, LOD, and assembly simplification • Design Accelerators: Bolted connections, gears, cams, and bearings • iProperties: Managing metadata and custom properties • Weldments: Weld symbols, preparations, and weld bead features • 3-day course building on Essentials knowledge",
          shortDescription: "Advanced Inventor techniques",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 2100,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Inventor Productivity Training",
          description: "Automation and efficiency training for power users. • iLogic: Rule-based design automation and configuration • Design Automation: Parameter-driven families and variants • iCopy: Reusing design patterns across assemblies • Custom Content Center: Creating and managing company-specific libraries • Drawing Automation: Rule-driven annotation and view creation • External Data: Linking Excel spreadsheets and databases to designs • API Introduction: Understanding Inventor's customization capabilities • 2-day course focused on reducing repetitive design tasks",
          shortDescription: "Design automation mastery",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 1800,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Inventor Up and Ready",
          description: "Complete Inventor deployment for new implementations. • Template Configuration: Drawing borders, title blocks, and company standards • iProperties Setup: Configure custom properties for BOM and PDM integration • Content Center: Set up company-specific standard parts and configurations • Styles and Standards: Configure dimension, text, and annotation styles • Drawing Standards: Establish company-specific drawing conventions • Material Library: Configure material database with company specifications • Project File Setup: Configure paths, workspaces, and file locations • Includes Essentials Training for design team",
          shortDescription: "Complete Inventor deployment",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 5500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Inventor Empower Up",
          description: "Optimization service for established Inventor environments. • Workflow Audit: Analyze current design processes for bottlenecks • Template Optimization: Refine drawing templates and iProperties configuration • iLogic Development: Create custom automation rules for repetitive tasks • Content Center Enhancement: Expand and optimize standard parts libraries • Performance Tuning: Optimize large assembly handling and graphics settings • Integration Review: Assess PDM and downstream system connections • Best Practices: Implement naming conventions and folder structures • Deliverable: Optimization report with prioritized improvements",
          shortDescription: "Optimize Inventor workflows",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 4500,
          scoreRange: [3, 4] as [number, number]
        },
        {
          text: "Inventor Innovate",
          description: "Strategic transformation for advanced manufacturing design. • Digital Twin Strategy: Connect Inventor models to IoT and simulation systems • Generative Design: Implement AI-driven topology optimization workflows • Simulation Integration: Connect Nastran and CFD for virtual product testing • Model-Based Definition: Transition from drawings to annotated 3D models • Factory Layout: Integrate with Factory Design Utilities for layout optimization • Cloud Workflows: Implement Fusion 360 collaboration for distributed teams • Manufacturing Integration: Connect design to CAM and CNC systems • Strategic roadmap for design excellence",
          shortDescription: "Strategic design transformation",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 9500,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Vault Basic User Training",
          description: "Essential PDM training for Vault Basic users. • Vault Interface: Navigate folders, search, and access files • Check In/Out: Version control workflow and conflict resolution • Lifecycle States: Understand WIP, review, and released states • File Properties: Viewing and editing metadata • Search: Find files by name, property, or content • Revision History: Access previous versions and compare changes • Integration: Using Vault from within AutoCAD and Inventor • 1-day instructor-led training for design team members",
          shortDescription: "PDM user fundamentals",
          condition: _hasUsage(['vault']),
          type: "training",
          price: 1200,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Vault Professional with Numbering Up and Ready",
          description: "Vault Professional deployment with automated part numbering. • Numbering Schemes: Configure category-based sequential numbering • Number Generation: Automatic part number assignment on lifecycle promotion • Category Setup: Organize files by type with category-specific properties • Naming Conventions: Enforce file naming standards with validation rules • Property Mapping: Auto-populate iProperties from Vault categories • Search Configuration: Set up quick-find and saved searches for fast retrieval • Standard Up and Ready: Includes lifecycle, permissions, and integration setup • Ideal for teams transitioning from manual numbering systems",
          shortDescription: "PDM with auto-numbering",
          condition: !_hasUsage(['vault professional']),
          type: "service",
          price: 9500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Vault Professional with Data Loading",
          description: "Vault deployment including migration of existing design data. • Data Assessment: Analyze existing file structures and identify migration scope • Folder Structure: Design optimal Vault folder hierarchy • Bulk Loading: Import existing CAD files with metadata preservation • Property Mapping: Transfer file properties and metadata to Vault format • Reference Resolution: Repair broken links and consolidate assemblies • Quality Verification: Validate migrated data for completeness and accuracy • Cleanup: Remove duplicates and obsolete files during migration • Includes standard Vault Professional Up and Ready configuration",
          shortDescription: "PDM deployment with data migration",
          condition: !_hasUsage(['vault professional']),
          type: "service",
          price: 12500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Vault Professional ECO Empower Up",
          description: "Implement engineering change order workflows in Vault. • Change Order Setup: Configure ECO form fields and workflow stages • Item Master: Establish released item management with revision control • Impact Analysis: Set up where-used tracking for change assessment • Approval Workflows: Configure multi-stage approvals with notifications • Effectivity Dating: Manage revision cut-in dates for production • Integration: Connect ECO process to ERP and MRP systems • Reporting: Create change history and approval tracking reports • 3-day engagement including training and configuration",
          shortDescription: "Engineering change management",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 6500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Vault Professional Items Empower Up",
          description: "Implement item-based BOM management in Vault Professional. • Item Master Setup: Configure item categories and properties • BOM Extraction: Automatic BOM generation from assembly structures • BOM Comparison: Track changes between assembly revisions • ERP Integration: Connect Vault items to ERP material masters • Where-Used Analysis: Track item usage across all assemblies • Revision Management: Implement item-level revision control • Reporting: Create BOM reports in multiple formats • 3-day engagement for teams ready to move beyond file-based management",
          shortDescription: "Item and BOM management",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 6500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Vault Health Check",
          description: "Comprehensive audit of your Vault environment. • Server Health: Database performance, disk space, and backup verification • Configuration Review: Lifecycle states, permissions, and property mappings • Data Quality: Orphaned files, broken references, and duplicate detection • Usage Analysis: User activity patterns and adoption metrics • Security Audit: Permission inheritance and access control review • Performance Tuning: Identify and resolve slow search and access issues • Best Practice Gaps: Compare configuration against GRAITEC recommendations • Deliverable: Health report with prioritized remediation plan",
          shortDescription: "Vault environment audit",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 3500,
          scoreRange: [2, 5] as [number, number]
        },
        {
          text: "Vault Upgrade Service",
          description: "Managed upgrade to latest Vault version with minimal disruption. • Pre-Upgrade Assessment: Compatibility check and customization inventory • Database Backup: Complete backup with verified restore capability • Test Migration: Upgrade in test environment with user validation • Customization Update: Migrate custom behaviors, reports, and integrations • Client Deployment: Coordinate workstation updates across user base • Post-Upgrade Testing: Verify all workflows function correctly • Rollback Plan: Documented recovery procedure if issues arise • Includes 30 days post-upgrade support",
          shortDescription: "Managed Vault upgrade",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 5500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Vault Professional with Fusion Manage Innovate",
          description: "Strategic integration connecting PDM to cloud PLM for extended enterprise. • Architecture Design: Define data flow between desktop PDM and cloud PLM • Connector Configuration: Set up bi-directional sync of items and BOMs • Workspace Design: Create Fusion Manage workspaces for change, quality, and supplier management • Process Mapping: Align Vault lifecycle to Fusion Manage workflows • User Training: Role-based training for engineering, purchasing, and management • Change Management: Implement org-change approach for PLM adoption • Ongoing Support: 90-day hypercare period post go-live • Strategic engagement for organizations scaling beyond engineering",
          shortDescription: "PDM to cloud PLM integration",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 18500,
          scoreRange: [4, 5] as [number, number]
        },
        {
          text: "Plant 3D User Essentials Training",
          description: "Comprehensive training for Plant 3D designers and modelers. • Project Setup: Configure project properties, P&ID standards, and folder structure • P&ID Creation: Insert equipment, instruments, and lines with intelligent tagging • 3D Modeling: Route piping, place equipment, and create structural elements • Spec-Driven Design: Use piping specifications for automated component selection • Isometric Generation: Create fabrication isometrics with bill of materials • Orthographic Views: Generate plans, sections, and elevations from 3D model • Collaboration: Work with multiple users on cloud-hosted projects • 4-day instructor-led training with hands-on exercises",
          shortDescription: "Plant design fundamentals",
          condition: _hasUsage(['plant 3d', 'autocad plant']),
          type: "training",
          price: 2800,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Plant 3D P&ID Administrator Training",
          description: "Advanced training for P&ID project administrators. • Symbol Library: Create and manage custom P&ID symbols • Tag Formats: Configure intelligent tagging schemes for equipment and instruments • Data Manager: Synchronize P&ID data with external databases and specifications • Validation Rules: Implement design rules for standards compliance • Report Templates: Customize data export formats for engineering deliverables • Tool Palette Configuration: Organize symbols and components for user efficiency • Project Templates: Create reusable project structures • 3-day course for users managing P&ID standards and libraries",
          shortDescription: "P&ID administration mastery",
          condition: _hasUsage(['plant 3d', 'autocad plant']),
          type: "training",
          price: 2400,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Plant 3D with BIM Collaborate Pro Up and Ready",
          description: "Cloud-connected Plant 3D implementation for distributed teams. • Project Setup: Configure cloud-hosted projects with role-based access • P&ID Standards: Implement symbol libraries and tag formats • Piping Specifications: Configure spec-driven component selection • Collaboration Workflows: Set up check-in/check-out and conflict resolution • Isometric Configuration: Customize fabrication isometric styles and outputs • Integration: Connect with Navisworks for coordination and clash detection • Includes User Training for design team • 8-day engagement for cloud-first plant design",
          shortDescription: "Cloud plant design deployment",
          condition: _hasUsage(['plant 3d', 'autocad plant']),
          type: "service",
          price: 14500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Plant Roadmap Workshop",
          description: "Strategic assessment for plant and process design organizations. • Current State Analysis: Document existing tools, workflows, and pain points • Maturity Assessment: Benchmark against industry best practices • Technology Evaluation: Assess fit of Plant 3D, BIM Collaborate, and supporting tools • Integration Opportunities: Identify connections to engineering databases and EPC workflows • Training Gaps: Assess team skills and develop learning roadmap • Implementation Phases: Prioritize improvements with ROI projections • Deliverable: 3-year digital transformation roadmap for plant engineering • 2-day facilitated workshop with key stakeholders",
          shortDescription: "Plant engineering strategy",
          condition: _hasUsage(['plant 3d', 'autocad plant']) || _hasUsage(['autocad']),
          type: "service",
          price: 5500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Plant 3D Content Services",
          description: "Custom piping component and equipment catalog development. • Spec Analysis: Review your piping specifications and catalog requirements • Component Modeling: Create parametric 3D components matching manufacturer data • Catalog Integration: Add components to Plant 3D spec catalogs • Equipment Templates: Develop parametric equipment models for common vendors • Validation Testing: Verify component behavior in routing and isometric generation • Documentation: Provide maintenance guides for ongoing catalog updates • Priced per component family with volume discounts available",
          shortDescription: "Custom catalog development",
          condition: _hasUsage(['plant 3d', 'autocad plant']),
          type: "service",
          price: 4500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "GRAITEC ASA Premium Support",
          description: "GRAITEC Advantage Support delivers enhanced technical assistance with proven ROI. • 75% material retention when learning is applied on the job vs 5-10% from self-paced LMS (National Training Laboratories) • 19-23% performance improvement with ongoing coaching vs LMS-only training (Gallup & Sales Executive Council) • BENEFITS: Custom installation and deployment assistance | File and application behavior troubleshooting and resolution | Seamless case escalation for complex issues | Autodesk Construction Cloud Account Activation assistance | Autodesk Account and User Management consulting including Usage Reporting | Personalized expert-led how-to guidance for key features and functions | Live support and subscription management for GRAITEC, Autodesk, Ideate, StrucSoft, and Bluebeam software | Seasoned enablement team of subject matter and industry experts",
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
          text: "Digital Manufacturing Assessment",
          description: "Evaluate your design-to-production workflow and identify optimization opportunities. • Current State Mapping: Document design, detailing, and manufacturing handoffs • Bottleneck Analysis: Find delays in approvals, data translation, and machine programming • Digital Thread Gaps: Identify broken links between CAD models and shop floor • Automation Opportunities: Assess repetitive tasks for rule-based automation • Technology Fit: Evaluate current tools against manufacturing requirements • Integration Assessment: Review data flow between PDM, ERP, and MES systems • Deliverable: Prioritized roadmap with ROI projections • Average 25% improvement in design-to-production cycle time",
          shortDescription: "Manufacturing workflow analysis",
          condition: _hasUsage(['inventor', 'vault', 'fusion']),
          type: "service",
          price: 3500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Strucsoft Onyx",
          description: "Cloud-based shop floor management for steel and metal fabrication. • Bundle Management: Organize production into logical groups by assembly or shipment • CNC Output: Direct machine code generation from CAD models • Production Tracking: Real-time visibility into work-in-progress status • Material Optimization: Nesting and cut-list management for waste reduction • Quality Control: In-process checkpoints with documentation • Shipping Coordination: Truck loading optimization and delivery scheduling • Mobile Access: View production status from anywhere • Integrates with Inventor and Advance Steel for seamless design-to-fabrication workflow",
          shortDescription: "Cloud shop floor management",
          condition: _hasUsage(['inventor', 'advance steel']),
          type: "product",
          price: 2400,
          scoreRange: [2, 5] as [number, number]
        },
        {
          text: "PDMC Collection",
          description: "Product Design & Manufacturing Collection - complete software suite for product development. • Inventor Professional: Parametric 3D CAD for mechanical design • AutoCAD: 2D drafting and documentation • Fusion 360: Integrated CAD/CAM/CAE with cloud collaboration • Vault Basic: Workgroup PDM for version control • Nastran: Advanced FEA simulation • HSM CAM: 2.5-axis to 5-axis machining • Factory Design Utilities: Layout optimization • 20% cost savings vs. individual subscriptions • Single license for complete design-through-manufacturing workflow",
          shortDescription: "Complete manufacturing software suite",
          condition: !_hasUsage(['inventor']) || !_hasUsage(['fusion']),
          type: "autodesk",
          price: 3265,
          scoreRange: [1, 3] as [number, number]
        }
      ], "Project Delivery")
    }
  ];

  // Return appropriate recommendations based on industry mode
  return industryMode === 'MFG' ? mfgRecommendations : aecRecommendations;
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
              industry: "BIM Collaborate Pro delivers 83% faster model syncing (Designer Group case study)"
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

      case "Project Delivery":
        outcomes.push({
          title: "Connected Project Lifecycle",
          description: "Bridge the gap between design and construction with integrated digital delivery tools that connect office workflows to field operations, ensuring data continuity from concept to handover.",
          targetMetrics: [
            {
              metric: "Field Productivity",
              current: score < 3 ? "Manual processes" : "Partial digital",
              target: "3x improvement",
              benchmark: "CPPI case study: Autodesk Build delivers 3x productivity increase for field teams"
            },
            {
              metric: "Drawing Distribution",
              current: score < 3 ? "Days (manual)" : "Hours",
              target: "75% faster",
              benchmark: "Autodesk Build users report 75% faster drawing distribution to field"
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

  return outcomes.slice(0, 2);
};
