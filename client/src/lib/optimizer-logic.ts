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
  const complexKeywords = ['revit', 'civil 3d', 'inventor', 'infraworks', 'navisworks', '3ds max'];
  
  return data.usage.flexCandidates.filter(candidate => {
    const productLower = candidate.product.toLowerCase();
    return complexKeywords.some(kw => productLower.includes(kw));
  }).length;
};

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
          rationale = `Enterprise-grade Model Management Bundle detected with ${days} days of usage. This comprehensive solution includes Autodesk Docs, Model Coordination, Design Collaboration, Navisworks Manage, Assemble, Tandem, ReCap Pro, and Insight - providing unlimited access for the entire team. Your organization has achieved optimal model management maturity with automated clash detection, quantity takeoff, and digital twin capabilities.`;
      }
      else if (_hasUsage(['vault professional', 'construction cloud', 'bim 360'])) {
          score = 5;
          const days = _getDays(['vault professional', 'construction cloud', 'bim 360']);
          rationale = `Advanced CDE adoption detected with ${days} days of usage across the team. This indicates a high level of maturity in handling secure, centralized model management, ensuring data integrity and facilitating sophisticated cloud-based workflows. The organization is effectively leveraging premium data environments to mitigate risk and streamline project delivery.`;
      }
      else if (_hasUsage(['vault', 'docs', 'autodesk docs'])) {
          score = 3;
          const days = _getDays(['vault', 'docs', 'autodesk docs']);
          rationale = `Basic data management tools are in use (${days} total usage days), providing a fundamental layer of security. However, there are significant opportunities to deepen cloud integration and automation. Consider upgrading to the Autodesk Model Management Bundle for unlimited access to comprehensive CDE capabilities, automatic clash detection, and digital twin functionality.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Workflows appear primarily file-based despite ${days} days of complex design tool usage. This reliance on local or network-based file storage introduces high risks regarding data loss, version conflicts, and overwrites. The Autodesk Model Management Bundle would provide a structured Common Data Environment (CDE) with unlimited team access, automatic clash detection, and real-time collaboration.`;
      }
      else {
          score = 1;
          rationale = "No centralized data management system was detected in the usage patterns. This presents a critical risk to data integrity and project continuity. The Autodesk Model Management Bundle offers a comprehensive solution with Autodesk Docs, Model Coordination, Navisworks Manage, and digital twin capabilities for enterprise-wide model management.";
      }
      break;

    case "Collaboration & Coordination":
      if (_hasUsage(['model management bundle', 'model management'])) {
          score = 5;
          const days = _getDays(['model management bundle', 'model management']);
          rationale = `Enterprise-grade collaboration with the Model Management Bundle (${days} days usage). This comprehensive solution includes Model Coordination for automatic clash detection, Design Collaboration for multi-discipline worksharing, and Navisworks Manage for advanced 5D analysis. Your team has unlimited access to real-time cloud coordination across all stakeholders.`;
      }
      else if (_hasUsage(['collaborate pro', 'bim 360 design'])) {
          score = 5;
          const days = _getDays(['collaborate pro', 'bim 360 design']);
          rationale = `Real-time cloud worksharing is actively used (${days} days), demonstrating a mature collaborative environment. The team is effectively breaking down silos between disciplines, enabling simultaneous co-authoring and reducing coordination latency. This high level of alignment minimizes rework and accelerates project timelines.`;
      }
      else if (_hasUsage(['collaborate', 'bim 360 coordinate'])) {
          score = 4;
          const days = _getDays(['collaborate', 'bim 360 coordinate']);
          rationale = `Cloud coordination is active with ${days} days of usage, showing a strong commitment to issue resolution. Consider upgrading to the Autodesk Model Management Bundle for unlimited team access to Design Collaboration, Model Coordination, and Navisworks Manage in one comprehensive package.`;
      }
      else if (_hasUsage(['navisworks manage'])) {
          score = 3;
          const days = _getDays(['navisworks manage']);
          rationale = `Clash detection is being performed using Navisworks (${days} days), indicating a defined quality control process. The Model Management Bundle would add cloud-based Model Coordination for automated clash detection integrated with real-time Design Collaboration, shortening iteration cycles significantly.`;
      }
      else if (_hasUsage(['bluebeam'])) {
          score = 3;
          const days = _getDays(['bluebeam']);
          rationale = `Digital markup and collaboration workflows are established using Bluebeam (${days} usage days). This enables document review and markup coordination across teams. The Autodesk Model Management Bundle would add automatic 3D clash detection and integrated issue tracking across disciplines.`;
      }
      else if (_hasUsage(['navisworks'])) {
          score = 2;
          const days = _getDays(['navisworks']);
          rationale = `Basic model review tools are being used (${days} days), but multidisciplinary coordination appears limited. The Model Management Bundle provides automatic cloud clash detection, issue tracking, and unlimited team access - upgrading coordination from reactive to proactive.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Design work is happening in silos (${days} days detected) without evidence of integrated coordination tools. The Autodesk Model Management Bundle would connect disciplines through Design Collaboration and automatic Model Coordination, significantly reducing late-stage rework.`;
      }
      else {
          score = 1;
          rationale = "No specialized coordination tools were detected. The Autodesk Model Management Bundle offers a comprehensive solution with automatic clash detection, Design Collaboration, Navisworks Manage, and unlimited team access to eliminate inter-disciplinary conflicts.";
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
          rationale = `Optimal standards maturity achieved. The team combines IDEATE productivity tools with the Autodesk Model Management Bundle, enabling automated workflows, consistent deliverables, and enterprise-wide BIM standards enforcement. Assemble provides quantity takeoff validation while Design Collaboration ensures standards are maintained across disciplines.`;
      }
      else if (hasIDEATE) {
          score = 5;
          rationale = `Excellent standards maturity detected. The team is actively using specialized productivity tools (IDEATE by GRAITEC) alongside core BIM platforms. This indicates a focus on automation, consistent deliverables, and efficiency beyond out-of-the-box capabilities.`;
      }
      else if (hasModelMgmtBundle && bimLevel === 'High') {
          score = 4;
          rationale = `Strong BIM standards foundation with Model Management Bundle (${bimDays} days BIM usage). Design Collaboration and Model Coordination ensure cross-discipline consistency. Adding IDEATE productivity tools would automate repetitive tasks and further optimize deliverable quality.`;
      }
      else if (bimLevel === 'High') {
          score = 3;
          rationale = `High adoption of BIM authoring tools (${bimDays} days) suggests a defined environment. However, the absence of specialized productivity add-ons suggests the team may be performing repetitive tasks manually. The Autodesk Model Management Bundle with Assemble would provide quantity validation, and IDEATE tools would automate documentation tasks.`;
      }
      else if (bimLevel === 'Medium') {
          score = 3;
          rationale = `The organization is in a transition phase, with ${bimDays} days of BIM usage versus ${cadDays} days of CAD. While BIM standards likely exist, mixed adoption suggests they may not be rigorously enforced. The Model Management Bundle with Design Collaboration would enforce standards across teams.`;
      }
      else if (cadLevel === 'High') {
          score = 2;
          rationale = `There is a heavy reliance on AutoCAD (${cadDays} days) compared to BIM tools. Standards are likely limited to visual layer and plot styles rather than data-centric BIM standards. Transitioning to the Autodesk Model Management Bundle would enable automated validation and consistent deliverables.`;
      }
      else {
          score = 1;
          rationale = "Low usage of standardized design tools was detected. Deliverables are likely inconsistent across projects and users. The Autodesk Model Management Bundle provides enterprise-wide standards enforcement through Design Collaboration and Assemble for quantity validation.";
      }
      break;

    case "Support and Training":
      const strugglingUsers = _getLowUsage();
      
      if (strugglingUsers === 0) {
          score = 5;
          rationale = "Adoption rates are excellent, with almost no users showing low engagement on complex tools. This suggests effective onboarding and a continuous learning culture where staff are comfortable and productive with their software investments.";
      } else if (strugglingUsers < 5) {
          score = 4;
          rationale = `Overall adoption is good, but ${strugglingUsers} users are showing low usage on complex toolsets. This minor gap suggests that while most staff are enabled, a targeted intervention or "refresher" training for specific individuals could achieve 100% proficiency.`;
      } else if (strugglingUsers < 10) {
          score = 3;
          rationale = `Adoption gaps are evident, with ${strugglingUsers} users showing low usage on primary BIM/CAD tools. This indicates that a segment of the workforce may be struggling with the transition or lacking the specific skills needed to utilize the software effectively.`;
      } else if (strugglingUsers < 20) {
          score = 2;
          rationale = `There are significant adoption challenges, with ${strugglingUsers} users struggling to utilize complex software. This represents a substantial waste of license resources and suggests that current training programs are not meeting the needs of the wider team.`;
      } else {
          score = 1;
          rationale = `Critical skill gaps are likely present, with ${strugglingUsers} users showing minimal usage of complex software. This widespread lack of adoption points to a systemic issue with onboarding or training that requires a comprehensive skills assessment and education program.`;
      }
      break;

    case "Project Delivery":
      if (_hasUsage(['build', 'plangrid', 'takeoff'])) {
          score = 5;
          const days = _getDays(['build', 'plangrid', 'takeoff']);
          rationale = `An integrated construction lifecycle is active (${days} usage days), connecting design data directly to the field. This seamless handover process minimizes data loss and ensures that the field team is building from the most current information, closing the loop between office and jobsite.`;
      }
      else if (_hasUsage(['docs'])) {
          score = 2;
          const days = _getDays(['docs']);
          rationale = `Basic cloud document storage is in use (${days} days), allowing for file sharing. However, limited connectivity to field-specific tools means that construction administration likely relies on disjointed emails and downloaded PDFs, increasing the risk of building from outdated plans.`;
      }
      else {
          score = 1;
          rationale = "Traditional delivery methods appear to be the norm, with no integrated digital delivery tools detected. This high-friction workflow increases the risk of information loss during handover and makes tracking project status difficult.";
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
          description: "Foundational implementation service to establish your Common Data Environment (CDE). Includes folder structure setup, permission configuration, and basic training to move from file-based workflows to secure cloud storage.",
          shortDescription: "Establish secure cloud document management",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud']) || _hasUsage(['revit', 'civil']),
          type: "service",
          price: 3500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Vault Professional Up & Ready",
          description: "Expert-led implementation service designed to deploy Vault Professional quickly. Includes server configuration, lifecycle states, revision control, and user training for manufacturing and design teams.",
          shortDescription: "Complete Vault deployment and configuration",
          condition: _hasUsage(['inventor', 'autocad']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC FileSync",
          description: "Enterprise file synchronization between Autodesk Construction Cloud, BIM 360, Procore, SharePoint, OneDrive, and local servers. Automated backups, real-time bidirectional updates, and scheduled syncing eliminate version conflicts and ensure teams always work on current data.",
          shortDescription: "Multi-platform file synchronization",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud', 'revit', 'civil']),
          type: "product",
          price: 1800,
          scoreRange: [1, 4] as [number, number]
        },
        {
          text: "Vault Optimization Workshop",
          description: "A consultative review of your existing Vault implementation to identify workflow bottlenecks, optimize lifecycle states, and improve search/retrieval performance for faster project access.",
          shortDescription: "Optimize existing Vault workflows",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 4500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "GRAITEC PowerPack for Vault",
          description: "20+ productivity tools including file/folder property sync, automated job processing (IDW→PDF/DWG), custom watermarking, status change controls, and configuration reports. Automates repetitive admin tasks and improves data governance across engineering teams.",
          shortDescription: "Advanced Vault automation tools",
          condition: _hasUsage(['vault']),
          type: "product",
          price: 2400,
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "ACC Advanced Administration",
          description: "Training for BIM managers on advanced ACC features: custom attributes, automated workflows, API integrations, and enterprise-level permission management.",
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
          description: "Comprehensive instruction on model aggregation, basic clash detection, and viewpoint creation. Essential for teams beginning their coordination journey.",
          shortDescription: "Foundation for model coordination",
          condition: _hasUsage(['revit', 'civil']) && !_hasUsage(['navisworks']),
          type: "training",
          price: 1200,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "BIM Coordination Services",
          description: "GRAITEC provides dedicated BIM coordinators for your projects. Weekly clash detection, coordination meeting management, and issue tracking using Navisworks and ACC Build.",
          shortDescription: "Outsourced coordination expertise",
          condition: _hasUsage(['navisworks']) || _hasUsage(['revit', 'civil']),
          type: "service",
          price: 5000,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Navisworks Manage Advanced",
          description: "Advanced training covering 4D simulation, Clash Detective automation, search sets, and integration with issue tracking. For coordinators ready to optimize their workflow.",
          shortDescription: "Advanced clash detection techniques",
          condition: _hasUsage(['navisworks']),
          type: "training",
          price: 1500,
          scoreRange: [2, 3] as [number, number]
        },
        {
          text: "BIM Collaborate Pro Essentials",
          description: "In-depth training on real-time Revit cloud worksharing. Master central model management, package consumption, and communication workflows for multi-office collaboration.",
          shortDescription: "Enable real-time cloud worksharing",
          condition: _hasUsage(['revit', 'civil 3d']),
          type: "training",
          price: 1500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "Coordination Workflow Optimization",
          description: "Consultancy to streamline your existing coordination process. Includes clash grouping strategies, automated reporting, and integration with design authoring tools.",
          shortDescription: "Optimize coordination efficiency",
          condition: _hasUsage(['navisworks', 'collaborate']),
          type: "service",
          price: 3500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Bluebeam Essentials Training",
          description: "Training on digital markup, document comparison, and collaborative review workflows. Move from paper-based processes to efficient digital documentation and team coordination.",
          shortDescription: "Digital markup & collaboration fundamentals",
          condition: _hasUsage(['revit', 'civil', 'autocad']) && !_hasUsage(['bluebeam']),
          type: "training",
          price: 1200,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "ACC Build Implementation",
          description: "Implementation of Autodesk Build for field collaboration, RFI management, and quality workflows. Connects design coordination directly to construction activities.",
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
          description: "Comprehensive BIM implementation based on GRAITEC's BIMUp methodology. Configure templates, families, standards, and provide role-based training for production-ready environments.",
          shortDescription: "Complete BIM standards setup",
          condition: _hasUsage(['revit', 'civil']),
          type: "service",
          price: 8500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "CAD Standards Development",
          description: "Creation of standardized AutoCAD templates, layer schemes, and plot styles. Includes documentation and training to ensure consistent deliverables across all projects.",
          shortDescription: "Establish CAD standards library",
          condition: _hasUsage(['autocad']),
          type: "service",
          price: 4500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Revit Template Development",
          description: "Custom Revit template creation with project parameters, view templates, schedules, and annotation families aligned to your company standards and deliverable requirements.",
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
          text: "GRAITEC PowerPack for AutoCAD",
          description: "Productivity tools for AutoCAD workflows. • Enhanced batch plotting with preselection • Advanced file naming and output control • Improved connectivity with Inventor, SolidWorks, CATIA • Automated file reloading on external changes • Streamlined drawing production • Cross-platform collaboration tools",
          shortDescription: "AutoCAD productivity & batch tools",
          condition: _hasUsage(['autocad']),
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
          description: "Evaluate your team's current software proficiency levels with structured assessments. Identify knowledge gaps and create personalized learning paths for each user.",
          shortDescription: "Identify training needs across team",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks']),
          type: "service",
          price: 2500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Autodesk Essentials Training Bundle",
          description: "Foundational training package covering core Autodesk applications (AutoCAD, Revit, or Inventor). Half-day sessions with certified instructors and hands-on exercises.",
          shortDescription: "Core software fundamentals training",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil']),
          type: "training",
          price: 3500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "Custom Onboarding Program",
          description: "Structured onboarding for new hires covering company standards, file management, and software best practices. Reduce ramp-up time and ensure productivity from week one.",
          shortDescription: "Tailored new hire training",
          condition: _getLowUsage() > 5,
          type: "service",
          price: 2500,
          scoreRange: [1, 3] as [number, number]
        },
        {
          text: "Role-Based Advanced Training",
          description: "Specialized training tracks for different roles: BIM Coordinators, Project Managers, Designers. Content tailored to actual job responsibilities and workflows.",
          shortDescription: "Training aligned to job roles",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks']),
          type: "training",
          price: 4000,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "GRAITEC ASA Premium Support",
          description: "Priority access to GRAITEC's expert application engineers. Includes case management, remote assistance, proactive health checks, guaranteed response times, and real-time training up to 15 minutes with an industry expert.",
          shortDescription: "Priority technical support",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil', 'navisworks', 'vault', 'advance']),
          type: "service",
          price: 149 * Math.max(data.subscriptions.totalAssets || 1, 10),
          scoreRange: [1, 5] as [number, number]
        },
        {
          text: "Autodesk Certification Prep",
          description: "Preparation courses for Autodesk Certified Professional (ACP) exams. Includes practice tests, study materials, and instructor-led review sessions.",
          shortDescription: "Prepare for professional certification",
          condition: _hasUsage(['revit', 'autocad', 'inventor', 'civil']),
          type: "training",
          price: 1800,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Continuous Learning Program",
          description: "Annual training subscription with quarterly sessions, new feature updates, and access to GRAITEC's learning management system with on-demand content.",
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
          description: "Review your current project delivery workflows to identify digitization opportunities. Includes recommendations for tools, processes, and training investments.",
          shortDescription: "Evaluate delivery modernization",
          condition: _hasUsage(['revit', 'civil', 'autocad', 'navisworks']),
          type: "service",
          price: 2500,
          scoreRange: [1, 2] as [number, number]
        },
        {
          text: "GRAITEC Advance Workshop",
          description: "Manufacturing execution system (MES) for rebar, steel, and precast fabrication. BIM import, production monitoring, CNC output, and stock optimization.",
          shortDescription: "Fabrication workflow automation",
          condition: _hasUsage(['advance steel', 'revit']),
          type: "product",
          price: 5500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "BIM Execution Plan Workshop",
          description: "Collaborative workshop to define BIM standards and project delivery requirements. Create a robust BEP with roles, LOD requirements, and exchange formats.",
          shortDescription: "Define project BIM standards",
          condition: _hasUsage(['revit', 'civil 3d']),
          type: "service",
          price: 3500,
          scoreRange: [2, 4] as [number, number]
        },
        {
          text: "ACC Build Field Deployment",
          description: "Full implementation of Autodesk Build for field teams. Includes mobile setup, RFI workflows, quality checklists, and safety management configuration.",
          shortDescription: "Connected field operations",
          condition: _hasUsage(['construction cloud', 'bim 360']),
          type: "service",
          price: 7500,
          scoreRange: [3, 5] as [number, number]
        },
        {
          text: "Digital Twin Strategy",
          description: "Consultancy to develop your digital twin roadmap. Connect design data to operations, facilities management, and asset lifecycle tracking.",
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

export interface M2SAssignment {
  user: string;
  email: string;
  daysUsed: number;
  costShare: number;
  isFlexCandidate: boolean;
}

const M2S_PRODUCT_MATCHERS: Record<string, (productName: string) => boolean> = {
  "AutoCAD": (p) => {
    const lower = p.toLowerCase();
    return lower.includes('autocad') && !lower.includes('civil') && !lower.includes('map 3d') && !lower.includes('architecture') && !lower.includes('electrical') && !lower.includes('mechanical');
  },
  "Civil 3D": (p) => p.toLowerCase().includes('civil 3d') || p.toLowerCase().includes('civil3d'),
  "Map 3D": (p) => p.toLowerCase().includes('map 3d') || p.toLowerCase().includes('map3d'),
  "Revit": (p) => p.toLowerCase().includes('revit'),
  "Inventor": (p) => p.toLowerCase().includes('inventor'),
  "AEC Collection": (p) => {
    const lower = p.toLowerCase();
    return lower.includes('aec') && lower.includes('collection');
  },
  "PDMC Collection": (p) => {
    const lower = p.toLowerCase();
    return (lower.includes('pdmc') || lower.includes('product design') || lower.includes('manufacturing')) && lower.includes('collection');
  }
};

export function buildM2SAssignments(
  totalDaysByUserProduct: Record<string, Record<string, { days: number, lastDate: string | null }>>,
  flexCandidates: { email: string }[],
  selectedProduct: string,
  numSeats: number,
  pricePerProduct: number
): M2SAssignment[] {
  if (numSeats <= 0 || !selectedProduct) return [];

  const flexEmails = new Set(flexCandidates.map(c => c.email.toLowerCase()));
  
  const matcher = M2S_PRODUCT_MATCHERS[selectedProduct];
  if (!matcher) return [];
  
  const usersForProduct: { user: string; email: string; days: number }[] = [];
  
  Object.entries(totalDaysByUserProduct).forEach(([userEmail, products]) => {
    Object.entries(products).forEach(([productName, usage]) => {
      if (matcher(productName)) {
        const existing = usersForProduct.find(u => u.email === userEmail);
        if (existing) {
          existing.days += usage.days;
        } else {
          const userName = userEmail.split('@')[0];
          usersForProduct.push({
            user: userName.charAt(0).toUpperCase() + userName.slice(1),
            email: userEmail,
            days: usage.days
          });
        }
      }
    });
  });
  
  usersForProduct.sort((a, b) => b.days - a.days);
  
  const topUsers = usersForProduct.slice(0, numSeats);
  
  const totalCost = numSeats * pricePerProduct;
  const costPerSeat = numSeats > 0 ? totalCost / numSeats : 0;
  
  return topUsers.map(u => ({
    user: u.user,
    email: u.email,
    daysUsed: u.days,
    costShare: costPerSeat,
    isFlexCandidate: flexEmails.has(u.email.toLowerCase())
  }));
}
