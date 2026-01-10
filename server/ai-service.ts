import OpenAI from "openai";

let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openai) {
    const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
    const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
    if (!apiKey) {
      throw new Error("OpenAI API key not configured. Please set up AI integration.");
    }
    openai = new OpenAI({ apiKey, baseURL });
  }
  return openai;
}

export interface OutcomeRequest {
  categoryScores: { category: string; score: number; maturityLevel: string }[];
  focusAreas: string[];
  focusSubAreas: string[];
  selectedProducts: string[];
  selectedServices: string[];
  industry?: string;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

function cleanOutput(text: string): string {
  return text
    .replace(/\*+/g, '')
    .replace(/^["']|["']$/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function generateSmartOutcome(request: OutcomeRequest): Promise<string> {
  const client = getOpenAIClient();
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts, selectedServices, industry } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  const maturityContext = avgScore <= 2 ? "early-stage" : avgScore <= 3.5 ? "developing" : "maturing";
  const timeframe = avgScore <= 2 ? "12 months" : avgScore <= 3.5 ? "9 months" : "6 months";
  
  const improvementTarget = avgScore <= 2 ? "40-50%" : avgScore <= 3.5 ? "25-35%" : "15-20%";
  
  const allProducts = [...selectedProducts, ...selectedServices].slice(0, 2);
  const primaryFocus = focusAreas[0] || "digital transformation";
  const primaryInitiative = focusSubAreas[0] || "";

  const systemPrompt = `You are a digital transformation consultant. Write ONE sentence, maximum 25 words. No asterisks, no bullets, no markdown, no quotes. Plain professional text only.`;

  const userPrompt = `Write a SMART outcome statement (max 25 words) that synthesizes:
- Maturity: ${maturityContext} (${avgScore.toFixed(1)}/5)
- Focus: ${primaryFocus}
- Initiative: ${primaryInitiative || "process improvement"}
- Tools: ${allProducts.join(", ") || "digital solutions"}
- Timeframe: ${timeframe}
- Target improvement: ${improvementTarget}

Requirements:
1. ONE sentence only, under 25 words
2. Include a specific percentage improvement target
3. Include the timeframe
4. Synthesize the focus and tools into a cohesive objective
5. No lists, no asterisks, no markdown, no quotes
6. Professional business language`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 80,
    temperature: 0.4
  });

  let outcome = response.choices[0]?.message?.content || "";
  outcome = cleanOutput(outcome);
  
  // Enforce 25-word limit
  const words = outcome.split(/\s+/);
  if (words.length > 25) {
    outcome = words.slice(0, 25).join(' ');
    // Ensure it ends properly
    if (!outcome.endsWith('.')) {
      outcome = outcome.replace(/[,;:]$/, '') + '.';
    }
  }
  
  if (!outcome || outcome.length < 20) {
    return `Achieve ${improvementTarget} improvement in ${primaryFocus.toLowerCase()} within ${timeframe} through strategic digital transformation.`;
  }

  return outcome;
}

export interface PlanRequest {
  categoryScores: { category: string; score: number; maturityLevel: string }[];
  focusAreas: string[];
  focusSubAreas: string[];
  selectedProducts: string[];
  selectedServices: string[];
  outcomeStatement: string;
  targetMetrics?: { metric: string; target: string }[];
  industry?: string;
}

export interface PhaseActivity {
  task: string;
  owner: string;
  status: "milestone" | "task";
}

export interface ExecutionPhase {
  phase: string;
  weeks: string;
  milestones: { name: string; week: number }[];
  deliverables: string[];
  activities: PhaseActivity[];
}

