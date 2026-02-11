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

// Calculate precise improvement target based on exact score (not bands)
function calculateImprovementTarget(score: number): number {
  // Linear interpolation: score 1 = 50%, score 5 = 10%
  const maxImprovement = 50;
  const minImprovement = 10;
  const normalizedScore = Math.max(1, Math.min(5, score));
  return Math.round(maxImprovement - ((normalizedScore - 1) / 4) * (maxImprovement - minImprovement));
}

function calculateTimeframe(score: number): string {
  if (score <= 2) return '12 months';
  if (score <= 3) return '9 months';
  if (score <= 4) return '6 months';
  return '6 months';
}

// Intelligent product-to-outcome mapping with specific metrics
const PRODUCT_OUTCOMES: Record<string, { metric: string; improvement: string; action: string }> = {
  'Autodesk Construction Cloud': { 
    metric: 'project coordination efficiency', 
    improvement: '35%', 
    action: 'unified cloud platform adoption' 
  },
  'BIM Collaborate Pro': { 
    metric: 'design review cycles', 
    improvement: '40%', 
    action: 'real-time co-authoring workflows' 
  },
  'BIM Collaborate': { 
    metric: 'cross-team coordination time', 
    improvement: '30%', 
    action: 'cloud-based model sharing' 
  },
  'Navisworks': { 
    metric: 'pre-construction clash resolution', 
    improvement: '95%', 
    action: 'automated clash detection' 
  },
  'IDEATE by GRAITEC': { 
    metric: 'Revit task completion time', 
    improvement: '45%', 
    action: 'productivity automation tools' 
  },
  'GRAITEC ASA Premium Support': { 
    metric: 'team certification rates', 
    improvement: '80%', 
    action: 'expert-led training programs' 
  },
  'Autodesk Flex': { 
    metric: 'license utilization efficiency', 
    improvement: '60%', 
    action: 'flexible token management' 
  },
  'AutoCAD': { 
    metric: 'documentation output', 
    improvement: '25%', 
    action: 'standardized CAD workflows' 
  },
  'Revit': { 
    metric: 'model production velocity', 
    improvement: '30%', 
    action: 'BIM authoring optimization' 
  },
  'Civil 3D': { 
    metric: 'infrastructure design cycles', 
    improvement: '35%', 
    action: 'civil engineering automation' 
  },
  'Inventor': { 
    metric: 'mechanical design iterations', 
    improvement: '40%', 
    action: 'parametric modeling workflows' 
  },
  'Fusion': { 
    metric: 'product development timeline', 
    improvement: '30%', 
    action: 'integrated CAD/CAM/CAE' 
  },
  'Vault': { 
    metric: 'file search and retrieval time', 
    improvement: '70%', 
    action: 'centralized data management' 
  },
  'Docs': { 
    metric: 'document accessibility', 
    improvement: '50%', 
    action: 'cloud document control' 
  },
  // MFG-specific products
  'Vault Professional': { 
    metric: 'file search and retrieval time', 
    improvement: '54%', 
    action: 'centralized PDM deployment' 
  },
  'Fusion Manage': { 
    metric: 'ECO cycle time', 
    improvement: '40%', 
    action: 'cloud PLM workflows' 
  },
  'PowerPack for Vault': { 
    metric: 'administrative overhead', 
    improvement: '40%', 
    action: 'automated PDM workflows' 
  },
  'PowerPack for Inventor': { 
    metric: 'design task completion time', 
    improvement: '30%', 
    action: 'productivity automation tools' 
  },
  'GRAITEC FileSync': { 
    metric: 'manual file management time', 
    improvement: '70%', 
    action: 'automated file synchronization' 
  },
  'GRAITEC CMS': { 
    metric: 'CNC programming time', 
    improvement: '50%', 
    action: 'CAD-to-machine automation' 
  },
  'Advance Workshop': { 
    metric: 'shop floor throughput', 
    improvement: '25%', 
    action: 'MES implementation' 
  },
  'Autodesk Build Unlimited': { 
    metric: 'design-to-fabrication coordination', 
    improvement: '35%', 
    action: 'construction management platform' 
  },
  'PowerMill': { 
    metric: 'machining cycle time', 
    improvement: '30%', 
    action: 'advanced 5-axis CAM' 
  },
  'Fusion 360': { 
    metric: 'design-to-manufacturing timeline', 
    improvement: '35%', 
    action: 'integrated CAD/CAM platform' 
  },
  'Autodesk Fusion 360 with HSMWorks': { 
    metric: 'design-to-manufacturing timeline', 
    improvement: '40%', 
    action: 'integrated CAD/CAM/CAE platform' 
  },
  'PowerPack for Advance Steel': { 
    metric: 'steel detailing time', 
    improvement: '40%', 
    action: 'advanced detailing automation' 
  },
  'PowerPack for Plant 3D': { 
    metric: 'plant design documentation time', 
    improvement: '50%', 
    action: 'workflow automation tools' 
  },
  'AutoCAD Plant 3D': { 
    metric: 'plant design productivity', 
    improvement: '74%', 
    action: 'spec-driven piping design' 
  },
  'Moldflow': { 
    metric: 'mold rework costs', 
    improvement: '50%', 
    action: 'injection molding simulation' 
  },
  'Autodesk Moldflow': { 
    metric: 'mold rework costs', 
    improvement: '50%', 
    action: 'injection molding simulation' 
  },
  'Upchain': { 
    metric: 'PLM deployment time', 
    improvement: '85%', 
    action: 'cloud-native PLM adoption' 
  },
  'Autodesk Upchain': { 
    metric: 'PLM deployment time', 
    improvement: '85%', 
    action: 'cloud-native PLM adoption' 
  },
  'HSMWorks': { 
    metric: 'CAM programming time', 
    improvement: '40%', 
    action: 'integrated CAD/CAM workflows' 
  },
  'AutoCAD Electrical Essentials Training': { 
    metric: 'electrical design proficiency', 
    improvement: '50%', 
    action: 'structured skills development' 
  },
  'AutoCAD Electrical Up and Ready': { 
    metric: 'electrical design standardization', 
    improvement: '60%', 
    action: 'template and library deployment' 
  },
  'AutoCAD Electrical Empower Up': { 
    metric: 'electrical workflow efficiency', 
    improvement: '35%', 
    action: 'process optimization' 
  },
  'Inventor Professional Essentials Training': { 
    metric: '3D design proficiency', 
    improvement: '45%', 
    action: 'foundational skills training' 
  },
  'Inventor Up and Ready': { 
    metric: 'design standardization', 
    improvement: '55%', 
    action: 'template deployment' 
  },
  'Inventor Empower Up': { 
    metric: 'design automation', 
    improvement: '40%', 
    action: 'iLogic rule development' 
  },
  'Inventor Innovate': { 
    metric: 'design-to-manufacturing cycle', 
    improvement: '50%', 
    action: 'digital transformation' 
  },
  'Vault Health Check': { 
    metric: 'PDM system performance', 
    improvement: '30%', 
    action: 'environment optimization' 
  },
  'Plant 3D User Essentials Training': { 
    metric: 'plant design proficiency', 
    improvement: '50%', 
    action: 'structured training' 
  },
  'Plant 3D with BIM Collaborate Pro Up and Ready': { 
    metric: 'collaborative plant design', 
    improvement: '60%', 
    action: 'cloud-connected deployment' 
  },
  'Plant Roadmap Workshop': { 
    metric: 'strategic alignment', 
    improvement: '40%', 
    action: 'transformation planning' 
  },
  'AutoCAD Electrical Innovate': { 
    metric: 'electrical design digital thread', 
    improvement: '55%', 
    action: 'strategic transformation' 
  },
  'Inventor Professional Intermediate Training': { 
    metric: 'advanced modeling skills', 
    improvement: '40%', 
    action: 'frame and routing training' 
  },
  'Inventor Professional Productivity Training': { 
    metric: 'design automation capability', 
    improvement: '50%', 
    action: 'iLogic automation training' 
  },
  'Vault Professional with Numbering Up and Ready': { 
    metric: 'part number consistency', 
    improvement: '95%', 
    action: 'automated numbering deployment' 
  },
  'Vault Professional with Numbering and Data Loading Up and Ready': { 
    metric: 'legacy data accessibility', 
    improvement: '80%', 
    action: 'data migration services' 
  },
  'Vault Professional with Items Empower Up': { 
    metric: 'BOM management efficiency', 
    improvement: '45%', 
    action: 'item-based workflows' 
  },
  'Vault One Step Upgrade': { 
    metric: 'system currency', 
    improvement: '100%', 
    action: 'managed version upgrade' 
  },
  'Vault Professional with Fusion Manage Innovate': { 
    metric: 'enterprise PLM integration', 
    improvement: '60%', 
    action: 'PDM to cloud PLM connection' 
  },
  'Vault Professional with Engineering Change Orders Empower Up': { 
    metric: 'ECO cycle time', 
    improvement: '45%', 
    action: 'change workflow automation' 
  }
};

