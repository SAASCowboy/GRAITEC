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

const TIMEFRAMES: Record<MaturityBand, string> = {
  foundation: '12 months',
  developing: '9 months',
  established: '6 months',
  advanced: '6 months'
};

const IMPROVEMENT_TARGETS: Record<MaturityBand, string> = {
  foundation: '40%',
  developing: '30%',
  established: '20%',
  advanced: '15%'
};

const FOCUS_AREA_METRICS: Record<string, { metric: string; action: string }> = {
  'Model Management': { 
    metric: 'model rework reduction', 
    action: 'standardized data environment workflows' 
  },
  'Collaboration & Coordination': { 
    metric: 'coordination efficiency', 
    action: 'cloud-based collaboration and clash detection' 
  },
  'CAD/BIM Standards': { 
    metric: 'standards compliance', 
    action: 'automated quality control and templates' 
  },
  'Support and Training': { 
    metric: 'team proficiency', 
    action: 'structured training and certification programs' 
  },
  'Project Delivery': { 
    metric: 'delivery timeline', 
    action: 'digital project delivery optimization' 
  }
};

function getProductCategories(selectedServices: string[]): { graitec: string[]; autodesk: string[] } {
  const graitec: string[] = [];
  const autodesk: string[] = [];
  
  selectedServices.forEach(service => {
    if (service.toLowerCase().includes('graitec') || 
        service.toLowerCase().includes('ideate') ||
        service.toLowerCase().includes('powerpack') ||
        service.toLowerCase().includes('asa premium')) {
      graitec.push(service);
    } else {
      autodesk.push(service);
    }
  });
  
  return { graitec, autodesk };
}

function formatProductList(products: string[]): string {
  if (products.length === 0) return '';
  if (products.length === 1) return products[0];
  if (products.length === 2) return `${products[0]} and ${products[1]}`;
  return `${products.slice(0, -1).join(', ')}, and ${products[products.length - 1]}`;
}

export function generateDynamicOutcome(context: OutcomeContext): string {
  const { focusAreas, categoryScores, selectedServices, flexSavings, focusSubAreas } = context;
  
  const focusAreasList = Array.from(focusAreas);
  
  if (focusAreasList.length === 0) {
    return 'Select focus areas on the Dashboard to generate a customized outcome statement.';
  }

  // Determine primary focus area and its score
  const primaryFocus = focusAreasList[0];
  const primaryScore = categoryScores?.find(c => c.category === primaryFocus);
  const maturityBand = primaryScore ? getMaturityBand(primaryScore.score) : 'developing';
  const timeframe = TIMEFRAMES[maturityBand];
  const improvement = IMPROVEMENT_TARGETS[maturityBand];
  
  // Get metrics for focus areas
  const primaryMetrics = FOCUS_AREA_METRICS[primaryFocus] || { metric: 'operational efficiency', action: 'process optimization' };
  
  // Build the outcome statement
  let statement = `Within ${timeframe}, achieve <strong>${improvement}</strong> improvement in <strong>${primaryMetrics.metric}</strong> through ${primaryMetrics.action}`;
  
  // Add secondary focus area if present
  if (focusAreasList.length > 1) {
    const secondaryFocus = focusAreasList[1];
    const secondaryMetrics = FOCUS_AREA_METRICS[secondaryFocus];
    if (secondaryMetrics) {
      statement += ` while enhancing <strong>${secondaryMetrics.metric}</strong>`;
    }
  }
  
  // Add selected products
  const { graitec, autodesk } = getProductCategories(selectedServices);
  const allProducts = [...graitec, ...autodesk];
  
  if (allProducts.length > 0) {
    const productList = formatProductList(allProducts.slice(0, 3));
    statement += `, leveraging <strong>${productList}</strong>`;
  }
  
  // Add focus sub-areas as bold key initiatives
  if (focusSubAreas && focusSubAreas.length > 0) {
    const subAreasList = focusSubAreas.slice(0, 3).map(area => `<strong>${area}</strong>`);
    statement += `, with key initiatives in ${subAreasList.join(', ')}`;
  }
  
  // Add flex savings if significant
  if (flexSavings && flexSavings > 0) {
    statement += `, targeting <strong>$${flexSavings.toLocaleString()}</strong> in annual Flex token optimization`;
  }
  
  statement += '.';
  
  return statement;
}

export function generateOutcomeVariations(context: OutcomeContext, count: number = 5): string[] {
  const { focusAreas, categoryScores, selectedServices, flexSavings, focusSubAreas } = context;
  
  const focusAreasList = Array.from(focusAreas);
  if (focusAreasList.length === 0) return [];
  
  const variations: string[] = [];
  const primaryFocus = focusAreasList[0];
  const primaryScore = categoryScores?.find(c => c.category === primaryFocus);
  const maturityBand = primaryScore ? getMaturityBand(primaryScore.score) : 'developing';
  
  const timeframes = ['6 months', '9 months', '12 months'];
  const improvements = ['20%', '25%', '30%', '35%', '40%'];
  
  const { graitec, autodesk } = getProductCategories(selectedServices);
  const allProducts = [...graitec, ...autodesk];
  const productPhrase = allProducts.length > 0 
    ? `, powered by <strong>${formatProductList(allProducts.slice(0, 2))}</strong>` 
    : '';
  
  const subAreasPhrase = focusSubAreas && focusSubAreas.length > 0
    ? `, focusing on <strong>${focusSubAreas[0]}</strong>`
    : '';
  
  const flexPhrase = flexSavings && flexSavings > 0
    ? ` and <strong>$${flexSavings.toLocaleString()}</strong> annual savings`
    : '';

  for (let i = 0; i < count; i++) {
    const timeframe = timeframes[i % timeframes.length];
    const improvement = improvements[i % improvements.length];
    const primaryMetrics = FOCUS_AREA_METRICS[focusAreasList[i % focusAreasList.length]] || FOCUS_AREA_METRICS[primaryFocus];
    
    let variation = '';
    
    switch (i % 5) {
      case 0:
        variation = `Deliver <strong>${improvement}</strong> ${primaryMetrics.metric} gains within ${timeframe} through ${primaryMetrics.action}${productPhrase}${subAreasPhrase}${flexPhrase}.`;
        break;
      case 1:
        variation = `Within ${timeframe}, transform ${primaryMetrics.metric} by <strong>${improvement}</strong> via ${primaryMetrics.action}${productPhrase}${flexPhrase}.`;
        break;
      case 2:
        variation = `Achieve <strong>${improvement}</strong> improvement in ${primaryMetrics.metric} over ${timeframe}${productPhrase}${subAreasPhrase}.`;
        break;
      case 3:
        variation = `Target <strong>${improvement}</strong> ${primaryMetrics.metric} enhancement within ${timeframe} using ${primaryMetrics.action}${productPhrase}${flexPhrase}.`;
        break;
      case 4:
        variation = `Drive <strong>${improvement}</strong> gains in ${primaryMetrics.metric} by ${timeframe} through ${primaryMetrics.action}${subAreasPhrase}${flexPhrase}.`;
        break;
    }
    
    variations.push(variation);
  }
  
  return variations;
}
