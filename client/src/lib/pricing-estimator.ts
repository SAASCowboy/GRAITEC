// Constants for Autodesk Pricing (Estimated Public Pricing 2025)
// In a real app, this would come from an API or configuration
export const PRICING = {
  // Subscription Annual Cost (Estimated USD)
  SUBSCRIPTIONS: {
    // Collections
    'AEC Collection': 2825,
    'Architecture Engineering & Construction Collection': 2825,
    'Product Design & Manufacturing Collection': 2590,
    'Media & Entertainment Collection': 2770,
    
    // Core Design
    'AutoCAD': 1930,
    'Revit': 2765,
    'Civil 3D': 2640,
    'Inventor': 2440,
    'Navisworks Manage': 2400,
    '3ds Max': 1875,
    'Maya': 1875,
    'Fusion': 680,
    'Fusion 360': 680,
    
    // Specialized / LT
    'Advance Steel': 2390,
    'AutoCAD LT': 515,
    'Revit LT': 515,
    'Moldflow Insight': 8760,
    'Vehicle Tracking': 0, // Included in AEC collection or requires subscription (not standalone)
    'Trace': 0, // Feature included in AutoCAD, no standalone cost
    
    // Fallback
    'Unknown': 2000 
  },
  // Token Cost per Day (Flex Model)
  TOKENS: {
    'AutoCAD': 7,
    'Revit': 10,
    'Civil 3D': 9,
    'Inventor': 8,
    'Navisworks Manage': 6,
    '3ds Max': 6,
    'Maya': 6,
    'Fusion': 3,
    'Fusion 360': 3,
    'Advance Steel': 8,
    'Moldflow Insight': 30, // Estimate based on high value
    'Default': 6 
  },
  TOKEN_PRICE: 3 // Estimated price per token in USD
};

export const calculateFlexCost = (products: string, daysUsed: number): number => {
    // Parse the product summary string "AutoCAD (10d), Revit (5d)"
    // This is a heuristic estimation.
    let totalTokenCost = 0;
    
    // Split by comma
    const entries = products.split(', ');
    
    entries.forEach(entry => {
        // Extract product name and days
        const match = entry.match(/^(.*?) \((\d+)d\)$/);
        if (match) {
            const productName = match[1];
            const days = parseInt(match[2]);
            
            // Find token rate
            let tokenRate = PRICING.TOKENS.Default;
            for (const [key, rate] of Object.entries(PRICING.TOKENS)) {
                if (productName.toLowerCase().includes(key.toLowerCase())) {
                    tokenRate = rate;
                    break;
                }
            }
            
            totalTokenCost += (days * tokenRate * PRICING.TOKEN_PRICE);
        } else {
             // Fallback if parsing fails (shouldn't happen with current logic)
             totalTokenCost += (daysUsed * PRICING.TOKENS.Default * PRICING.TOKEN_PRICE);
        }
    });

    return totalTokenCost;
};

export const getSubscriptionCost = (subscriptionName?: string): number => {
    if (!subscriptionName) return PRICING.SUBSCRIPTIONS.Unknown;
    
    // Sort keys by length descending to ensure specific matches (e.g. "AutoCAD LT") 
    // are checked before generic ones (e.g. "AutoCAD")
    const sortedKeys = Object.keys(PRICING.SUBSCRIPTIONS).sort((a, b) => b.length - a.length);

    for (const key of sortedKeys) {
        if (subscriptionName.toLowerCase().includes(key.toLowerCase())) {
            return PRICING.SUBSCRIPTIONS[key as keyof typeof PRICING.SUBSCRIPTIONS];
        }
    }
    return PRICING.SUBSCRIPTIONS.Unknown;
};