// Sub-area specific metrics for targeted initiatives
const SUB_AREA_METRICS: Record<string, { metric: string; target: string }> = {
  // Model Management
  "Common Data Environment (CDE) Strategy & Implementation": { metric: "single source of truth adoption", target: "100%" },
  "File Organization & Version Control": { metric: "version conflict incidents", target: "zero" },
  "Information Requirements (EIR/AIR) Definition": { metric: "data exchange compliance", target: "95%" },
  "BIM Execution Plan (BEP) Development": { metric: "project kickoff efficiency", target: "40%" },
  "Data Security & Access Control": { metric: "unauthorized access incidents", target: "zero" },
  "Lifecycle Information Handover": { metric: "FM data completeness", target: "98%" },
  
  // Collaboration & Coordination
  "Real-time Design Collaboration & Worksharing": { metric: "concurrent editing adoption", target: "85%" },
  "Model Federation & Multi-discipline Coordination": { metric: "coordination meeting efficiency", target: "50%" },
  "Clash Detection & Issue Resolution": { metric: "pre-construction clash resolution", target: "95%" },
  "Cloud Platform Configuration & Permissions": { metric: "platform adoption rate", target: "90%" },
  "Communication Protocols & Stakeholder Alignment": { metric: "stakeholder response time", target: "24 hours" },
  "Change Management & Review Workflows": { metric: "change order processing time", target: "40%" },
  
  // CAD/BIM Standards
  "Data & Information Management (ISO 19650 / CDE strategy)": { metric: "ISO 19650 compliance", target: "100%" },
  "Model Structure & Authoring Practices": { metric: "model audit pass rate", target: "95%" },
  "Classification & Naming Conventions": { metric: "naming compliance", target: "98%" },
  "Interoperability & Open Standards": { metric: "IFC exchange success rate", target: "95%" },
  "Collaboration & Model Coordination Workflows": { metric: "coordination efficiency", target: "40%" },
  "Automation, Templates & Quality Control": { metric: "first-pass quality rate", target: "92%" },
  
  // Support and Training
  "Skills Assessment & Gap Analysis": { metric: "competency baseline coverage", target: "100%" },
  "Role-based Learning Paths & Certification": { metric: "certification completion", target: "85%" },
  "Software Proficiency Development": { metric: "feature utilization rate", target: "70%" },
  "Process & Workflow Training": { metric: "workflow adoption", target: "90%" },
  "Continuous Learning & Knowledge Sharing": { metric: "knowledge base contributions", target: "monthly" },
  "Change Management & Adoption Support": { metric: "technology adoption rate", target: "80%" },
  
  // Project Delivery
  "Digital Delivery Strategy & Planning": { metric: "digital maturity score", target: "Level 3+" },
  "Construction Sequencing & 4D/5D BIM": { metric: "schedule visualization adoption", target: "100%" },
  "Field Technology Integration & Mobile Access": { metric: "field data capture rate", target: "95%" },
  "Quality Control & As-built Documentation": { metric: "as-built accuracy", target: "98%" },
  "Sustainability & Lifecycle Performance": { metric: "energy model accuracy", target: "90%" },
  "Digital Twin & Facilities Handover": { metric: "operational data readiness", target: "100%" },
  
  // MFG - Data Management
  "PDM Strategy & Implementation": { metric: "PDM adoption rate", target: "95%" },
  "Version Control & Revision Management": { metric: "version conflict incidents", target: "zero" },
  "BOM Management & Accuracy": { metric: "BOM accuracy rate", target: "99%" },
  "File Organization & Search Optimization": { metric: "file search time reduction", target: "54%" },
  "Engineering Data Security & IP Protection": { metric: "security compliance", target: "100%" },
  "Multi-site Data Synchronization": { metric: "sync reliability", target: "99.9%" },
  
  // MFG - PLM
  "Change Management (ECR/ECO) Workflows": { metric: "ECO cycle time reduction", target: "40%" },
  "Supplier Collaboration & Portals": { metric: "supplier response time", target: "48 hours" },
  "New Product Introduction (NPI)": { metric: "NPI cycle time reduction", target: "25%" },
  "Quality Management & Compliance": { metric: "first-pass quality rate", target: "95%" },
  "PDM-to-PLM Integration": { metric: "data sync accuracy", target: "100%" },
  "Cross-functional Visibility": { metric: "stakeholder visibility", target: "real-time" },
  
  // MFG - Construction Convergence (ACC Build capabilities)
  "ACC Build Document Control & Publishing": { metric: "document access time for external stakeholders", target: "90% reduction" },
  "Submittal Management (ACC Build)": { metric: "submittal cycle time", target: "60% reduction" },
  "RFI Workflows (ACC Build)": { metric: "RFI resolution time", target: "50% reduction" },
  "Issues & Quality Tracking (ACC Build)": { metric: "field issue resolution time", target: "45% reduction" },
  "Design Review & Markup (ACC Build)": { metric: "design review cycle time", target: "55% reduction" },
  "Field Coordination & Mobile Access (ACC Build)": { metric: "field coordination rework", target: "40% reduction" },
  
  // MFG - Digital Factory
  "CAD-to-CAM Digital Thread": { metric: "design-to-production handoff time", target: "50% reduction" },
  "Factory Layout & Process Optimization": { metric: "factory throughput efficiency", target: "20% improvement" },
  "CNC Programming & Machine Integration": { metric: "CNC programming time", target: "30% reduction" },
  "Manufacturing Execution (MES) & Production Tracking": { metric: "production visibility", target: "real-time" },
  "Digital Twin & Simulation": { metric: "production planning accuracy", target: "95%" },
  "Smart Factory Automation & IoT": { metric: "asset utilization rate", target: "85%" }
};

