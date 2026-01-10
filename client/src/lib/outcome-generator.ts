import type { FlexCandidate } from './excel-parser';

export interface OutcomeContext {
  focusAreas: Set<string>;
  userScores: Record<string, number>;
  selectedServices: string[];
  flexCandidates: FlexCandidate[];
  flexSavings?: number;
  totalSeats?: number;
  cadBimSubAreas?: string[];
}

interface OutcomeTemplate {
  id: string;
  focusArea: string;
  maturityBand: 'low' | 'medium' | 'high';
  purpose: string;
  metric: string;
  actionLever: string;
  timebound: string;
  tags: string[];
}

const MATURITY_TARGETS: Record<'low' | 'medium' | 'high', { improvement: string; timeframe: string; stretch: string }> = {
  low: { improvement: '40%', timeframe: '12 months', stretch: '50%' },
  medium: { improvement: '25%', timeframe: '9 months', stretch: '35%' },
  high: { improvement: '15%', timeframe: '6 months', stretch: '20%' }
};

const FOCUS_VERBS: Record<string, string[]> = {
  'Model Management': ['streamline', 'optimize', 'standardize', 'accelerate', 'enhance'],
  'Collaboration & Coordination': ['improve', 'strengthen', 'unify', 'integrate', 'synchronize'],
  'CAD/BIM Standards': ['establish', 'enforce', 'implement', 'formalize', 'deploy'],
  'Support and Training': ['develop', 'build', 'cultivate', 'expand', 'empower'],
  'Project Delivery': ['accelerate', 'optimize', 'enhance', 'transform', 'elevate']
};

const PURPOSE_TEMPLATES: Record<string, string[]> = {
  'Model Management': [
    'Achieve enterprise-wide model management excellence',
    'Transform model lifecycle management practices',
    'Establish industry-leading model governance',
    'Optimize model creation and maintenance workflows',
    'Streamline design-to-production model pipelines'
  ],
  'Collaboration & Coordination': [
    'Enable seamless cross-functional collaboration',
    'Establish real-time project coordination capabilities',
    'Transform team collaboration through cloud adoption',
    'Unify design review and approval workflows',
    'Build connected project delivery ecosystems'
  ],
  'CAD/BIM Standards': [
    'Implement organization-wide BIM standards compliance',
    'Establish automated quality assurance frameworks',
    'Deploy consistent design standards across teams',
    'Formalize CAD/BIM governance policies',
    'Create industry-compliant documentation standards'
  ],
  'Support and Training': [
    'Build a center of excellence for design technology',
    'Develop comprehensive skills development programs',
    'Cultivate internal expertise and knowledge sharing',
    'Establish continuous learning frameworks',
    'Create sustainable competency development paths'
  ],
  'Project Delivery': [
    'Accelerate project delivery timelines significantly',
    'Transform project execution efficiency',
    'Optimize end-to-end project workflows',
    'Achieve measurable delivery performance gains',
    'Establish predictable project outcomes'
  ]
};

const METRIC_TEMPLATES: Record<string, Record<'low' | 'medium' | 'high', string[]>> = {
  'Model Management': {
    low: [
      'reducing model rework by {improvement} through standardized templates',
      'decreasing design revision cycles by {improvement}',
      'cutting model-related errors by {improvement} via automated validation'
    ],
    medium: [
      'improving model reuse rates by {improvement}',
      'accelerating model production by {improvement}',
      'reducing model review time by {improvement}'
    ],
    high: [
      'achieving {improvement} faster model updates',
      'optimizing model performance by {improvement}',
      'enhancing model accuracy by {improvement}'
    ]
  },
  'Collaboration & Coordination': {
    low: [
      'reducing RFI volume by {improvement} through improved coordination',
      'decreasing coordination conflicts by {improvement}',
      'cutting design coordination time by {improvement}'
    ],
    medium: [
      'improving team response times by {improvement}',
      'accelerating review cycles by {improvement}',
      'reducing communication delays by {improvement}'
    ],
    high: [
      'achieving {improvement} faster decision-making',
      'optimizing coordination meetings by {improvement}',
      'enhancing cross-team visibility by {improvement}'
    ]
  },
  'CAD/BIM Standards': {
    low: [
      'achieving {improvement} standards compliance across projects',
      'reducing non-compliant deliverables by {improvement}',
      'establishing {improvement} automated quality gates'
    ],
    medium: [
      'improving template adoption by {improvement}',
      'accelerating standards deployment by {improvement}',
      'reducing quality issues by {improvement}'
    ],
    high: [
      'achieving {improvement} first-pass quality rates',
      'optimizing compliance checking by {improvement}',
      'enhancing standards governance by {improvement}'
    ]
  },
  'Support and Training': {
    low: [
      'reducing support ticket volume by {improvement} through training',
      'decreasing onboarding time by {improvement}',
      'building competency in {improvement} of critical workflows'
    ],
    medium: [
      'improving tool proficiency by {improvement}',
      'accelerating skill development by {improvement}',
      'reducing training gaps by {improvement}'
    ],
    high: [
      'achieving {improvement} higher productivity per user',
      'optimizing knowledge transfer by {improvement}',
      'enhancing self-sufficiency by {improvement}'
    ]
  },
  'Project Delivery': {
    low: [
      'reducing project delays by {improvement}',
      'decreasing delivery cycle time by {improvement}',
      'cutting project overruns by {improvement}'
    ],
    medium: [
      'improving on-time delivery by {improvement}',
      'accelerating milestone completion by {improvement}',
      'reducing rework cycles by {improvement}'
    ],
    high: [
      'achieving {improvement} faster project completion',
      'optimizing resource utilization by {improvement}',
      'enhancing predictability by {improvement}'
    ]
  }
};

