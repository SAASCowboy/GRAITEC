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
          rationale = `Advanced CDE adoption (${days} days detected) enabling secure, centralized model management.`;
      }
      else if (_hasUsage(['vault', 'docs'])) {
          score = 3;
          const days = _getDays(['vault', 'docs']);
          rationale = `Basic data management detected (${days} days), but opportunities exist for deeper cloud integration.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `File-based workflows detected across ${days} days of usage. Risk of data loss and version control issues.`;
      }
      else {
          score = 1;
          rationale = "No centralized data management detected. High risk to data integrity.";
      }
      break;

    case "Collaboration & Coordination":
      if (_hasUsage(['collaborate pro', 'bim 360 design'])) {
          score = 5;
          const days = _getDays(['collaborate pro', 'bim 360 design']);
          rationale = `Real-time cloud worksharing active (${days} days). High team alignment and efficiency.`;
      }
      else if (_hasUsage(['collaborate', 'bim 360 coordinate'])) {
          score = 4;
          const days = _getDays(['collaborate', 'bim 360 coordinate']);
          rationale = `Cloud coordination active (${days} days), but potential to upgrade to full design collaboration.`;
      }
      else if (_hasUsage(['navisworks manage'])) {
          score = 3;
          const days = _getDays(['navisworks manage']);
          rationale = `Clash detection active with Navisworks (${days} days), but likely disconnected from real-time design.`;
      }
      else if (_hasUsage(['navisworks'])) {
          score = 2;
          const days = _getDays(['navisworks']);
          rationale = `Basic review tools used (${days} days). Limited multidisciplinary coordination.`;
      }
      else if (_hasUsage(['revit', 'civil 3d'])) {
          score = 2;
          const days = _getDays(['revit', 'civil 3d']);
          rationale = `Siloed design work (${days} days detected). High risk of field clashes and rework.`;
      }
      else {
          score = 1;
          rationale = "No coordination tools detected. High risk of errors.";
      }
      break;

    case "BIM Productivity & Standards":
      const bimLevel = _getUsageLevel(['revit', 'civil 3d']);
      const cadLevel = _getUsageLevel(['autocad']);
      const bimDays = _getDays(['revit', 'civil 3d']);
      const cadDays = _getDays(['autocad']);
      
      if (bimLevel === 'High') {
          score = 5;
          rationale = `High BIM adoption (${bimDays} days) suggests mature template and family standardization.`;
      }
      else if (bimLevel === 'Medium') {
          score = 3;
          rationale = `Transitioning to BIM (${bimDays} days vs ${cadDays} CAD days). Standards likely exist but may need enforcement.`;
      }
      else if (cadLevel === 'High') {
          score = 2;
          rationale = `Heavy AutoCAD reliance (${cadDays} days). Standards likely limited to layer/plot styles.`;
      }
      else {
          score = 1;
          rationale = "Low standardized tool usage detected. Inconsistent deliverables likely.";
      }
      break;

    case "Support, Training and Onboarding":
      const strugglingUsers = _getLowUsage();
      
      if (strugglingUsers === 0) {
          score = 5;
          rationale = "High adoption rates. Few users showing low usage on complex tools.";
      } else if (strugglingUsers < 5) {
          score = 4;
          rationale = `Good adoption, but ${strugglingUsers} users show low usage on complex tools. Targeted training recommended.`;
      } else if (strugglingUsers < 10) {
          score = 3;
          rationale = `Adoption gaps detected. ${strugglingUsers} users have low usage on complex BIM/CAD tools.`;
      } else if (strugglingUsers < 20) {
          score = 2;
          rationale = `Significant adoption challenges. ${strugglingUsers} users struggling with complex toolsets.`;
      } else {
          score = 1;
          rationale = `Critical skill gaps likely. ${strugglingUsers} users showing minimal usage of complex software investments.`;
      }
      break;

    case "Project Delivery":
      if (_hasUsage(['build', 'plangrid', 'takeoff'])) {
          score = 5;
          const days = _getDays(['build', 'plangrid', 'takeoff']);
          rationale = `Integrated construction lifecycle (${days} days detected). Seamless handover.`;
      }
      else if (_hasUsage(['bluebeam'])) {
          score = 3;
          const days = _getDays(['bluebeam']);
          rationale = `Digital markup workflow active (${days} days). Gap to field data.`;
      }
      else if (_hasUsage(['docs'])) {
          score = 2;
          const days = _getDays(['docs']);
          rationale = `Basic cloud document storage (${days} days). Limited field connectivity.`;
      }
      else {
          score = 1;
          rationale = "Traditional delivery methods. High risk of information loss.";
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
          description: "Enhance Vault with 20+ productivity tools",
          condition: _hasUsage(['vault']),
          type: "service",
          price: 2400
        },
        {
          text: "Graitec FileSync for ACC",
          description: "Seamlessly sync local files to cloud",
          condition: _hasUsage(['docs', 'bim 360', 'construction cloud']),
          type: "service",
          price: 1800
        },
        {
          text: "Vault Professional Up and Ready",
          description: "Expert configuration and implementation",
          condition: _hasUsage(['inventor', 'autocad']) && !_hasUsage(['vault']),
          type: "service",
          price: 8500
        },
        {
          text: "Autodesk Docs Essentials",
          description: "Fundamental training for cloud collaboration",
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
          description: "Master real-time cloud worksharing",
          condition: _hasUsage(['revit', 'civil 3d']) && !_hasUsage(['collaborate']),
          type: "training",
          price: 1500
        },
        {
          text: "Navisworks Manage Essentials",
          description: "Learn clash detection and coordination",
          condition: _hasUsage(['revit', 'autocad']) && !_hasUsage(['navisworks']),
          type: "training",
          price: 1000
        }
      ]
    },
    {
      title: "BIM Productivity & Standards",
      recommendations: [
        {
          text: "IDEATE Software Bundle",
          description: "Data management and auditing tools",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 2200
        },
        {
          text: "Graitec PowerPack for Advance Steel",
          description: "Accelerate modeling and detailing",
          condition: _hasUsage(['advance steel']),
          type: "service",
          price: 1200
        },
        {
          text: "Graitec PowerPack for Inventor",
          description: "Productivity add-ons for design automation",
          condition: _hasUsage(['inventor']),
          type: "service",
          price: 1200
        },
        {
          text: "Graitec Advanced Design",
          description: "FEM Structural Analysis solution",
          condition: _hasUsage(['robot', 'revit']),
          type: "service",
          price: 3500
        },
        {
          text: "Revit Template Creation Services",
          description: "Custom template development for consistency",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 13500
        }
      ]
    },
    {
      title: "Support, Training and Onboarding",
      recommendations: [
        {
          text: "IDEATE for Revit Training",
          description: "Deep dive into data management workflows",
          condition: _hasUsage(['revit']),
          type: "training",
          price: 1500
        },
        {
          text: "Custom Onboarding Session",
          description: "Tailored adoption strategy for new users",
          condition: _getLowUsage() > 0,
          type: "service",
          price: 2500
        },
        {
          text: "Inventor Professional Productivity",
          description: "Advanced modeling techniques and automation",
          condition: _hasUsage(['inventor']),
          type: "training",
          price: 3000
        },
        {
          text: "ASA Support",
          description: "Advanced Support Calculation",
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
          description: "Automated metal framing for Revit",
          condition: _hasUsage(['revit']),
          type: "service",
          price: 3900
        },
        {
          text: "BIM Execution Plan Workshop",
          description: "Define standards and project goals",
          condition: _getUsageLevel(['revit', 'civil 3d']) === 'High',
          type: "service",
          price: 2500
        }
      ]
    }
  ];
};
