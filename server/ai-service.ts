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
  productsFromUsageData?: string[];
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
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts, selectedServices, productsFromUsageData = [], industry } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  const maturityContext = avgScore <= 2 ? "early-stage" : avgScore <= 3.5 ? "developing" : "maturing";
  const timeframe = avgScore <= 2 ? "12 months" : avgScore <= 3.5 ? "9 months" : "6 months";
  
  const improvementTarget = avgScore <= 2 ? "40-50%" : avgScore <= 3.5 ? "25-35%" : "15-20%";
  
  // Only use products from usage data OR selected for purchase
  const allowedProducts = Array.from(new Set([...productsFromUsageData, ...selectedProducts, ...selectedServices]));
  const allProducts = allowedProducts.slice(0, 2);
  const primaryFocus = focusAreas[0] || "digital transformation";
  const primaryInitiative = focusSubAreas[0] || "";

  const industryContext = industry === 'MFG' 
    ? 'manufacturing/product development (PDM, PLM, CAD/CAM, Vault, Inventor, Fusion)'
    : 'AEC/construction (BIM, Revit, Civil 3D, ACC, collaboration)';
  
  const systemPrompt = `You are a ${industry === 'MFG' ? 'manufacturing' : 'AEC'} digital transformation consultant. Write ONE sentence, maximum 25 words. No asterisks, no bullets, no markdown, no quotes. Plain professional text only.`;

  const userPrompt = `Write a SMART outcome statement (max 25 words) for a ${industryContext} client that synthesizes:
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
6. Professional business language
7. Use ${industry === 'MFG' ? 'manufacturing terminology (PDM, PLM, ECO, BOM, NPI, CAM)' : 'AEC terminology (BIM, coordination, clash detection, CDE)'}`;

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

export interface PriorityAction {
  category: string;
  score: number;
  maturityLevel: string;
  action: string;
  priority: string;
}