// Focus area primary metrics with measurable outcomes
const FOCUS_AREA_METRICS: Record<string, { 
  primary: string; 
  secondary: string; 
  reductionType: 'reduce' | 'increase' | 'achieve';
}> = {
  // AEC categories
  'Model Management': { 
    primary: 'design rework cycles', 
    secondary: 'data retrieval time',
    reductionType: 'reduce'
  },
  'Collaboration & Coordination': { 
    primary: 'RFI volume', 
    secondary: 'coordination conflicts',
    reductionType: 'reduce'
  },
  'CAD/BIM Standards': { 
    primary: 'first-pass quality rate', 
    secondary: 'standards compliance',
    reductionType: 'achieve'
  },
  // MFG categories
  'Data Management': { 
    primary: 'file search time', 
    secondary: 'version control errors',
    reductionType: 'reduce'
  },
  'PLM': { 
    primary: 'ECO processing time', 
    secondary: 'product data accuracy',
    reductionType: 'reduce'
  },
  'Construction Convergence': { 
    primary: 'factory-to-field coordination time', 
    secondary: 'submittal approval cycle time',
    reductionType: 'reduce'
  },
  // Shared categories
  'Support and Training': { 
    primary: 'team proficiency scores', 
    secondary: 'time-to-competency',
    reductionType: 'increase'
  },
  'Project Delivery': { 
    primary: 'project delivery timeline', 
    secondary: 'field rework',
    reductionType: 'reduce'
  },
  'Digital Factory': { 
    primary: 'design-to-production cycle time', 
    secondary: 'manufacturing errors and rework',
    reductionType: 'reduce'
  }
};

