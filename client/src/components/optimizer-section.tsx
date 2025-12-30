import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useEffect } from "react";
import { 
  Briefcase, 
  Database, 
  Users, 
  Layers, 
  MonitorPlay,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  AlertTriangle,
  GraduationCap
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";

interface OptimizerSectionProps {
  data: AnalysisResult;
  onCostChange?: (cost: number) => void;
}

export function OptimizerSection({ data, onCostChange }: OptimizerSectionProps) {
  const usageMap = data.usage.totalDaysByProduct;
  const usageKeys = Object.keys(usageMap).map(k => k.toLowerCase());
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());

  // Helper to check usage
  const hasUsage = (keywords: string[]) => {
    return usageKeys.some(key => keywords.some(kw => key.includes(kw)));
  };

  const getUsageLevel = (keywords: string[]) => {
    const totalDays = usageKeys
      .filter(key => keywords.some(kw => key.includes(kw)))
      .reduce((sum, key) => sum + (usageMap[Object.keys(usageMap).find(k => k.toLowerCase() === key) || ''] || 0), 0);
    
    if (totalDays > 100) return "High";
    if (totalDays > 20) return "Medium";
    if (totalDays > 0) return "Low";
    return "None";
  };

  const getDays = (keywords: string[]) => {
    return usageKeys
      .filter(key => keywords.some(kw => key.includes(kw)))
      .reduce((sum, key) => sum + (usageMap[Object.keys(usageMap).find(k => k.toLowerCase() === key) || ''] || 0), 0);
  };

  // Helper for "Support, Training and Onboarding" scoring
  const getLowUsageOnComplexProductsCount = () => {
    const complexKeywords = ['revit', 'civil 3d', 'inventor', 'infraworks', 'navisworks', '3ds max'];
    
    // Filter flexCandidates (which are low usage users < 84 days) for complex products
    return data.usage.flexCandidates.filter(candidate => {
      const productLower = candidate.product.toLowerCase();
      return complexKeywords.some(kw => productLower.includes(kw));
    }).length;
  };

  // Scoring Logic Helper
  const calculateScore = (sectionTitle: string): { score: number; label: string; color: string; rationale: string } => {
    let score = 1;
    let rationale = "";

    switch (sectionTitle) {
      case "Model Management":
        // Level 1: No management
        // Level 3: Basic Docs/Vault Basic
        // Level 5: ACC / Vault Pro
        if (hasUsage(['vault professional', 'construction cloud', 'bim 360'])) {
            score = 5;
            const days = getDays(['vault professional', 'construction cloud', 'bim 360']);
            rationale = `Advanced CDE adoption (${days} days detected) enabling secure, centralized model management.`;
        }
        else if (hasUsage(['vault', 'docs'])) {
            score = 3;
            const days = getDays(['vault', 'docs']);
            rationale = `Basic data management detected (${days} days), but opportunities exist for deeper cloud integration.`;
        }
        else if (hasUsage(['revit', 'civil 3d'])) {
            score = 2;
            const days = getDays(['revit', 'civil 3d']);
            rationale = `File-based workflows detected across ${days} days of usage. Risk of data loss and version control issues.`;
        }
        else {
            score = 1;
            rationale = "No centralized data management detected. High risk to data integrity.";
        }
        break;

      case "Collaboration & Coordination":
        // Level 1: 2D
        // Level 3: Navisworks
        // Level 5: BIM Collaborate Pro
        if (hasUsage(['collaborate pro', 'bim 360 design'])) {
            score = 5;
            const days = getDays(['collaborate pro', 'bim 360 design']);
            rationale = `Real-time cloud worksharing active (${days} days). High team alignment and efficiency.`;
        }
        else if (hasUsage(['collaborate', 'bim 360 coordinate'])) {
            score = 4;
            const days = getDays(['collaborate', 'bim 360 coordinate']);
            rationale = `Cloud coordination active (${days} days), but potential to upgrade to full design collaboration.`;
        }
        else if (hasUsage(['navisworks manage'])) {
            score = 3;
            const days = getDays(['navisworks manage']);
            rationale = `Clash detection active with Navisworks (${days} days), but likely disconnected from real-time design.`;
        }
        else if (hasUsage(['navisworks'])) {
            score = 2;
            const days = getDays(['navisworks']);
            rationale = `Basic review tools used (${days} days). Limited multidisciplinary coordination.`;
        }
        else if (hasUsage(['revit', 'civil 3d'])) {
            score = 2;
            const days = getDays(['revit', 'civil 3d']);
            rationale = `Siloed design work (${days} days detected). High risk of field clashes and rework.`;
        }
        else {
            score = 1;
            rationale = "No coordination tools detected. High risk of errors.";
        }
        break;

      case "BIM Productivity & Standards":
        // Proxy: High usage of BIM tools implies better standards than just CAD
        // Score 1: Only AutoCAD
        // Score 3: Mixed BIM/CAD
        // Score 5: High BIM Adoption
        const bimLevel = getUsageLevel(['revit', 'civil 3d']);
        const cadLevel = getUsageLevel(['autocad']);
        const bimDays = getDays(['revit', 'civil 3d']);
        const cadDays = getDays(['autocad']);
        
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
        // Analyze based on users that are infrequently using products and complexity of products used
        // Low usage on complex products = Needs Training/Support = Low Score
        const strugglingUsers = getLowUsageOnComplexProductsCount();
        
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
        // Level 1: Basic
        // Level 3: Digital Delivery (Bluebeam)
        // Level 5: Integrated Field/Build
        if (hasUsage(['build', 'plangrid', 'takeoff'])) {
            score = 5;
            const days = getDays(['build', 'plangrid', 'takeoff']);
            rationale = `Integrated construction lifecycle (${days} days detected). Seamless handover.`;
        }
        else if (hasUsage(['bluebeam'])) {
            score = 3;
            const days = getDays(['bluebeam']);
            rationale = `Digital markup workflow active (${days} days). Gap to field data.`;
        }
        else if (hasUsage(['docs'])) {
            score = 2;
            const days = getDays(['docs']);
            rationale = `Basic cloud document storage (${days} days). Limited field connectivity.`;
        }
        else {
            score = 1;
            rationale = "Traditional delivery methods. High risk of information loss.";
        }
        break;
    }

    // Map score to Label & Color
    let label = "High Risk";
    let color = "text-red-500";
    
    if (score === 2) { label = "Lagging"; color = "text-orange-500"; }
    if (score === 3) { label = "Defined"; color = "text-yellow-500"; }
    if (score === 4) { label = "Managed"; color = "text-blue-500"; }
    if (score === 5) { label = "Innovative"; color = "text-emerald-500"; }

    return { score, label, color, rationale };
  };

  const sections = [
    {
      title: "Model Management",
      icon: Database,
      description: "Data integrity, security, and access control",
      status: hasUsage(['vault', 'docs', 'construction cloud']) ? "Active" : "Opportunity",
      recommendations: [
        {
          text: "Graitec PowerPack for Vault",
          description: "Enhance Vault with 20+ productivity tools",
          condition: hasUsage(['vault']),
          type: "service",
          price: 2400
        },
        {
          text: "Graitec FileSync for ACC",
          description: "Seamlessly sync local files to cloud",
          condition: hasUsage(['docs', 'bim 360', 'construction cloud']),
          type: "service",
          price: 1800
        },
        {
          text: "Vault Professional Up and Ready",
          description: "Expert configuration and implementation",
          condition: hasUsage(['inventor', 'autocad']) && !hasUsage(['vault']),
          type: "service",
          price: 8500
        },
        {
          text: "Autodesk Docs Essentials",
          description: "Fundamental training for cloud collaboration",
          condition: !hasUsage(['docs', 'bim 360', 'construction cloud']),
          type: "training",
          price: 1000
        }
      ]
    },
    {
      title: "Collaboration & Coordination",
      icon: Users,
      description: "Team alignment and issue resolution",
      status: hasUsage(['collaborate', 'navisworks']) ? "Active" : "Opportunity",
      recommendations: [
        {
          text: "BIM Collaborate Pro Essentials",
          description: "Master real-time cloud worksharing",
          condition: hasUsage(['revit', 'civil 3d']) && !hasUsage(['collaborate']),
          type: "training",
          price: 1500
        },
        {
          text: "Navisworks Manage Essentials",
          description: "Learn clash detection and coordination",
          condition: hasUsage(['revit', 'autocad']) && !hasUsage(['navisworks']),
          type: "training",
          price: 1000
        }
      ]
    },
    {
      title: "BIM Productivity & Standards",
      icon: Layers,
      description: "Template standardization and quality control",
      status: "Review Needed", // Always relevant
      recommendations: [
        {
          text: "IDEATE Software Bundle",
          description: "Data management and auditing tools",
          condition: hasUsage(['revit']),
          type: "service",
          price: 2200
        },
        {
          text: "Graitec PowerPack for Advance Steel",
          description: "Accelerate modeling and detailing",
          condition: hasUsage(['advance steel']),
          type: "service",
          price: 1200
        },
        {
          text: "Graitec PowerPack for Inventor",
          description: "Productivity add-ons for design automation",
          condition: hasUsage(['inventor']),
          type: "service",
          price: 1200
        },
        {
          text: "Graitec Advanced Design",
          description: "FEM Structural Analysis solution",
          condition: hasUsage(['robot', 'revit']),
          type: "service",
          price: 3500
        },
        {
          text: "Revit Template Creation Services",
          description: "Custom template development for consistency",
          condition: hasUsage(['revit']),
          type: "service",
          price: 13500
        }
      ]
    },
    {
      title: "Support, Training and Onboarding",
      icon: GraduationCap,
      description: "Skill development and user adoption",
      status: getLowUsageOnComplexProductsCount() > 5 ? "Priority" : "Active",
      recommendations: [
        {
          text: "IDEATE for Revit Training",
          description: "Deep dive into data management workflows",
          condition: hasUsage(['revit']),
          type: "training",
          price: 1500
        },
        {
          text: "Custom Onboarding Session",
          description: "Tailored adoption strategy for new users",
          condition: getLowUsageOnComplexProductsCount() > 0,
          type: "service",
          price: 2500
        },
        {
          text: "Inventor Professional Productivity",
          description: "Advanced modeling techniques and automation",
          condition: hasUsage(['inventor']),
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
      icon: Briefcase,
      description: "Documentation, plotting, and handover",
      status: "Active",
      recommendations: [
        {
          text: "Strucsoft MWF Pro Metal",
          description: "Automated metal framing for Revit",
          condition: hasUsage(['revit']),
          type: "service",
          price: 3900
        },
        {
          text: "BIM Execution Plan Workshop",
          description: "Define standards and project goals",
          condition: getUsageLevel(['revit', 'civil 3d']) === 'High',
          type: "service",
          price: 2500
        }
      ]
    }
  ];

  const toggleService = (serviceText: string, price: number) => {
    const newSelected = new Set(selectedServices);
    if (newSelected.has(serviceText)) {
      newSelected.delete(serviceText);
    } else {
      newSelected.add(serviceText);
    }
    setSelectedServices(newSelected);
  };

  useEffect(() => {
    let total = 0;
    sections.forEach(section => {
        section.recommendations.forEach(rec => {
            if (rec.price && selectedServices.has(rec.text)) {
                total += rec.price;
            }
        });
    });

    if (onCostChange) {
      onCostChange(total);
    }
  }, [selectedServices]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-white">Optimizer</h2>
        <p className="text-slate-300">Strategic recommendations to enhance workflow efficiency and maturity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {sections.map((section, index) => {
          const { score, label, color, rationale } = calculateScore(section.title);
          
          return (
            <Card key={index} className="bg-black border-primary/10 hover:border-primary/30 transition-colors flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <section.icon className="h-5 w-5 text-white" />
                  </div>
                  <Badge variant={section.status === 'Active' ? 'default' : 'secondary'} className="text-xs">
                    {section.status}
                  </Badge>
                </div>
                
                {/* Score Card */}
                <div className="mt-4 mb-2">
                  <div className="flex justify-between items-end mb-1">
                    <span className={`text-sm font-bold uppercase tracking-wider ${color}`}>{label}</span>
                    <span className="text-xl font-bold font-mono text-slate-300">{score}/5</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        score <= 2 ? 'bg-red-500' : 
                        score === 3 ? 'bg-yellow-500' : 
                        'bg-emerald-500'
                      }`} 
                      style={{ width: `${(score / 5) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-white mt-2 leading-tight">
                    {rationale}
                  </p>
                </div>

                <CardTitle className="text-base mt-2 text-yellow-400">{section.title}</CardTitle>
                <CardDescription className="text-xs min-h-[40px] text-slate-300">{section.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <div className="space-y-3 pt-3 border-t border-white/5">
                  {section.recommendations.filter(r => r.condition).length > 0 ? (
                    section.recommendations.filter(r => r.condition).map((rec, i) => (
                      <div key={i} className="flex flex-col gap-1 text-sm group cursor-pointer" onClick={() => toggleService(rec.text, rec.price)}>
                        <div className="flex items-start gap-2">
                           <div className="mt-0.5" onClick={(e) => e.stopPropagation()}>
                                <Checkbox 
                                    id={`rec-${i}-${index}`} 
                                    checked={selectedServices.has(rec.text)}
                                    onCheckedChange={() => toggleService(rec.text, rec.price)}
                                    className="border-white/50 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 h-4 w-4"
                                />
                           </div>
                          {rec.type === 'service' ? (
                            <CheckCircle2 className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                          )}
                          <span className="text-white text-xs leading-tight group-hover:text-emerald-300 transition-colors">{rec.text}</span>
                        </div>
                        <div className="pl-6 ml-0.5">
                           {rec.description && (
                             <p className="text-[10px] text-orange-400 mb-1 leading-tight">{rec.description}</p>
                           )}
                           <span className="text-[10px] font-mono text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
                             ${rec.price.toLocaleString()}
                           </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-muted-foreground italic">No specific recommendations found.</div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}