export interface PlanRequest {
  categoryScores: { category: string; score: number; maturityLevel: string }[];
  focusAreas: string[];
  focusSubAreas: string[];
  selectedProducts: string[];
  selectedServices: string[];
  productsFromUsageData?: string[];
  outcomeStatement: string;
  targetMetrics?: { metric: string; target: string }[];
  priorityActions?: PriorityAction[];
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
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts, selectedServices, productsFromUsageData = [], outcomeStatement, targetMetrics, priorityActions } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  // Build allowed products list: only from usage data OR selected for purchase
  const allowedProducts = Array.from(new Set([...productsFromUsageData, ...selectedProducts, ...selectedServices]));

  // Separate Autodesk products from GRAITEC products/services (filter against allowed products)
  const autodeskProducts = allowedProducts.filter(p => 
    p.includes('Revit') || p.includes('AutoCAD') || p.includes('Civil 3D') || p.includes('Navisworks') || 
    p.includes('BIM 360') || p.includes('ACC') || p.includes('Inventor') || p.includes('Vault') || 
    p.includes('InfraWorks') || p.includes('Plant 3D') || p.includes('Recap') || p.includes('Model Management') ||
    p.includes('Docs') || p.includes('Tandem') || p.includes('Assemble') || p.includes('Insight')
  );
  const graitecProducts = allowedProducts.filter(p => 
    p.includes('Advance') || p.includes('PowerPack') || p.includes('Opentree') || p.includes('GRAITEC')
  );
  const trainingServices = selectedServices.filter(s => 
    s.toLowerCase().includes('training') || s.toLowerCase().includes('certification')
  );
  const supportServices = selectedServices.filter(s => 
    s.toLowerCase().includes('support') || s.toLowerCase().includes('consulting')
  );

  const focusAreasStr = focusAreas.join(", ") || "digital transformation";
  const initiativesStr = focusSubAreas.join(", ") || "process improvement";
  const metricsStr = targetMetrics?.map(m => `${m.metric}: ${m.target}`).join("; ") || "";
  
  // Build priority actions context
  const priorityActionsStr = priorityActions?.map(p => 
    `${p.category} (${p.maturityLevel}, ${p.priority} priority): ${p.action}`
  ).join("; ") || "";
  
  const highPriorityGaps = priorityActions?.filter(p => p.priority === "high") || [];
  const mediumPriorityGaps = priorityActions?.filter(p => p.priority === "medium") || [];

  const industry = request.industry;
  const industryType = industry === 'MFG' ? 'manufacturing/product development' : 'AEC/construction';
  const systemPrompt = `You are an expert ${industryType} digital transformation consultant creating detailed implementation plans. Return valid JSON only. No markdown, no explanation.`;

  const userPrompt = `Generate a detailed 4-phase implementation plan as JSON that specifically integrates the selected products, training, and addresses priority gaps.

ENGAGEMENT CONTEXT:
- Current Maturity: ${avgScore.toFixed(1)}/5
- Focus Areas: ${focusAreasStr}
- Key Initiatives: ${initiativesStr}
- Outcome Goal: ${outcomeStatement || 'Improve operational efficiency'}
- Target Metrics: ${metricsStr || 'To be defined'}

ALLOWED PRODUCTS (ONLY use these - no other products):
- Autodesk Products: ${autodeskProducts.join(', ') || 'None specified'}
- GRAITEC Solutions: ${graitecProducts.join(', ') || 'None specified'}
- Training Services: ${trainingServices.join(', ') || 'Standard training'}
- Support Services: ${supportServices.join(', ') || 'Standard support'}
- Other Products from Usage: ${allowedProducts.filter(p => !autodeskProducts.includes(p) && !graitecProducts.includes(p)).join(', ') || 'None'}

CRITICAL CONSTRAINT: Only reference products from the ALLOWED PRODUCTS list above. Do NOT invent or suggest any products not in this list.

PRIORITY GAPS TO ADDRESS (from scorecard):
${highPriorityGaps.length > 0 ? `HIGH PRIORITY: ${highPriorityGaps.map(p => `${p.category}: ${p.action}`).join('; ')}` : 'No critical gaps'}
${mediumPriorityGaps.length > 0 ? `MEDIUM PRIORITY: ${mediumPriorityGaps.map(p => `${p.category}: ${p.action}`).join('; ')}` : ''}

REQUIREMENTS - Each phase MUST include:
1. Deliverables that reference SPECIFIC products by name (${[...autodeskProducts.slice(0,2), ...graitecProducts.slice(0,2)].join(', ') || 'selected solutions'})
2. Training activities for the specific products selected
3. Tasks that address the priority gaps identified above
4. Milestones aligned to target metrics when applicable

Return exactly this JSON structure:
[
  {
    "phase": "Phase 1: Foundation",
    "weeks": "Weeks 1-4",
    "milestones": [{"name": "Milestone tied to gap remediation or metric", "week": 1}],
    "deliverables": ["Deliverable mentioning specific product", "Assessment addressing priority gap", "Training plan for specific product"],
    "activities": [
      {"task": "Activity mentioning specific product or addressing gap", "owner": "GRAITEC", "status": "milestone"},
      {"task": "Activity for specific product setup", "owner": "Client", "status": "task"}
    ]
  },
  {
    "phase": "Phase 2: Implementation",
    "weeks": "Weeks 5-12",
    "milestones": [{"name": "Product training complete", "week": 8}],
    "deliverables": ["Specific product configured", "Training delivered for specific product", "Pilot using specific product"],
    "activities": [{"task": "Deploy and train on specific product", "owner": "GRAITEC", "status": "task"}]
  },
  {
    "phase": "Phase 3: Optimization", 
    "weeks": "Weeks 13-20",
    "milestones": [{"name": "Target metric achieved", "week": 20}],
    "deliverables": ["Advanced workflows in specific product", "Gap fully remediated", "Metric target reached"],
    "activities": [{"task": "Optimize specific product workflows", "owner": "GRAITEC + Client", "status": "task"}]
  },
  {
    "phase": "Phase 4: Excellence",
    "weeks": "Week 21+",
    "milestones": [{"name": "Continuous improvement established", "week": 24}],
    "deliverables": ["Ongoing support for specific products", "Advanced training", "Quarterly reviews"],
    "activities": [{"task": "Continuous support and optimization", "owner": "GRAITEC", "status": "task"}]
  }
]

CRITICAL: Replace all generic placeholders with ACTUAL product names, training types, and gap remediation activities from the context above. Each deliverable and activity should be specific and actionable.`;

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
  
  // Fallback phases - use actual product names when available
  const primaryProduct = autodeskProducts[0] || graitecProducts[0] || selectedProducts[0] || 'Selected solution';
  const secondaryProduct = graitecProducts[0] || autodeskProducts[1] || 'GRAITEC tools';
  const primaryGap = highPriorityGaps[0]?.category || mediumPriorityGaps[0]?.category || focusAreasStr;
  
  return [
    {
      phase: "Phase 1: Foundation",
      weeks: "Weeks 1-4",
      milestones: [{ name: "Kickoff Complete", week: 1 }, { name: `${primaryGap} Assessment Done`, week: 4 }],
      deliverables: [
        `${primaryGap} current state assessment`, 
        `${primaryProduct} readiness audit`, 
        "Training needs assessment for selected products",
        "Standards & templates documentation"
      ],
      activities: [
        { task: "Stakeholder kickoff meeting", owner: "GRAITEC + Client", status: "milestone" as const },
        { task: `${primaryProduct} environment assessment`, owner: "GRAITEC", status: "task" as const },
        { task: `Define ${primaryGap} improvement roadmap`, owner: "GRAITEC + Client", status: "task" as const }
      ]
    },
    {
      phase: "Phase 2: Implementation",
      weeks: "Weeks 5-12",
      milestones: [{ name: `${primaryProduct} Training Complete`, week: 8 }, { name: "Pilot Complete", week: 12 }],
      deliverables: [
        `${primaryProduct} configured & deployed`, 
        `${secondaryProduct} integration complete`,
        "Training materials for all selected products", 
        "Pilot project using new workflows"
      ],
      activities: [
        { task: `Deploy and configure ${primaryProduct}`, owner: "GRAITEC", status: "task" as const },
        { task: `Core team training on ${primaryProduct}`, owner: "GRAITEC", status: "milestone" as const },
        { task: "Pilot project execution", owner: "Client + GRAITEC", status: "task" as const }
      ]
    },
    {
      phase: "Phase 3: Optimization",
      weeks: "Weeks 13-20",
      milestones: [{ name: "Full Rollout", week: 16 }, { name: "Targets Met", week: 20 }],
      deliverables: [
        "Organization-wide rollout complete", 
        `Advanced ${primaryProduct} workflows`, 
        `${primaryGap} improvement targets achieved`
      ],
      activities: [
        { task: "Company-wide rollout & training", owner: "GRAITEC + Client", status: "task" as const },
        { task: `Advanced ${secondaryProduct} implementation`, owner: "GRAITEC", status: "task" as const },
        { task: "Performance review vs baseline", owner: "GRAITEC", status: "milestone" as const }
      ]
    },
    {
      phase: "Phase 4: Excellence",
      weeks: "Week 21+",
      milestones: [{ name: "Quarterly Review", week: 24 }],
      deliverables: [
        "Quarterly performance reviews", 
        "Continuous improvement roadmap", 
        `Ongoing ${primaryProduct} optimization`
      ],
      activities: [
        { task: "Quarterly business reviews", owner: "GRAITEC + Client", status: "milestone" as const },
        { task: `Continuous ${primaryProduct} support`, owner: "GRAITEC", status: "task" as const }
      ]
    }
  ];
}

