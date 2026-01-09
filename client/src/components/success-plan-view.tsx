import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  ArrowRight,
  Calendar,
  Lightbulb,
  Award
} from "lucide-react";
import type { AnalysisResult } from "@/lib/excel-parser";
import { getOptimizerRecommendations } from "@/lib/optimizer-logic";

interface SuccessPlanViewProps {
  data: AnalysisResult;
  selectedServices: Set<string>;
  userScores: Record<string, number>;
  outcomeStatement: string;
  onOutcomeStatementChange: (statement: string) => void;
}

const CATEGORY_ICONS: Record<string, any> = {
  "Model Management": Database,
  "Collaboration & Coordination": Users,
  "CAD/BIM Standards": Layers,
  "Support and Training": GraduationCap,
  "Project Delivery": Briefcase
};

const PHASE_TIMELINE = [
  { phase: "Foundation", weeks: "1-4", focus: "Assessment & Planning" },
  { phase: "Implementation", weeks: "5-12", focus: "Rollout & Training" },
  { phase: "Optimization", weeks: "13-24", focus: "Advanced Adoption" },
  { phase: "Excellence", weeks: "25+", focus: "Continuous Improvement" }
];

const SUCCESS_OUTCOMES = [
  { metric: "Design Error Reduction", target: "30%", icon: CheckCircle2 },
  { metric: "RFI Reduction", target: "40%", icon: TrendingUp },
  { metric: "Productivity Increase", target: "25%", icon: Clock },
  { metric: "Project Timeline Savings", target: "20%", icon: Calendar }
];

