import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Briefcase, 
  Database, 
  Users, 
  Layers, 
  MonitorPlay,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";

interface OptimizerSectionProps {
  data: AnalysisResult;
}

export function OptimizerSection({ data }: OptimizerSectionProps) {
  const usageMap = data.usage.totalDaysByProduct;
  const usageKeys = Object.keys(usageMap).map(k => k.toLowerCase());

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

  const sections = [
    {
      title: "Model Management",
      icon: Database,
      description: "Data integrity, security, and access control",
      status: hasUsage(['vault', 'docs', 'construction cloud']) ? "Active" : "Opportunity",
      recommendations: [
        {
          text: "Vault Professional Up and Ready",
          condition: hasUsage(['inventor', 'autocad']) && !hasUsage(['vault']),
          type: "service"
        },
        {
          text: "Autodesk Docs Essentials",
          condition: !hasUsage(['docs', 'bim 360', 'construction cloud']),
          type: "training"
        },
        {
          text: "Vault Health Check",
          condition: hasUsage(['vault']),
          type: "service"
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
          condition: hasUsage(['revit', 'civil 3d']) && !hasUsage(['collaborate']),
          type: "training"
        },
        {
          text: "Navisworks Manage Essentials",
          condition: hasUsage(['revit', 'autocad']) && !hasUsage(['navisworks']),
          type: "training"
        }
      ]
    },
    {
      title: "CAD/BIM Standards",
      icon: Layers,
      description: "Template standardization and quality control",
      status: "Review Needed", // Always relevant
      recommendations: [
        {
          text: "Revit Template Creation Services",
          condition: hasUsage(['revit']),
          type: "service"
        },
        {
          text: "Civil 3D Styles & Templates",
          condition: hasUsage(['civil 3d']),
          type: "service"
        },
        {
          text: "AutoCAD Advanced Training",
          condition: getUsageLevel(['autocad']) === 'High',
          type: "training"
        }
      ]
    },
    {
      title: "Simulation & Visualization",
      icon: MonitorPlay,
      description: "Rendering, analysis, and presentation",
      status: hasUsage(['3ds max', 'maya', 'insight', 'infra']) ? "Active" : "Opportunity",
      recommendations: [
        {
          text: "Twinmotion Essentials Training",
          condition: hasUsage(['revit']) && !hasUsage(['twinmotion', '3ds max']),
          type: "training"
        },
        {
          text: "Inventor Professional Productivity",
          condition: hasUsage(['inventor']),
          type: "training"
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
          text: "Bluebeam Essentials Training",
          condition: true, // Almost everyone needs this
          type: "training"
        },
        {
          text: "BIM Execution Plan Workshop",
          condition: getUsageLevel(['revit', 'civil 3d']) === 'High',
          type: "service"
        }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-white">Optimizer</h2>
        <p className="text-slate-300">Strategic recommendations to enhance workflow efficiency and maturity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {sections.map((section, index) => (
          <Card key={index} className="bg-card/50 border-primary/10 hover:border-primary/30 transition-colors">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <section.icon className="h-5 w-5 text-white" />
                </div>
                <Badge variant={section.status === 'Active' ? 'default' : 'secondary'} className="text-xs">
                  {section.status}
                </Badge>
              </div>
              <CardTitle className="text-base mt-4 text-white">{section.title}</CardTitle>
              <CardDescription className="text-xs min-h-[40px] text-slate-300">{section.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {section.recommendations.filter(r => r.condition).length > 0 ? (
                  section.recommendations.filter(r => r.condition).slice(0, 2).map((rec, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      {rec.type === 'service' ? (
                        <CheckCircle2 className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                      )}
                      <span className="text-white text-xs leading-tight">{rec.text}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-muted-foreground italic">No specific recommendations found.</div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