export async function generateImplementationPlan(request: PlanRequest): Promise<ExecutionPhase[]> {
  const client = getOpenAIClient();
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts, selectedServices, outcomeStatement, targetMetrics } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  const allProducts = [...selectedProducts, ...selectedServices];
  const focusAreasStr = focusAreas.join(", ") || "digital transformation";
  const initiativesStr = focusSubAreas.join(", ") || "process improvement";
  const metricsStr = targetMetrics?.map(m => `${m.metric}: ${m.target}`).join(", ") || "";

  const systemPrompt = `You are an AEC/MFG digital transformation consultant. Return valid JSON only. No markdown, no explanation.`;

  const userPrompt = `Generate a detailed 4-phase implementation plan as JSON.

Context:
- Maturity: ${avgScore.toFixed(1)}/5
- Focus Areas: ${focusAreasStr}
- Initiatives: ${initiativesStr}
- Products: ${allProducts.join(', ') || 'BIM solutions'}
- Outcome: ${outcomeStatement || 'Improve efficiency'}
- Target Metrics: ${metricsStr || 'To be defined'}

Return this exact JSON structure with 4 phases. Make deliverables and activities specific to the focus areas and products:

[
  {
    "phase": "Phase 1: Foundation",
    "weeks": "Weeks 1-4",
    "milestones": [{"name": "Kickoff Complete", "week": 1}, {"name": "Assessment Done", "week": 4}],
    "deliverables": ["Specific deliverable 1", "Specific deliverable 2", "Specific deliverable 3"],
    "activities": [
      {"task": "Specific task", "owner": "GRAITEC", "status": "milestone"},
      {"task": "Specific task", "owner": "Client", "status": "task"}
    ]
  },
  {
    "phase": "Phase 2: Implementation",
    "weeks": "Weeks 5-12",
    "milestones": [{"name": "Training Complete", "week": 8}, {"name": "Pilot Done", "week": 12}],
    "deliverables": ["Deliverable 1", "Deliverable 2", "Deliverable 3"],
    "activities": [{"task": "Task", "owner": "GRAITEC + Client", "status": "task"}]
  },
  {
    "phase": "Phase 3: Optimization", 
    "weeks": "Weeks 13-20",
    "milestones": [{"name": "Rollout Complete", "week": 16}, {"name": "Targets Met", "week": 20}],
    "deliverables": ["Deliverable 1", "Deliverable 2", "Deliverable 3"],
    "activities": [{"task": "Task", "owner": "GRAITEC", "status": "task"}]
  },
  {
    "phase": "Phase 4: Excellence",
    "weeks": "Week 21+",
    "milestones": [{"name": "Quarterly Review", "week": 24}],
    "deliverables": ["Deliverable 1", "Deliverable 2"],
    "activities": [{"task": "Task", "owner": "GRAITEC + Client", "status": "milestone"}]
  }
]

Requirements:
- 3-5 deliverables per phase, specific to ${focusAreasStr}
- 3-5 activities per phase with owner (GRAITEC, Client, or GRAITEC + Client)
- Reference specific products: ${allProducts.slice(0, 3).join(', ') || 'selected solutions'}
- 2-3 milestones per phase`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 1500,
    temperature: 0.4
  });

  let content = response.choices[0]?.message?.content || "";
  content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  
  try {
    const phases = JSON.parse(content);
    if (Array.isArray(phases) && phases.length === 4) {
      return phases.map((p: any) => ({
        phase: String(p.phase || "Phase"),
        weeks: String(p.weeks || "TBD"),
        milestones: Array.isArray(p.milestones) ? p.milestones.slice(0, 3).map((m: any) => ({
          name: String(m.name || "Milestone"),
          week: Number(m.week) || 1
        })) : [],
        deliverables: Array.isArray(p.deliverables) ? p.deliverables.slice(0, 5).map(String) : [],
        activities: Array.isArray(p.activities) ? p.activities.slice(0, 5).map((a: any) => ({
          task: String(a.task || "Task"),
          owner: String(a.owner || "GRAITEC"),
          status: a.status === "milestone" ? "milestone" : "task" as const
        })) : []
      }));
    }
  } catch (e) {
    console.error("Failed to parse plan JSON:", e);
  }
  
  // Fallback phases
  return [
    {
      phase: "Phase 1: Foundation",
      weeks: "Weeks 1-4",
      milestones: [{ name: "Kickoff Complete", week: 1 }, { name: "Assessment Approved", week: 4 }],
      deliverables: [`${focusAreasStr} assessment report`, "Technology audit & gap analysis", "Standards documentation", "Training needs assessment"],
      activities: [
        { task: "Stakeholder kickoff meeting", owner: "GRAITEC + Client", status: "milestone" },
        { task: "Workflow documentation", owner: "GRAITEC", status: "task" },
        { task: "Define project standards", owner: "GRAITEC + Client", status: "task" }
      ]
    },
    {
      phase: "Phase 2: Implementation",
      weeks: "Weeks 5-12",
      milestones: [{ name: "Team Trained", week: 8 }, { name: "Pilot Complete", week: 12 }],
      deliverables: [`${allProducts[0] || 'Solution'} configuration`, "Training materials", "Pilot project completed"],
      activities: [
        { task: "Software configuration", owner: "GRAITEC", status: "task" },
        { task: "Core team training", owner: "GRAITEC", status: "milestone" },
        { task: "Pilot project execution", owner: "Client + GRAITEC", status: "task" }
      ]
    },
    {
      phase: "Phase 3: Optimization",
      weeks: "Weeks 13-20",
      milestones: [{ name: "Full Rollout", week: 16 }, { name: "Targets Met", week: 20 }],
      deliverables: ["Organization-wide rollout", "Advanced workflows", "Performance reports"],
      activities: [
        { task: "Company-wide rollout", owner: "GRAITEC + Client", status: "task" },
        { task: "Advanced workflow implementation", owner: "GRAITEC", status: "task" },
        { task: "Performance review", owner: "GRAITEC", status: "milestone" }
      ]
    },
    {
      phase: "Phase 4: Excellence",
      weeks: "Week 21+",
      milestones: [{ name: "Quarterly Review", week: 24 }],
      deliverables: ["Quarterly reviews", "Continuous improvement roadmap", "Annual assessment"],
      activities: [
        { task: "Quarterly business reviews", owner: "GRAITEC + Client", status: "milestone" },
        { task: "Continuous support", owner: "GRAITEC", status: "task" }
      ]
    }
  ];
}