export function SuccessPlanView({ data, selectedServices, userScores, outcomeStatement, onOutcomeStatementChange }: SuccessPlanViewProps) {
  const recommendations = getOptimizerRecommendations(data, userScores);

  const selectedProducts = useMemo(() => {
    return recommendations
      .flatMap(cat => cat.recommendations)
      .filter(rec => selectedServices.has(rec.text));
  }, [recommendations, selectedServices]);

  const categoryScores = useMemo(() => {
    return recommendations.map(cat => ({
      category: cat.title,
      score: userScores[cat.title] || 1,
      maturityLevel: getMaturirtyLevel(userScores[cat.title] || 1),
      icon: CATEGORY_ICONS[cat.title] || Layers
    }));
  }, [recommendations, userScores]);

  const overallMaturity = useMemo(() => {
    const scores = Object.values(userScores);
    if (scores.length === 0) return 1;
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }, [userScores]);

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
        <h2 className="text-2xl font-bold tracking-tight text-white">Success Plan</h2>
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

        <div className="bg-gradient-to-r from-[#EB9105]/5 to-[#EB9105]/10 rounded-xl p-6 border border-[#EB9105]/20">
          <h4 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
            <Target className="w-5 h-5 text-[#EB9105]" />
            Outcome Statement
          </h4>
          <p className="text-sm text-slate-600 mb-4">
            Define your success using SMART criteria: <span className="font-semibold text-[#1E0F69]">S</span>trategic, <span className="font-semibold text-[#1E0F69]">M</span>easurable, <span className="font-semibold text-[#1E0F69]">A</span>ttainable, <span className="font-semibold text-[#1E0F69]">R</span>ealistic, <span className="font-semibold text-[#1E0F69]">T</span>imebound
          </p>
          <textarea
            value={outcomeStatement}
            onChange={(e) => onOutcomeStatementChange(e.target.value)}
            placeholder="Example: Within 12 months, reduce design coordination time by 30% and RFI volume by 40% through standardized BIM workflows and cloud collaboration, enabling the team to deliver projects 15% faster while maintaining quality standards."
            className="w-full min-h-[120px] p-4 rounded-lg border border-slate-300 focus:border-[#EB9105] focus:ring-2 focus:ring-[#EB9105]/20 outline-none resize-y text-slate-800 placeholder:text-slate-400 text-sm leading-relaxed"
            data-testid="input-outcome-statement"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white rounded text-xs text-slate-600 border border-slate-200">
              <CheckCircle2 className="w-3 h-3 text-[#EB9105]" /> Strategic - Aligned with business goals
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white rounded text-xs text-slate-600 border border-slate-200">
              <CheckCircle2 className="w-3 h-3 text-[#EB9105]" /> Measurable - Quantifiable metrics
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white rounded text-xs text-slate-600 border border-slate-200">
              <CheckCircle2 className="w-3 h-3 text-[#EB9105]" /> Attainable - Achievable with resources
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white rounded text-xs text-slate-600 border border-slate-200">
              <CheckCircle2 className="w-3 h-3 text-[#EB9105]" /> Realistic - Practical expectations
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-white rounded text-xs text-slate-600 border border-slate-200">
              <CheckCircle2 className="w-3 h-3 text-[#EB9105]" /> Timebound - Clear deadline
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#EB9105]" />
            Target Outcomes
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {SUCCESS_OUTCOMES.map((outcome, i) => (
              <div key={i} className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-4 border border-slate-200">
                <outcome.icon className="w-6 h-6 text-[#1E0F69] mb-2" />
                <div className="text-2xl font-bold text-[#EB9105]">{outcome.target}</div>
                <div className="text-sm text-slate-600">{outcome.metric}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#EB9105]" />
            Maturity Assessment
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {categoryScores.map((cat, i) => {
              const Icon = cat.icon;
              const scoreColor = cat.score <= 1 ? 'text-slate-400' : cat.score <= 2 ? 'text-red-600' : cat.score <= 3 ? 'text-yellow-600' : cat.score <= 4 ? 'text-emerald-500' : 'text-emerald-700';
              const badgeColor = cat.score <= 1 ? 'bg-slate-400 text-white' : cat.score <= 2 ? 'bg-red-500 text-white' : cat.score <= 3 ? 'bg-yellow-500 text-white' : cat.score <= 4 ? 'bg-emerald-400 text-white' : 'bg-emerald-600 text-white';
              const progressColor = cat.score <= 1 ? 'bg-slate-400' : cat.score <= 2 ? 'bg-red-500' : cat.score <= 3 ? 'bg-yellow-500' : cat.score <= 4 ? 'bg-emerald-400' : 'bg-emerald-600';
              return (
                <div key={i} className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="w-5 h-5 text-[#1E0F69]" />
                    <span className="text-xs font-medium text-slate-600 truncate">{cat.category}</span>
                  </div>
                  <div className="flex items-end gap-2 mb-2">
                    <span className={`text-2xl font-bold ${scoreColor}`}>{cat.score}</span>
                    <span className="text-sm text-slate-400 mb-1">/5</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full mb-2 overflow-hidden">
                    <div className={`h-full ${progressColor} rounded-full transition-all`} style={{ width: `${(cat.score / 5) * 100}%` }} />
                  </div>
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${badgeColor}`}>
                    {cat.maturityLevel}
                  </span>
                </div>
              );
            })}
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

        {priorityActions.length > 0 && (
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[#EB9105]" />
              Priority Actions
            </h4>
            <div className="space-y-3">
              {priorityActions.slice(0, 6).map((action, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <Badge variant={action.priority === "high" ? "destructive" : action.priority === "medium" ? "secondary" : "outline"}>
                    {action.priority.toUpperCase()}
                  </Badge>
                  <div className="flex-1">
                    <div className="font-medium text-slate-900">{action.action}</div>
                    <div className="text-xs text-slate-500">{action.category}</div>
                  </div>
                  <div className="text-sm text-[#1E0F69] font-medium">{action.timeline}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedProducts.length > 0 && (
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#EB9105]" />
              Selected Solutions ({selectedProducts.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedProducts.map((product, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-gradient-to-r from-[#1E0F69]/5 to-transparent rounded-lg border border-[#1E0F69]/20">
                  <ArrowRight className="w-5 h-5 text-[#EB9105] flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-medium text-slate-900">{product.text}</div>
                    <div className="text-sm text-slate-500 mt-1">{product.description}</div>
                    {product.price > 0 && (
                      <div className="text-sm font-medium text-[#EB9105] mt-2">
                        ${product.price.toLocaleString()}/year
                      </div>
                    )}
                  </div>
                </div>
              ))}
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

function getMaturirtyLevel(score: number): string {
  if (score <= 1) return "Initial";
  if (score <= 2) return "Developing";
  if (score <= 3) return "Defined";
  if (score <= 4) return "Managed";
  return "Optimized";
}

function getActionForCategory(category: string, level: "foundation" | "development" | "optimization"): string {
  const actions: Record<string, Record<string, string>> = {
    "Model Management": {
      foundation: "Implement centralized file storage with Vault or Autodesk Docs CDE",
      development: "Establish naming conventions and folder structures across teams",
      optimization: "Deploy automated workflows for version control and archival"
    },
    "Collaboration & Coordination": {
      foundation: "Set up BIM Collaborate Pro for real-time multi-user coordination",
      development: "Implement clash detection workflows with Navisworks integration",
      optimization: "Enable cross-platform model federation and automated clash reporting"
    },
    "CAD/BIM Standards": {
      foundation: "Create standardized templates, families, and company content libraries",
      development: "Deploy PowerPacks or IDEATE tools for standards enforcement",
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
    }
  };

  return actions[category]?.[level] || "Assess current state and define improvement roadmap";
}
