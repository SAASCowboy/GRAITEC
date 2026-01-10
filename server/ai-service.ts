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

export async function generateSmartOutcome(request: OutcomeRequest): Promise<string> {
  const client = getOpenAIClient();
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts, selectedServices, industry } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  const maturityContext = avgScore <= 2 ? "early-stage" : avgScore <= 3.5 ? "developing" : "maturing";
  const timeframe = avgScore <= 2 ? "12 months" : avgScore <= 3.5 ? "9 months" : "6 months";

  const prompt = `You are an expert AEC/MFG digital transformation consultant. Generate a single, professional SMART outcome statement for a client engagement.

CONTEXT (summary data only - no sensitive information):
- Current Maturity: ${maturityContext} (average score: ${avgScore.toFixed(1)}/5)
- Category Scores: ${categoryScores.map(c => `${c.category}: ${c.score}/5 (${c.maturityLevel})`).join(', ')}
- Primary Focus Areas: ${focusAreas.join(', ') || 'Not specified'}
- Specific Initiatives: ${focusSubAreas.join(', ') || 'Not specified'}
- Recommended Products: ${[...selectedProducts, ...selectedServices].join(', ') || 'Not specified'}
- Industry: ${industry || 'AEC/Manufacturing'}

SMART FRAMEWORK REQUIREMENTS:
- Specific: Name exact focus areas and initiatives
- Measurable: Include 2-3 quantified targets with percentages (based on industry benchmarks: RFI reduction 40-50%, rework reduction 25-30%, clash resolution 90-98%, timeline compression 15-20%)
- Achievable: Scale targets to current maturity level (lower maturity = higher improvement potential)
- Relevant: Reference specific products/services being implemented
- Time-bound: Use ${timeframe} as the primary timeframe

OUTPUT RULES:
- Write ONE cohesive paragraph (3-4 sentences maximum)
- Use professional business language
- Include bold HTML tags (<strong>) around key metrics and focus areas
- Do NOT include any explanatory text, headers, or bullet points
- Do NOT mention cost savings or dollar figures
- Focus on operational improvements and capability building

Example format:
"Within [timeframe], achieve [X%] improvement in [primary metric] and [Y%] reduction in [secondary metric] through [specific initiative], leveraging [products] to establish [capability]. Target [specific outcome] with [measurable target] adoption across [scope]."`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a digital transformation consultant specializing in AEC and manufacturing industries. Generate concise, measurable outcome statements." },
      { role: "user", content: prompt }
    ],
    max_tokens: 300,
    temperature: 0.7
  });

  return response.choices[0]?.message?.content || "Unable to generate outcome statement.";
}