const SERVICE_ACTION_LEVERS: Record<string, string[]> = {
  'IDEATE by GRAITEC': [
    'leveraging IDEATE automation for Revit workflows',
    'implementing IDEATE productivity tools',
    'deploying IDEATE for enhanced Revit capabilities',
    'utilizing IDEATE productivity enhancements',
    'implementing IDEATE workflow automation'
  ],
  'BIM Collaborate Pro': [
    'implementing cloud-based collaboration with BIM Collaborate Pro',
    'establishing real-time coordination through ACC',
    'deploying centralized project management'
  ],
  'Autodesk Docs': [
    'centralizing document management with Autodesk Docs',
    'implementing cloud-based file sharing',
    'deploying connected document workflows'
  ],
  'Training': [
    'through comprehensive training programs',
    'via structured competency development',
    'with targeted skills workshops'
  ],
  'BIM Standards Development': [
    'by implementing formal BIM standards',
    'through standardized workflows and templates',
    'via governance frameworks and quality gates'
  ],
  'Support Services': [
    'with dedicated technical support resources',
    'through proactive support engagement',
    'via enhanced support coverage'
  ],
  'Flex Optimization': [
    'by optimizing Flex token utilization',
    'through strategic license management',
    'via usage-based licensing strategies'
  ]
};

const TIMEBOUND_TEMPLATES = [
  'within {timeframe}',
  'over the next {timeframe}',
  'achieving results in {timeframe}',
  'with measurable outcomes in {timeframe}',
  'targeting completion within {timeframe}'
];