export interface MetricsRequest {
  categoryScores: { category: string; score: number; maturityLevel: string }[];
  focusAreas: string[];
  focusSubAreas: string[];
  selectedProducts: string[];
  industry?: string;
}

export interface TargetMetric {
  metric: string;
  target: string;
}

export async function generateTargetMetrics(request: MetricsRequest): Promise<TargetMetric[]> {
  const client = getOpenAIClient();
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  const focusAreasStr = focusAreas.join(", ") || "digital transformation";
  const initiativesStr = focusSubAreas.join(", ") || "process improvement";
  const productsStr = selectedProducts.join(", ") || "BIM solutions";

  const systemPrompt = `You are an AEC/MFG digital transformation consultant. Return exactly 4 target metrics as a JSON array. No markdown, no explanation, just valid JSON.`;

  const userPrompt = `Generate 4 measurable target metrics for this client engagement. Output valid JSON only.

Context:
- Maturity Score: ${avgScore.toFixed(1)}/5
- Focus Areas: ${focusAreasStr}
- Initiatives: ${initiativesStr}
- Products: ${productsStr}

Scale targets based on maturity (lower maturity = higher improvement potential):
- Score 1-2: Target 35-50% improvements
- Score 2.5-3.5: Target 25-35% improvements  
- Score 3.5-5: Target 15-25% improvements

Return exactly this JSON format (4 metrics):
[
  {"metric": "Short metric name", "target": "XX%"},
  {"metric": "Short metric name", "target": "XX%"},
  {"metric": "Short metric name", "target": "XX%"},
  {"metric": "Short metric name", "target": "XX%"}
]

Choose metrics relevant to the focus areas. Examples: RFI Reduction, Design Error Reduction, Rework Reduction, Coordination Time Savings, File Search Time, Model Accuracy, Clash Resolution Rate, Documentation Time, Training ROI, Workflow Efficiency.`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 200,
    temperature: 0.3
  });

  let content = response.choices[0]?.message?.content || "";
  
  // Clean up and parse JSON
  content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  
  try {
    const metrics = JSON.parse(content);
    if (Array.isArray(metrics) && metrics.length >= 4) {
      return metrics.slice(0, 4).map((m: any) => ({
        metric: String(m.metric || "Improvement"),
        target: String(m.target || "25%")
      }));
    }
  } catch (e) {
    console.error("Failed to parse metrics JSON:", e);
  }
  
  // Fallback metrics based on focus areas
  const targetPct = avgScore <= 2 ? "40%" : avgScore <= 3.5 ? "30%" : "20%";
  return [
    { metric: "Process Efficiency", target: targetPct },
    { metric: "Error Reduction", target: targetPct },
    { metric: "Time Savings", target: "25%" },
    { metric: "Quality Improvement", target: "30%" }
  ];
}