function matchProductToService(service: string): { metric: string; improvement: string; action: string } | null {
  for (const [key, outcome] of Object.entries(PRODUCT_OUTCOMES)) {
    if (service.toLowerCase().includes(key.toLowerCase())) {
      return outcome;
    }
  }
  return null;
}

function getAverageScore(categoryScores: { category: string; score: number }[], focusAreas: string[]): number {
  const relevantScores = categoryScores.filter(c => focusAreas.includes(c.category));
  if (relevantScores.length === 0) return 2.5;
  return relevantScores.reduce((sum, c) => sum + c.score, 0) / relevantScores.length;
}

export function generateDynamicOutcome(context: OutcomeContext): string {
  const { focusAreas, categoryScores, selectedServices, focusSubAreas } = context;
  
  const focusAreasList = Array.from(focusAreas);
  
  if (focusAreasList.length === 0) {
    return 'Select focus areas on the Dashboard to generate a customized outcome statement.';
  }

  // Calculate precise metrics based on actual scores
  const avgScore = categoryScores ? getAverageScore(categoryScores, focusAreasList) : 2.5;
  const improvementTarget = calculateImprovementTarget(avgScore);
  const timeframe = calculateTimeframe(avgScore);
  
  // Get primary focus area metrics
  const primaryFocus = focusAreasList[0];
  const primaryMetrics = FOCUS_AREA_METRICS[primaryFocus];
  
  // Build intelligent outcome statement
  let statement = '';
  
  // Primary metric with precise improvement target
  if (primaryMetrics?.reductionType === 'reduce') {
    statement = `Within <strong>${timeframe}</strong>, reduce <strong>${primaryMetrics.primary}</strong> by <strong>${improvementTarget}%</strong>`;
  } else if (primaryMetrics?.reductionType === 'increase') {
    statement = `Within <strong>${timeframe}</strong>, increase <strong>${primaryMetrics.primary}</strong> by <strong>${improvementTarget}%</strong>`;
  } else {
    statement = `Within <strong>${timeframe}</strong>, achieve <strong>${95 - Math.floor(avgScore * 2)}%</strong> ${primaryMetrics?.primary || 'operational improvement'}`;
  }
  
  // Add secondary focus area with complementary metric
  if (focusAreasList.length > 1) {
    const secondaryFocus = focusAreasList[1];
    const secondaryMetrics = FOCUS_AREA_METRICS[secondaryFocus];
    if (secondaryMetrics) {
      const secondaryTarget = Math.round(improvementTarget * 0.8);
      if (secondaryMetrics.reductionType === 'reduce') {
        statement += ` while cutting <strong>${secondaryMetrics.primary}</strong> by <strong>${secondaryTarget}%</strong>`;
      } else {
        statement += ` while improving <strong>${secondaryMetrics.primary}</strong> by <strong>${secondaryTarget}%</strong>`;
      }
    }
  }
  
  // Add product-specific outcomes with measurable metrics
  const productOutcomes = selectedServices
    .map(service => matchProductToService(service))
    .filter(Boolean)
    .slice(0, 2);
  
  if (productOutcomes.length > 0) {
    const productPhrases = productOutcomes.map(p => 
      `<strong>${p!.improvement}</strong> ${p!.metric} via ${p!.action}`
    );
    statement += `, driving ${productPhrases.join(' and ')}`;
  }
  
  // Add sub-area specific initiatives with their metrics
  if (focusSubAreas && focusSubAreas.length > 0) {
    const subAreaWithMetrics = focusSubAreas
      .slice(0, 2)
      .map(area => {
        const metrics = SUB_AREA_METRICS[area];
        if (metrics) {
          return `<strong>${area}</strong> (${metrics.target} ${metrics.metric})`;
        }
        return `<strong>${area}</strong>`;
      });
    
    statement += `, prioritizing ${subAreaWithMetrics.join(' and ')}`;
  }
  
  statement += '.';
  
  return statement;
}

