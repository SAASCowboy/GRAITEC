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
  industry?: string;
}

export async function generateImplementationPlan(request: PlanRequest): Promise<string> {
  const client = getOpenAIClient();
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts, selectedServices, outcomeStatement } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  const maturityContext = avgScore <= 2 ? "early-stage" : avgScore <= 3.5 ? "developing" : "maturing";
  const timeframe = avgScore <= 2 ? "12 months" : avgScore <= 3.5 ? "9 months" : "6 months";
  
  const allProducts = [...selectedProducts, ...selectedServices];
  const focusAreasStr = focusAreas.join(", ") || "digital transformation";
  const initiativesStr = focusSubAreas.join(", ") || "process improvement";

  const systemPrompt = `You are an expert AEC/MFG digital transformation consultant creating implementation plans. Write in clear, professional prose. No asterisks, no markdown formatting, no bullet symbols. Use plain text only.`;

  const userPrompt = `Create a concise 4-phase implementation plan (150-200 words total) for this engagement:

Context:
- Current Maturity: ${maturityContext} (${avgScore.toFixed(1)}/5)
- Category Scores: ${categoryScores.map(c => `${c.category}: ${c.score}/5`).join(', ')}
- Focus Areas: ${focusAreasStr}
- Key Initiatives: ${initiativesStr}
- Products/Services: ${allProducts.join(', ') || 'To be determined'}
- Target Outcome: ${outcomeStatement || 'Improve operational efficiency'}
- Timeframe: ${timeframe}

Write 4 phases with this structure (no bullets, no asterisks, plain text):

Phase 1 Foundation (Weeks 1-4): [2-3 sentences on assessment, planning, baseline activities]

Phase 2 Implementation (Weeks 5-12): [2-3 sentences on deployment, training, pilot projects]

Phase 3 Optimization (Weeks 13-20): [2-3 sentences on refinement, advanced features, scaling]

Phase 4 Excellence (Weeks 21+): [2-3 sentences on continuous improvement, measurement, expansion]

Keep each phase concise. Reference specific products and initiatives where relevant.`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 500,
    temperature: 0.5
  });

  let plan = response.choices[0]?.message?.content || "";
  
  // Clean up any markdown/formatting
  plan = plan
    .replace(/\*+/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/^[-•]\s*/gm, '')
    .trim();
  
  if (!plan || plan.length < 50) {
    return `Phase 1 Foundation (Weeks 1-4): Conduct comprehensive assessment of current workflows and establish baseline metrics for ${focusAreasStr}. Define success criteria and create detailed project roadmap.\n\nPhase 2 Implementation (Weeks 5-12): Deploy ${allProducts[0] || 'selected solutions'} with structured training program. Execute pilot projects to validate approach and gather feedback.\n\nPhase 3 Optimization (Weeks 13-20): Refine processes based on pilot learnings and expand adoption across teams. Implement advanced features and automation capabilities.\n\nPhase 4 Excellence (Weeks 21+): Establish continuous improvement cycles with quarterly reviews. Measure ROI against baseline and plan for next-phase capabilities.`;
  }

  return plan;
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
