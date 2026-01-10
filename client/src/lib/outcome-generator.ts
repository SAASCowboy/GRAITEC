import type { FlexCandidate } from './excel-parser';

export interface OutcomeContext {
  focusAreas: Set<string>;
  userScores: Record<string, number>;
  selectedServices: string[];
  flexCandidates: FlexCandidate[];
  flexSavings?: number;
  totalSeats?: number;
  focusSubAreas?: string[];
  categoryScores?: { category: string; score: number; maturityLevel: string }[];
}

type MaturityBand = 'foundation' | 'developing' | 'established' | 'advanced';

function getMaturityBand(score: number): MaturityBand {
  if (score <= 2) return 'foundation';
  if (score <= 3) return 'developing';
  if (score <= 4) return 'established';
  return 'advanced';
}

// Research-based AEC/MFG metrics by maturity level
const METRICS_BY_MATURITY: Record<MaturityBand, {
  rfiReduction: string;
  reworkReduction: string;
  timelineCompression: string;
  clashResolution: string;
  complianceRate: string;
  proficiencyGain: string;
  changeOrderReduction: string;
  firstPassYield: string;
}> = {
  foundation: {
    rfiReduction: '40-50%',
    reworkReduction: '25-30%',
    timelineCompression: '15-20%',
    clashResolution: '90%',
    complianceRate: '85%',
    proficiencyGain: '40%',
    changeOrderReduction: '35%',
    firstPassYield: '92%'
  },
  developing: {
    rfiReduction: '30-40%',
    reworkReduction: '20-25%',
    timelineCompression: '12-15%',
    clashResolution: '93%',
    complianceRate: '90%',
    proficiencyGain: '30%',
    changeOrderReduction: '28%',
    firstPassYield: '95%'
  },
  established: {
    rfiReduction: '20-30%',
    reworkReduction: '15-20%',
    timelineCompression: '10-12%',
    clashResolution: '96%',
    complianceRate: '94%',
    proficiencyGain: '20%',
    changeOrderReduction: '20%',
    firstPassYield: '97%'
  },
  advanced: {
    rfiReduction: '10-15%',
    reworkReduction: '10-15%',
    timelineCompression: '8-10%',
    clashResolution: '98%',
    complianceRate: '97%',
    proficiencyGain: '15%',
    changeOrderReduction: '15%',
    firstPassYield: '99%'
  }
};

// Measurable outcomes by focus area with industry-standard metrics
const FOCUS_AREA_OUTCOMES: Record<string, {
  primaryMetric: string;
  secondaryMetric: string;
  tertiaryMetric: string;
}> = {
  'Model Management': {
    primaryMetric: 'design revision cycles',
    secondaryMetric: 'model rework',
    tertiaryMetric: 'data retrieval time'
  },
  'Collaboration & Coordination': {
    primaryMetric: 'RFI volume',
    secondaryMetric: 'coordination conflicts',
    tertiaryMetric: 'decision-making time'
  },
  'CAD/BIM Standards': {
    primaryMetric: 'first-pass quality rate',
    secondaryMetric: 'standards compliance',
    tertiaryMetric: 'documentation errors'
  },
  'Support and Training': {
    primaryMetric: 'team proficiency scores',
    secondaryMetric: 'software adoption rate',
    tertiaryMetric: 'time-to-competency'
  },
  'Project Delivery': {
    primaryMetric: 'project timeline',
    secondaryMetric: 'change order costs',
    tertiaryMetric: 'field rework'
  }
};

const TIMEFRAMES: Record<MaturityBand, string> = {
  foundation: '12 months',
  developing: '9 months',
  established: '6 months',
  advanced: '6 months'
};

function getProductBenefit(service: string): string | null {
  const benefits: Record<string, string> = {
    'Autodesk Construction Cloud': 'cloud-based coordination',
    'BIM Collaborate Pro': 'real-time design collaboration',
    'Navisworks': 'clash detection automation',
    'IDEATE by GRAITEC': 'Revit productivity automation',
    'GRAITEC ASA Premium Support': 'expert-led training',
    'Autodesk Flex': 'optimized license utilization',
    'AutoCAD': 'design documentation efficiency',
    'Revit': 'BIM authoring workflows',
    'Civil 3D': 'infrastructure design automation',
    'Inventor': 'mechanical design productivity'
  };
  
  for (const [key, benefit] of Object.entries(benefits)) {
    if (service.toLowerCase().includes(key.toLowerCase())) {
      return benefit;
    }
  }
  return null;
}

