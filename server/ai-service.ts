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