export function generateOutcomeVariations(context: OutcomeContext, count: number = 5): string[] {
  const { focusAreas, categoryScores, selectedServices, focusSubAreas } = context;
  
  const focusAreasList = Array.from(focusAreas);
  if (focusAreasList.length === 0) return [];
  
  const variations: string[] = [];
  const avgScore = categoryScores ? getAverageScore(categoryScores, focusAreasList) : 2.5;
  const baseImprovement = calculateImprovementTarget(avgScore);
  const timeframe = calculateTimeframe(avgScore);
  
  // Get product outcomes
  const productOutcomes = selectedServices
    .map(service => matchProductToService(service))
    .filter(Boolean);
  
  const productPhrase = productOutcomes.length > 0 
    ? `, achieving <strong>${productOutcomes[0]!.improvement}</strong> ${productOutcomes[0]!.metric}` 
    : '';

  // Get sub-area metrics
  const subAreaMetric = focusSubAreas && focusSubAreas.length > 0 
    ? SUB_AREA_METRICS[focusSubAreas[0]]
    : null;
  const subAreaPhrase = subAreaMetric 
    ? `, targeting <strong>${subAreaMetric.target}</strong> ${subAreaMetric.metric}`
    : '';

  const metrics = [
    { name: 'RFI volume', type: 'reduce' },
    { name: 'design rework', type: 'reduce' },
    { name: 'coordination conflicts', type: 'reduce' },
    { name: 'project timeline', type: 'compress' },
    { name: 'team proficiency', type: 'increase' }
  ];

  for (let i = 0; i < count; i++) {
    const metricA = metrics[i % metrics.length];
    const metricB = metrics[(i + 1) % metrics.length];
    const improvement = baseImprovement + (i % 3) * 5;
    const secondImprovement = Math.round(improvement * 0.75);
    
    let variation = '';
    
    switch (i % 5) {
      case 0:
        variation = `${metricA.type === 'reduce' ? 'Reduce' : metricA.type === 'compress' ? 'Compress' : 'Increase'} <strong>${metricA.name}</strong> by <strong>${improvement}%</strong> and ${metricB.type === 'reduce' ? 'cut' : 'improve'} <strong>${metricB.name}</strong> by <strong>${secondImprovement}%</strong> within ${timeframe}${productPhrase}.`;
        break;
      case 1:
        variation = `Within ${timeframe}, achieve <strong>${improvement}%</strong> improvement in <strong>${metricA.name}</strong>${productPhrase}${subAreaPhrase}.`;
        break;
      case 2:
        variation = `Deliver <strong>${improvement}%</strong> reduction in <strong>${metricA.name}</strong> with <strong>95%</strong> pre-construction issue resolution within ${timeframe}${productPhrase}.`;
        break;
      case 3:
        variation = `Target <strong>${improvement}%</strong> ${metricA.name} improvement and <strong>90%+</strong> standards compliance over ${timeframe}${productPhrase}${subAreaPhrase}.`;
        break;
      case 4:
        variation = `Drive <strong>${improvement}%</strong> gains in <strong>${metricA.name}</strong> while increasing team certification rates to <strong>85%</strong> within ${timeframe}${productPhrase}.`;
        break;
    }
    
    variations.push(variation);
  }
  
  return variations;
}
