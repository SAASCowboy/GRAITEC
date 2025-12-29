// Constants for Autodesk Pricing (Estimated Public Pricing for Estimation)
// In a real app, this would come from an API or configuration
export const PRICING = {
  // Subscription Annual Cost (Estimated USD)
  SUBSCRIPTIONS: {
    'AEC Collection': 3555,
    'Architecture Engineering & Construction Collection': 3555,
    'Product Design & Manufacturing Collection': 3115,
    'Media & Entertainment Collection': 2770,
    'AutoCAD': 2030,
    'Revit': 2935,
    'Civil 3D': 2935,
    'Inventor': 2590,
    'Navisworks Manage': 1180,
    '3ds Max': 1955,
    'Maya': 1955,
    'Fusion 360': 545,
    'Fusion': 545,
    'Unknown': 2000 // Fallback average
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
    'Default': 6 // Fallback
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
    
    for (const [key, price] of Object.entries(PRICING.SUBSCRIPTIONS)) {
        if (subscriptionName.toLowerCase().includes(key.toLowerCase())) {
            return price;
        }
    }
    return PRICING.SUBSCRIPTIONS.Unknown;
};