export interface MetricsRequest {
  categoryScores: { category: string; score: number; maturityLevel: string }[];
  focusAreas: string[];
  focusSubAreas: string[];
  selectedProducts: string[];
  productsFromUsageData?: string[];
  outcomeStatement?: string;
  industry?: string;
}

export interface TargetMetric {
  metric: string;
  target: string;
}

export async function generateTargetMetrics(request: MetricsRequest): Promise<TargetMetric[]> {
  const client = getOpenAIClient();
  
  const { categoryScores, focusAreas, focusSubAreas, selectedProducts, productsFromUsageData = [], outcomeStatement } = request;

  const avgScore = categoryScores.length > 0
    ? categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
    : 2.5;

  // Only use products from usage data OR selected for purchase
  const allowedProducts = Array.from(new Set([...productsFromUsageData, ...selectedProducts]));
  
  const focusAreasStr = focusAreas.join(", ") || "digital transformation";
  const initiativesStr = focusSubAreas.join(", ") || "process improvement";
  const productsStr = allowedProducts.join(", ") || "BIM solutions";

  const industry = request.industry;
  const industryType = industry === 'MFG' ? 'manufacturing/product development' : 'AEC/construction';
  const systemPrompt = `You are a ${industryType} digital transformation consultant. Return exactly 4 target metrics as a JSON array. No markdown, no explanation, just valid JSON.`;

  const userPrompt = `Generate 4 measurable target metrics that directly support the client's outcome statement. Output valid JSON only.

PRIMARY DRIVER - Outcome Statement:
"${outcomeStatement || 'Improve operational efficiency and reduce design coordination time'}"

IMPORTANT: The metrics MUST directly measure progress toward achieving the outcome statement above. Extract the key goals from the outcome (percentages, timeframes, improvements mentioned) and create metrics that track those specific objectives.

SECONDARY CONTEXT:
- Maturity Score: ${avgScore.toFixed(1)}/5
- Focus Areas: ${focusAreasStr}
- Initiatives: ${initiativesStr}
- Allowed Products (only reference these): ${productsStr}

Scale targets based on maturity (lower maturity = higher improvement potential):
- Score 1-2: Target 35-50% improvements
- Score 2.5-3.5: Target 25-35% improvements  
- Score 3.5-5: Target 15-25% improvements

Return exactly this JSON format (4 metrics):
[
  {"metric": "Short metric name tied to outcome", "target": "XX%"},
  {"metric": "Short metric name tied to outcome", "target": "XX%"},
  {"metric": "Short metric name tied to focus area", "target": "XX%"},
  {"metric": "Short metric name tied to focus area", "target": "XX%"}
]

First 2 metrics should directly measure the outcome statement goals. Last 2 metrics should support the focus areas.`;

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

export interface WorkflowAnalysisResult {
  name: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export async function generateWorkflowAnalysis(
  workflows: string[],
  industry?: string
): Promise<WorkflowAnalysisResult[]> {
  const client = getOpenAIClient();

  const industryContext = industry === 'MFG'
    ? 'manufacturing/product development'
    : 'AEC/architecture, engineering & construction';

  const systemPrompt = `You are an expert Autodesk and GRAITEC workflow consultant specializing in ${industryContext}. Analyze product combinations and provide actionable insights. Return valid JSON only, no markdown.`;

  const graitecCatalog = `
GRAITEC IP (Software Products):
- IDEATE Software Bundle ($7,000): Revit productivity suite (BIMLink, Explorer, Sticky, StyleManager). Best for Revit users.
- GRAITEC FileSync ($5,880): Enterprise file sync between ACC, BIM 360, Procore, SharePoint. Best for cloud collaboration workflows.
- GRAITEC Advance Design ($4,200): FEM structural analysis with bi-directional Revit sync. Best for structural engineering.
- Strucsoft MWF Pro Metal ($3,900): Automated light gauge steel framing for Revit.
- Strucsoft MWF Pro Wood ($3,500): Automated timber framing for Revit.
- GRAITEC PowerPack for Vault ($2,400): 20+ productivity tools for Vault (Property Sync, PDF Publisher, BOM Compare). Best for Vault/PDM users.
- GRAITEC PowerPack for Advance Steel ($1,500): 60+ features for steel detailing, CNC export. Best for Advance Steel users.
- GRAITEC PowerPack for Inventor ($1,200): Productivity toolkit for iCopy, BOM management, batch processing. Best for Inventor users.
- GRAITEC PowerPack for Plant 3D ($980): Workflow automation for P&ID, isometrics. Best for Plant 3D users.
- GRAITEC Advance Workshop ($5,500): MES for rebar, steel, and precast fabrication.

GRAITEC PSO (Professional Services):
- Revit for Architecture Up and Ready ($19,250): Full Revit deployment and configuration.
- Civil 3D Up and Ready ($18,000): Complete Civil 3D implementation.
- Inventor Up and Ready ($10,000): Inventor deployment. Empower Up ($17,500), Innovate ($23,500).
- AutoCAD Electrical Up and Ready ($7,500): Electrical CAD deployment.
- Plant 3D with BIM Collaborate Pro Up and Ready ($11,000): Plant design implementation.
- Vault Professional Up and Ready ($8,500): Complete Vault deployment.
- Vault Health Check ($3,750): Vault environment audit.
- BIM Roadmap Workshop ($2,500): Maturity assessment and improvement plan.
- Revit Architecture Essentials Training ($5,000): Core Revit training.
- Inventor Professional Essentials Training ($8,000): Core Inventor training.
- AutoCAD/AutoCAD Electrical Essentials Training ($5,000): Core AutoCAD training.
- Civil 3D Essentials Training ($5,000): Core Civil 3D training.
- Navisworks Manage Essentials Training ($1,000): Navisworks training.
- Revit Template Creation Services ($13,500): Custom Revit template development.
- GRAITEC ASA Premium Support (from $1,490): Tiered technical support.
`;

  const userPrompt = `Analyze these Autodesk product workflow combinations used by teams in ${industryContext}:

${workflows.map((w, i) => `${i + 1}. ${w}`).join('\n')}

For EACH workflow combination, provide:
- "name": the exact workflow name as given
- "strengths": exactly 3 short bullet points (max 15 words each) on why this combination works well together
- "weaknesses": exactly 3 short bullet points (max 15 words each) on gaps, risks, or inefficiencies in this workflow
- "recommendations": exactly 3 structured recommendations (max 15 words each):
  - recommendations[0]: A specific Autodesk product or feature that would enhance this workflow (prefix with "Autodesk: ")
  - recommendations[1]: A specific GRAITEC PSO service or IP product from the catalog below that addresses the identified weaknesses (prefix with "GRAITEC: " and use the exact catalog name)
  - recommendations[2]: A general workflow best practice or process improvement

GRAITEC Catalog Reference:
${graitecCatalog}

Return a JSON array:
[{"name":"...","strengths":["...","...","..."],"weaknesses":["...","...","..."],"recommendations":["Autodesk: ...","GRAITEC: ...","..."]}]

Rules:
- Be specific to how these Autodesk products integrate and complement each other
- Reference real features, file formats, and interoperability between the products
- The GRAITEC recommendation MUST use an exact product/service name from the catalog above
- Choose the GRAITEC product/service most relevant to the specific products in the workflow
- No markdown, no code blocks, just raw JSON`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 1500,
    temperature: 0.5
  });

  let content = response.choices[0]?.message?.content || "";
  content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) {
      return parsed.map((item: any) => ({
        name: String(item.name || ""),
        strengths: Array.isArray(item.strengths) ? item.strengths.map(String).slice(0, 3) : [],
        weaknesses: Array.isArray(item.weaknesses) ? item.weaknesses.map(String).slice(0, 3) : [],
        recommendations: Array.isArray(item.recommendations) ? item.recommendations.map(String).slice(0, 3) : [],
      }));
    }
  } catch (e) {
    console.error("Failed to parse workflow analysis JSON:", e);
  }

  return workflows.map(name => {
    const lower = name.toLowerCase();
    let autodesk = "Autodesk: Add BIM Collaborate Pro for cloud-based coordination and clash detection";
    let graitec = "GRAITEC: BIM Roadmap Workshop to assess maturity and plan improvements";
    let practice = "Establish standardized templates and naming conventions across the workflow";

    if (lower.includes('revit')) {
      graitec = "GRAITEC: IDEATE Software Bundle ($7,000) for Revit productivity and standards";
    } else if (lower.includes('inventor')) {
      autodesk = "Autodesk: Add Vault Professional for centralized data management and revision control";
      graitec = "GRAITEC: GRAITEC PowerPack for Inventor ($1,200) for BOM and batch processing";
    } else if (lower.includes('civil 3d')) {
      graitec = "GRAITEC: Civil 3D Up and Ready ($18,000) for optimized deployment";
    } else if (lower.includes('navisworks')) {
      autodesk = "Autodesk: Integrate ACC Model Coordination for cloud-based clash detection";
      graitec = "GRAITEC: Navisworks Manage Essentials Training ($1,000) for team skills";
    } else if (lower.includes('plant')) {
      graitec = "GRAITEC: GRAITEC PowerPack for Plant 3D ($980) for P&ID automation";
    } else if (lower.includes('vault')) {
      graitec = "GRAITEC: GRAITEC PowerPack for Vault ($2,400) for Property Sync and BOM Compare";
    } else if (lower.includes('autocad') && lower.includes('electrical')) {
      graitec = "GRAITEC: AutoCAD Electrical Up and Ready ($7,500) for optimized deployment";
    }

    return { name, strengths: ["Strong product integration within the Autodesk ecosystem", "Shared file format compatibility reduces data loss", "Established industry workflow with broad user adoption"], weaknesses: ["Manual data transfer steps between products may cause errors", "License costs can be significant for full workflow coverage", "Training requirements across multiple products"], recommendations: [autodesk, graitec, practice] };
  });
}