function getMaturityBand(score: number): 'low' | 'medium' | 'high' {
  if (score <= 2) return 'low';
  if (score <= 3.5) return 'medium';
  return 'high';
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickDeterministic<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function detectProducts(services: string[]): string[] {
  const products: string[] = [];
  const serviceStr = services.join(' ').toLowerCase();
  
  if (serviceStr.includes('ideate') || serviceStr.includes('powerpack')) products.push('IDEATE by GRAITEC');
  if (serviceStr.includes('bim collaborate') || serviceStr.includes('acc')) products.push('BIM Collaborate Pro');
  if (serviceStr.includes('docs') || serviceStr.includes('document')) products.push('Autodesk Docs');
  if (serviceStr.includes('training') || serviceStr.includes('workshop')) products.push('Training');
  if (serviceStr.includes('standard') || serviceStr.includes('template')) products.push('BIM Standards Development');
  if (serviceStr.includes('support')) products.push('Support Services');
  if (serviceStr.includes('flex')) products.push('Flex Optimization');
  
  return products;
}

function calculateUsageMetrics(flexCandidates: FlexCandidate[]): { totalDays: number; topProducts: string[]; candidateCount: number } {
  const productCounts: Record<string, number> = {};
  let totalDays = 0;
  
  flexCandidates.forEach(candidate => {
    totalDays += candidate.daysUsed || 0;
    if (candidate.product) {
      productCounts[candidate.product] = (productCounts[candidate.product] || 0) + 1;
    }
  });
  
  const topProducts = Object.entries(productCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);
  
  return { totalDays, topProducts, candidateCount: flexCandidates.length };
}

export function generateDynamicOutcome(context: OutcomeContext): string {
  const { focusAreas, userScores, selectedServices, flexCandidates, flexSavings, cadBimSubAreas } = context;
  
  const focusAreasList = Array.from(focusAreas);
  if (focusAreasList.length === 0) {
    return 'Select focus areas on the Dashboard to generate a customized outcome statement aligned with your strategic priorities.';
  }
  
  const primaryFocus = focusAreasList[0];
  const secondaryFocus = focusAreasList[1];
  const primaryScore = userScores[primaryFocus] || 2;
  const primaryBand = getMaturityBand(primaryScore);
  const targets = MATURITY_TARGETS[primaryBand];
  
  const detectedProducts = detectProducts(selectedServices);
  const usageMetrics = calculateUsageMetrics(flexCandidates);
  
  const seed = focusAreasList.length + Math.floor(primaryScore * 10) + selectedServices.length;
  
  const purposes = PURPOSE_TEMPLATES[primaryFocus] || PURPOSE_TEMPLATES['Project Delivery'];
  const purpose = pickDeterministic(purposes, seed);
  
  const metrics = METRIC_TEMPLATES[primaryFocus]?.[primaryBand] || METRIC_TEMPLATES['Project Delivery'][primaryBand];
  let metric = pickDeterministic(metrics, seed + 1);
  metric = metric.replace('{improvement}', targets.improvement);
  
  let actionLever = '';
  if (detectedProducts.length > 0) {
    const primaryProduct = detectedProducts[0];
    const levers = SERVICE_ACTION_LEVERS[primaryProduct] || SERVICE_ACTION_LEVERS['Training'];
    actionLever = pickDeterministic(levers, seed + 2);
  } else if (selectedServices.length > 0) {
    actionLever = `through ${selectedServices[0].toLowerCase()} implementation`;
  } else {
    actionLever = 'through strategic workflow optimization';
  }
  
  const timeboundTemplate = pickDeterministic(TIMEBOUND_TEMPLATES, seed + 3);
  const timebound = timeboundTemplate.replace('{timeframe}', targets.timeframe);
  
  let statement = `${purpose} by ${metric} ${actionLever}, ${timebound}.`;
  
  if (secondaryFocus && focusAreasList.length > 1) {
    const secondaryScore = userScores[secondaryFocus] || 2;
    const secondaryBand = getMaturityBand(secondaryScore);
    const secondaryTargets = MATURITY_TARGETS[secondaryBand];
    const secondaryMetrics = METRIC_TEMPLATES[secondaryFocus]?.[secondaryBand] || METRIC_TEMPLATES['Project Delivery'][secondaryBand];
    let secondaryMetric = pickDeterministic(secondaryMetrics, seed + 4);
    secondaryMetric = secondaryMetric.replace('{improvement}', secondaryTargets.improvement);
    
    statement += ` Additionally, ${secondaryMetric}.`;
  }
  
  if (cadBimSubAreas && cadBimSubAreas.length > 0 && focusAreasList.includes('CAD/BIM Standards')) {
    const boldAreas = cadBimSubAreas.map(area => `<strong>${area}</strong>`);
    const areasList = boldAreas.join(', ');
    statement += ` Key focus areas include: ${areasList}.`;
  }
  
  if (flexSavings && flexSavings > 0) {
    statement += ` This approach targets $${flexSavings.toLocaleString()} in annual Flex token optimization.`;
  } else if (usageMetrics.candidateCount > 0) {
    statement += ` Analysis identified ${usageMetrics.candidateCount} Flex optimization candidates across ${usageMetrics.topProducts.slice(0, 2).join(' and ') || 'key products'}.`;
  }
  
  return statement;
}

export function generateOutcomeVariations(context: OutcomeContext, count: number = 3): string[] {
  const variations: string[] = [];
  const { focusAreas, userScores, selectedServices } = context;
  
  const focusAreasList = Array.from(focusAreas);
  if (focusAreasList.length === 0) return [];
  
  for (let i = 0; i < count; i++) {
    const primaryFocus = focusAreasList[i % focusAreasList.length];
    const primaryScore = userScores[primaryFocus] || 2;
    const primaryBand = getMaturityBand(primaryScore);
    const targets = MATURITY_TARGETS[primaryBand];
    
    const purposes = PURPOSE_TEMPLATES[primaryFocus] || PURPOSE_TEMPLATES['Project Delivery'];
    const purpose = purposes[i % purposes.length];
    
    const metrics = METRIC_TEMPLATES[primaryFocus]?.[primaryBand] || METRIC_TEMPLATES['Project Delivery'][primaryBand];
    let metric = metrics[i % metrics.length];
    metric = metric.replace('{improvement}', targets.improvement);
    
    const detectedProducts = detectProducts(selectedServices);
    let actionLever = 'through strategic optimization initiatives';
    if (detectedProducts.length > i) {
      const levers = SERVICE_ACTION_LEVERS[detectedProducts[i]] || SERVICE_ACTION_LEVERS['Training'];
      actionLever = levers[0];
    }
    
    const timebound = TIMEBOUND_TEMPLATES[i % TIMEBOUND_TEMPLATES.length].replace('{timeframe}', targets.timeframe);
    
    variations.push(`${purpose} by ${metric} ${actionLever}, ${timebound}.`);
  }
  
  return variations;
}

export const OUTCOME_TEMPLATE_COUNT = 
  Object.keys(PURPOSE_TEMPLATES).length * 5 * 
  3 * 3 * 
  Object.keys(SERVICE_ACTION_LEVERS).length * 3 * 
  TIMEBOUND_TEMPLATES.length;
