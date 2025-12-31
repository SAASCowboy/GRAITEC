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
      if (_hasUsage(['vault professional', 'construction cloud', 'bim 360'])) {
          score = 5;
          const days = _getDays(['vault professional', 'construction cloud', 'bim 360']);
          rationale = `Advanced CDE adoption detected with ${days} days of usage across the team. This indicates a high level of maturity in handling secure, centralized model management, ensuring data integrity and facilitating sophisticated cloud-based workflows. The organization is effectively leveraging premium data environments to mitigate risk and streamline project delivery.`;
      }
      else if (_hasUsage(['vault', 'docs'])) {
          score = 3;
          const days = _getDays(['vault', 'docs']);
          rationale = `Basic data management tools are in use (${days} total usage days), providing a fundamental layer of security. However, there are significant opportunities to deepen cloud integration and automation. Moving beyond basic file storage to a fully managed Common Data Environment (CDE) would further reduce version control errors and enhance cross-team accessibility.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Workflows appear primarily file-based despite ${days} days of complex design tool usage. This reliance on local or network-based file storage introduces high risks regarding data loss, version conflicts, and overwrites. Implementing a structured data management solution is a critical next step to secure intellectual property.`;
      }
      else {
          score = 1;
          rationale = "No centralized data management system was detected in the usage patterns. This presents a critical risk to data integrity and project continuity. Immediate action is recommended to establish a basic secure repository for all project data.";
      }
      break;

    case "Collaboration & Coordination":
      if (_hasUsage(['collaborate pro', 'bim 360 design'])) {
          score = 5;
          const days = _getDays(['collaborate pro', 'bim 360 design']);
          rationale = `Real-time cloud worksharing is actively used (${days} days), demonstrating a mature collaborative environment. The team is effectively breaking down silos between disciplines, enabling simultaneous co-authoring and reducing coordination latency. This high level of alignment minimizes rework and accelerates project timelines.`;
      }
      else if (_hasUsage(['collaborate', 'bim 360 coordinate'])) {
          score = 4;
          const days = _getDays(['collaborate', 'bim 360 coordinate']);
          rationale = `Cloud coordination is active with ${days} days of usage, showing a strong commitment to issue resolution. While the team is managing clashes effectively, there is potential to upgrade to full design collaboration (Pro) to enable real-time co-authoring, further closing the gap between design updates and coordination review.`;
      }
      else if (_hasUsage(['navisworks manage'])) {
          score = 3;
          const days = _getDays(['navisworks manage']);
          rationale = `Clash detection is being performed using Navisworks (${days} days), indicating a defined quality control process. However, this workflow appears disconnected from the real-time design environment, likely leading to longer iteration cycles between clash identification and resolution.`;
      }
      else if (_hasUsage(['navisworks'])) {
          score = 2;
          const days = _getDays(['navisworks']);
          rationale = `Basic model review tools are being used (${days} days), but multidisciplinary coordination appears limited. The absence of advanced clash detection or cloud-based issue tracking suggests that coordination is manual and reactive, increasing the risk of field conflicts.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Design work is happening in silos (${days} days detected) without evidence of integrated coordination tools. This lack of visibility between disciplines creates a high risk of significant rework and clashes being discovered late in the construction documentation phase or on-site.`;
      }
      else {
          score = 1;
          rationale = "No specialized coordination tools were detected. The project is at high risk for inter-disciplinary errors and spatial conflicts, which can lead to costly change orders during construction.";
      }
      break;

    case "CAD/BIM Standards":
      const bimLevel = _getUsageLevel(['revit', 'civil 3d']);
      const cadLevel = _getUsageLevel(['autocad']);
      const bimDays = _getDays(['revit', 'civil 3d']);
      const cadDays = _getDays(['autocad']);
      const hasPowerPack = _hasUsage(['powerpack', 'graitec']); // Placeholder for detection

      if (hasPowerPack) {
          score = 5;
          rationale = `Excellent standards maturity detected. The team is actively using specialized productivity tools (GRAITEC PowerPack) alongside core BIM platforms. This indicates a focus on automation, consistent deliverables, and efficiency beyond out-of-the-box capabilities.`;
      }
      else if (bimLevel === 'High') {
          score = 3;
          rationale = `High adoption of BIM authoring tools (${bimDays} days) suggests a defined environment. However, the absence of specialized productivity add-ons suggests the team may be performing repetitive tasks manually. Implementing automation tools (like PowerPack) would elevate this to a refined, optimized workflow.`;
      }
      else if (bimLevel === 'Medium') {
          score = 3;
          rationale = `The organization is in a transition phase, with ${bimDays} days of BIM usage versus ${cadDays} days of CAD. While BIM standards likely exist, mixed adoption suggests they may not be rigorously enforced. Focusing on standardization and 'Up & Ready' implementation services could accelerate the full transition.`;
      }
      else if (cadLevel === 'High') {
          score = 2;
          rationale = `There is a heavy reliance on AutoCAD (${cadDays} days) compared to BIM tools. Standards are likely limited to visual layer and plot styles rather than data-centric BIM standards. This limits the ability to automate schedules, tagging, and other documentation tasks.`;
      }
      else {
          score = 1;
          rationale = "Low usage of standardized design tools was detected. Deliverables are likely inconsistent across projects and users, leading to brand dilution and inefficient production workflows.";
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
      else if (_hasUsage(['bluebeam'])) {
          score = 3;
          const days = _getDays(['bluebeam']);
          rationale = `Digital markup and review workflows are established (${days} usage days), moving away from paper. However, there is a gap between these static markups and connected field data. Integrating these reviews into a cloud-based issue tracking system would streamline the punch list and handover process.`;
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

export const getOptimizerRecommendations = (data: AnalysisResult) => {
  const usageMap = data.usage.totalDaysByProduct;
  const _hasUsage = (kw: string[]) => hasUsage(usageMap, kw);
  const _getUsageLevel = (kw: string[]) => getUsageLevel(usageMap, kw);
  const _getLowUsage = () => getLowUsageOnComplexProductsCount(data);

  return [
    {
      title: "Model Management",
      recommendations: [
        {
          text: "Graitec PowerPack for Vault",
          description: "A comprehensive add-on for Autodesk Vault that automates repetitive tasks, enhances data security, and improves search capabilities. Features include advanced watermarking, status-based restrictions, and batch export tools to save hours of manual administration time.",
          shortDescription: "Enhance Vault with 20+ productivity tools",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 2400
        },
        {
          text: "Graitec FileSync for ACC",
          description: "A robust synchronization solution that bridges the gap between local servers and the Autodesk Construction Cloud. It ensures that your project teams always have access to the latest files regardless of their location, eliminating version conflicts and manual uploads.",
          shortDescription: "Seamlessly sync local files to cloud",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud']),
          type: "service",
          price: 1800
        },
        {
          text: "Vault Professional Up and Ready",
          description: "An expert-led implementation service designed to get your team up and running with Vault Professional quickly. Includes server configuration, workflow definition, lifecycle state setup, and user training to ensure a successful deployment from day one.",
          shortDescription: "Expert configuration and implementation",
          condition: _hasUsage(['inventor', 'autocad']) && !_hasUsage(['vault']),
          type: "service",
          price: 8500
        },
        {
          text: "Autodesk Docs Essentials",
          description: "A fundamental training course covering the core capabilities of Autodesk Docs. Your team will learn how to manage permissions, conduct design reviews, control document versions, and utilize mobile access, establishing a solid foundation for cloud collaboration.",
          shortDescription: "Fundamental training for cloud collaboration",
          condition: !_hasUsage(['docs', 'bim 360', 'construction cloud']),
          type: "training",
          price: 1000
        }
      ]
    },
    {
      title: "Collaboration & Coordination",
      recommendations: [
        {
          text: "BIM Collaborate Pro Essentials",
          description: "In-depth training on real-time Revit cloud worksharing. Topics include central model management, package consumption, timeline visualization, and communication workflows, empowering your team to co-author models seamlessly across different locations.",
          shortDescription: "Master real-time cloud worksharing",
          condition: _hasUsage(['revit', 'civil 3d']) && !_hasUsage(['collaborate']),
          type: "training",
          price: 1500
        },
        {
          text: "Navisworks Manage Essentials",
          description: "Comprehensive instruction on 4D simulation and clash detection. Learn to aggregate models, run interference checks, group clashes, and generate reports. This training is essential for coordinators responsible for validating constructability before construction begins.",
          shortDescription: "Learn clash detection and coordination",
          condition: _hasUsage(['revit', 'autocad']) && !_hasUsage(['navisworks']),
          type: "training",
          price: 1000
        }
      ]
    },
    {
      title: "CAD/BIM Standards",
      recommendations: [
        {
          text: "GRAITEC PowerPack for Revit",
          description: "An essential productivity plugin offering 80+ tools for architecture, engineering, and construction. Key features include the Family Manager for standardizing content, Link to Excel for data management, and automated numbering tools. It drastically reduces repetitive tasks and ensures compliance with company standards.",
          shortDescription: "80+ productivity tools for Revit",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 900
        },
        {
          text: "GRAITEC PowerPack for Advance Steel",
          description: "Extends Advance Steel with specialized connections, cold-rolled detailing tools, and automated drawing generation. It fills the gaps in out-of-the-box functionality to speed up the detailing and fabrication workflow.",
          shortDescription: "Accelerate modeling and detailing",
          condition: _hasUsage(['advance steel']),
          type: "service",
          price: 1200
        },
        {
          text: "GRAITEC PowerPack for Inventor",
          description: "A productivity toolkit for Inventor users that accelerates design with tools for geometry simplification, batch export, and BOM management. It streamlines the transition from design to manufacturing, reducing clicks and potential errors.",
          shortDescription: "Productivity add-ons for design automation",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 1200
        },
        {
          text: "GRAITEC PowerPack for Vault",
          description: "Enhances Vault data management with tools for watermarking, PDF export, and status restrictions. It ensures that the right data is available to the right people, improving overall data governance and standard compliance.",
          shortDescription: "Advanced data management tools",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 2400
        },
        {
          text: "BIMUp 'Up & Ready' Implementation",
          description: "A comprehensive implementation service based on GRAITEC's BIMUp methodology. We configure your templates, families, and standards to ensure your team starts with a production-ready environment. Includes role-based training to ensure rapid adoption.",
          shortDescription: "Complete BIM implementation service",
          condition: _getUsageLevel(['revit', 'civil 3d']) !== 'High',
          type: "service",
          price: 8500
        },
        {
          text: "IDEATE Software Bundle",
          description: "A premium suite of Revit plugins (BIMLink, Explorer, Sticky, Apps, StyleManager) for advanced data auditing. Perfect for BIM Managers needing deep control over model data quality and standards enforcement.",
          shortDescription: "Advanced model auditing and data tools",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 2200
        }
      ]
    },
    {
      title: "Support and Training",
      recommendations: [
        {
          text: "IDEATE for Revit Training",
          description: "Specialized training focused on mastering the IDEATE software suite. Users will learn advanced workflows for model auditing, data editing, and warning management, transforming them into BIM power users capable of maintaining pristine model health.",
          shortDescription: "Deep dive into data management workflows",
          condition: _hasUsage(['revit']),
          type: "training",
          price: 1500
        },
        {
          text: "Custom Onboarding Session",
          description: "A structured onboarding program developed specifically for your new hires. We cover your company standards, file management protocols, and core software best practices to reduce the ramp-up time and ensure new team members are productive from week one.",
          shortDescription: "Tailored adoption strategy for new users",
          condition: _getLowUsage() > 0,
          type: "service",
          price: 2500
        },
        {
          text: "Inventor Professional Productivity",
          description: "Advanced training for experienced Inventor users focusing on iLogic automation, model based definition (MBD), and large assembly management. This course is designed to unlock the full potential of the software for complex mechanical design.",
          shortDescription: "Advanced modeling techniques and automation",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 3000
        },
        {
          text: "ASA Support",
          description: "Premium technical support providing priority access to GRAITEC's expert application engineers. Includes case management, remote desktop assistance, and proactive health checks to minimize downtime and resolve complex software issues quickly.",
          shortDescription: "Advanced Support Calculation",
          condition: true,
          type: "service",
          price: 149 * (data.subscriptions.totalAssets || 0)
        }
      ]
    },
    {
      title: "Project Delivery",
      recommendations: [
        {
          text: "Strucsoft MWF Pro Metal",
          description: "The industry-standard Revit add-on for automating light gauge steel framing. It automates the creation of wall, floor, and roof framing, generates shop drawings, and produces CNC data, bridging the gap between design and fabrication.",
          shortDescription: "Automated metal framing for Revit",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 3900
        },
        {
          text: "BIM Execution Plan Workshop",
          description: "A collaborative workshop to define and document your BIM standards and project delivery requirements. We help you create a robust BIM Execution Plan (BEP) that clarifies roles, Level of Development (LOD), and exchange formats to align all stakeholders.",
          shortDescription: "Define standards and project goals",
          condition: _getUsageLevel(['revit', 'civil 3d']) === 'High',
          type: "service",
          price: 2500
        }
      ]
    }
  ];
};
