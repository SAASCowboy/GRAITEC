// Constants for Autodesk Pricing (2025 Official Pricing)
// Sources: autodesk.com/products, autodesk.com/buying/flex, Flex Rate Sheet
// Prices as of January 2025 - Note: ~10% increase expected from January 7, 2026
export const PRICING = {
  // Subscription Annual Cost (USD)
  SUBSCRIPTIONS: {
    // Collections
    'AEC Collection': 3675,
    'Architecture Engineering & Construction Collection': 3675,
    'Product Design & Manufacturing Collection': 3265,
    'Media & Entertainment Collection': 2770,
    'Product Design Collection': 3265,
    'PDMC': 3265,
    
    // Core Design - Desktop Products
    'AutoCAD': 2030,
    'Revit': 2765,
    'Civil 3D': 2640,
    'Inventor': 2585,
    'Navisworks Manage': 2400,
    '3ds Max': 1875,
    'Maya': 1690,
    'Fusion': 680,
    'Fusion 360': 680,
    'InfraWorks': 2640,
    
    // Specialized Products
    'Advance Steel': 2390,
    'Robot Structural Analysis': 2390,
    'Fabrication CADmep': 2150,
    'Fabrication ESTmep': 2150,
    'Fabrication CAMduct': 2150,
    'PowerMill': 8760,
    'PowerShape': 4380,
    'PowerInspect': 4380,
    'FeatureCAM': 4380,
    'Moldflow Insight': 8760,
    'Inventor Nastran': 4380,
    'Inventor CAM': 2150,
    'Netfabb': 8760,
    'FormIt Pro': 2150,
    'ReCap Pro': 540,
    'Vault Professional': 1315,
    'Vault Basic': 680,
    'MotionBuilder': 1690,
    'Mudbox': 270,
    'Flame': 12600,
    
    // AutoCAD Toolsets (3D) - same as AutoCAD base pricing
    'AutoCAD Architecture': 2030,
    'AutoCAD MEP': 2030,
    'AutoCAD Electrical': 2030,
    'AutoCAD Mechanical': 2030,
    'AutoCAD Map 3D': 2030,
    'AutoCAD Plant 3D': 2030,
    'AutoCAD Raster Design': 2030,
    
    // LT Products
    'AutoCAD LT': 515,
    'Revit LT': 515,
    'Inventor LT': 515,
    
    // Vehicle & Infrastructure
    'Vehicle Tracking': 1620,
    'Structural Bridge Design': 1620,
    
    // Cloud / Included with subscription
    'Forma Data Management': 0,
    'Autodesk Docs': 0,
    'Forma Design Collaboration': 925,
    'BIM Collaborate Pro': 925,
    'Forma Build Unlimited': 1680,
    'Forma Build': 1680,
    'Autodesk Build': 1680,
    'Forma Takeoff': 1250,
    'Autodesk Takeoff': 1250,
    'Autodesk Drive': 0,
    'Desktop Connector': 0,
    'Cloud Models for Revit': 0,
    'Trace': 0,
    
    // Fallback for unknown subscriptions
    'Unknown': 2000 
  },
  
  // Token Cost per Day (Flex Model) - From Official Flex Rate Sheet
  TOKENS: {
    // Core Products
    'AutoCAD': 7,
    'Revit': 10,
    'Civil 3D': 4,
    'Inventor': 8,
    'Navisworks Manage': 9,
    '3ds Max': 6,
    'Maya': 6,
    'Fusion': 2,
    'Fusion 360': 2,
    'InfraWorks': 16,
    
    // AutoCAD Toolsets
    'AutoCAD Architecture': 7,
    'AutoCAD MEP': 7,
    'AutoCAD Electrical': 7,
    'AutoCAD Mechanical': 7,
    'AutoCAD Map 3D': 7,
    'AutoCAD Plant 3D': 7,
    'AutoCAD Raster Design': 7,
    
    // Specialized Products
    'Advance Steel': 8,
    'Robot Structural Analysis': 11,
    'Fabrication CADmep': 9,
    'FormIt Pro': 18,
    'MotionBuilder': 10,
    'Mudbox': 6,
    'Flame': 30,
    'Vault Professional': 3,
    'ReCap Pro': 1,
    'Vehicle Tracking': 4,
    'Structural Bridge Design': 7,
    
    // Manufacturing CAM/CAE
    'PowerMill': 47,
    'PowerShape': 17,
    'PowerInspect': 26,
    'FeatureCAM': 4,
    'Inventor CAM': 7,
    'Inventor Nastran': 16,
    'Netfabb': 55,
    'Moldflow Insight': 30,
    
    // Default for unknown products
    'Default': 6 
  },
  
  // Token base price (USD per token)
  TOKEN_PRICE: 3
};

export const calculateFlexCost = (products: string, daysUsed: number): number => {
    let totalTokenCost = 0;
    
    const entries = products.split(', ');
    
    entries.forEach(entry => {
        const match = entry.match(/^(.*?) \((\d+)d\)$/);
        if (match) {
            const productName = match[1];
            const days = parseInt(match[2]);
            
            let tokenRate = PRICING.TOKENS.Default;
            const sortedKeys = Object.keys(PRICING.TOKENS)
                .filter(k => k !== 'Default')
                .sort((a, b) => b.length - a.length);
            
            for (const key of sortedKeys) {
                if (productName.toLowerCase().includes(key.toLowerCase())) {
                    tokenRate = PRICING.TOKENS[key as keyof typeof PRICING.TOKENS];
                    break;
                }
            }
            
            totalTokenCost += (days * tokenRate * PRICING.TOKEN_PRICE);
        } else {
             totalTokenCost += (daysUsed * PRICING.TOKENS.Default * PRICING.TOKEN_PRICE);
        }
    });

    return totalTokenCost;
};

export const getSubscriptionCost = (subscriptionName?: string): number => {
    if (!subscriptionName) return PRICING.SUBSCRIPTIONS.Unknown;
    
    const sortedKeys = Object.keys(PRICING.SUBSCRIPTIONS).sort((a, b) => b.length - a.length);

    for (const key of sortedKeys) {
        if (subscriptionName.toLowerCase().includes(key.toLowerCase())) {
            return PRICING.SUBSCRIPTIONS[key as keyof typeof PRICING.SUBSCRIPTIONS];
        }
    }
    return PRICING.SUBSCRIPTIONS.Unknown;
};

// Helper to get token rate for a product
export const getTokenRate = (productName: string): number => {
    const sortedKeys = Object.keys(PRICING.TOKENS)
        .filter(k => k !== 'Default')
        .sort((a, b) => b.length - a.length);
    
    for (const key of sortedKeys) {
        if (productName.toLowerCase().includes(key.toLowerCase())) {
            return PRICING.TOKENS[key as keyof typeof PRICING.TOKENS];
        }
    }
    return PRICING.TOKENS.Default;
};

// Calculate daily cost in USD for a product via Flex
export const getDailyFlexCost = (productName: string): number => {
    return getTokenRate(productName) * PRICING.TOKEN_PRICE;
};