export function generateDynamicOutcome(context: OutcomeContext): string {
  const { focusAreas, categoryScores, selectedServices, focusSubAreas } = context;
  
  const focusAreasList = Array.from(focusAreas);
  
  if (focusAreasList.length === 0) {
    return 'Select focus areas on the Dashboard to generate a customized outcome statement.';
  }

  // Get primary focus area and its maturity
  const primaryFocus = focusAreasList[0];
  const primaryScore = categoryScores?.find(c => c.category === primaryFocus);
  const maturityBand = primaryScore ? getMaturityBand(primaryScore.score) : 'developing';
  const metrics = METRICS_BY_MATURITY[maturityBand];
  const timeframe = TIMEFRAMES[maturityBand];
  const outcomes = FOCUS_AREA_OUTCOMES[primaryFocus];

  // Build outcome with specific metrics
  let statement = `Within <strong>${timeframe}</strong>, reduce <strong>${outcomes?.primaryMetric || 'operational inefficiencies'}</strong> by <strong>${metrics.rfiReduction}</strong>`;
  
  // Add secondary metric based on focus area
  if (focusAreasList.length > 1) {
    const secondaryFocus = focusAreasList[1];
    const secondaryOutcomes = FOCUS_AREA_OUTCOMES[secondaryFocus];
    if (secondaryOutcomes) {
      statement += ` while cutting <strong>${secondaryOutcomes.primaryMetric}</strong> by <strong>${metrics.reworkReduction}</strong>`;
    }
  } else if (outcomes?.secondaryMetric) {
    statement += ` and decrease <strong>${outcomes.secondaryMetric}</strong> by <strong>${metrics.reworkReduction}</strong>`;
  }

  // Add product benefits if selected
  const productBenefits: string[] = [];
  selectedServices.forEach(service => {
    const benefit = getProductBenefit(service);
    if (benefit && productBenefits.length < 2) {
      productBenefits.push(benefit);
    }
  });
  
  if (productBenefits.length > 0) {
    statement += ` through <strong>${productBenefits.join('</strong> and <strong>')}</strong>`;
  }

  // Add focus sub-areas as specific initiatives
  if (focusSubAreas && focusSubAreas.length > 0) {
    const initiatives = focusSubAreas.slice(0, 2).map(area => `<strong>${area}</strong>`);
    statement += `, prioritizing ${initiatives.join(' and ')}`;
  }

  // Add target compliance or quality metric
  if (primaryFocus === 'CAD/BIM Standards') {
    statement += `, achieving <strong>${metrics.firstPassYield}</strong> first-pass quality`;
  } else if (primaryFocus === 'Collaboration & Coordination') {
    statement += `, with <strong>${metrics.clashResolution}</strong> clash resolution rate`;
  } else if (primaryFocus === 'Support and Training') {
    statement += `, increasing team proficiency by <strong>${metrics.proficiencyGain}</strong>`;
  } else if (primaryFocus === 'Project Delivery') {
    statement += `, compressing timelines by <strong>${metrics.timelineCompression}</strong>`;
  }

  statement += '.';
  
  return statement;
}

export function generateOutcomeVariations(context: OutcomeContext, count: number = 5): string[] {
  const { focusAreas, categoryScores, selectedServices, focusSubAreas } = context;
  
  const focusAreasList = Array.from(focusAreas);
  if (focusAreasList.length === 0) return [];
  
  const variations: string[] = [];
  const primaryFocus = focusAreasList[0];
  const primaryScore = categoryScores?.find(c => c.category === primaryFocus);
  const maturityBand = primaryScore ? getMaturityBand(primaryScore.score) : 'developing';
  const metrics = METRICS_BY_MATURITY[maturityBand];
  const timeframe = TIMEFRAMES[maturityBand];

  // Get product benefits
  const productBenefits: string[] = [];
  selectedServices.forEach(service => {
    const benefit = getProductBenefit(service);
    if (benefit) productBenefits.push(benefit);
  });
  const productPhrase = productBenefits.length > 0 
    ? ` through <strong>${productBenefits[0]}</strong>` 
    : '';

  const subAreaPhrase = focusSubAreas && focusSubAreas.length > 0
    ? `, focusing on <strong>${focusSubAreas[0]}</strong>`
    : '';

  const metricVariations = [
    { metric: 'RFI volume', value: metrics.rfiReduction },
    { metric: 'design rework', value: metrics.reworkReduction },
    { metric: 'project timeline', value: metrics.timelineCompression },
    { metric: 'change order costs', value: metrics.changeOrderReduction },
    { metric: 'coordination conflicts', value: metrics.rfiReduction }
  ];

  for (let i = 0; i < count; i++) {
    const metricPair = metricVariations[i % metricVariations.length];
    const secondMetric = metricVariations[(i + 1) % metricVariations.length];
    
    let variation = '';
    
    switch (i % 5) {
      case 0:
        variation = `Reduce <strong>${metricPair.metric}</strong> by <strong>${metricPair.value}</strong> and cut <strong>${secondMetric.metric}</strong> by <strong>${secondMetric.value}</strong> within ${timeframe}${productPhrase}${subAreaPhrase}.`;
        break;
      case 1:
        variation = `Within ${timeframe}, achieve <strong>${metricPair.value}</strong> reduction in <strong>${metricPair.metric}</strong>${productPhrase}, with <strong>${metrics.clashResolution}</strong> pre-construction clash resolution${subAreaPhrase}.`;
        break;
      case 2:
        variation = `Deliver <strong>${metricPair.value}</strong> improvement in <strong>${metricPair.metric}</strong> and <strong>${metrics.firstPassYield}</strong> first-pass quality within ${timeframe}${productPhrase}.`;
        break;
      case 3:
        variation = `Compress <strong>${secondMetric.metric}</strong> by <strong>${secondMetric.value}</strong> while increasing team proficiency by <strong>${metrics.proficiencyGain}</strong> over ${timeframe}${productPhrase}${subAreaPhrase}.`;
        break;
      case 4:
        variation = `Target <strong>${metricPair.value}</strong> reduction in <strong>${metricPair.metric}</strong> and <strong>${metrics.complianceRate}</strong> standards compliance within ${timeframe}${productPhrase}.`;
        break;
    }
    
    variations.push(variation);
  }
  
  return variations;
}
