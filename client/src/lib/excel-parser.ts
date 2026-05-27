import { read, utils } from 'xlsx';

export interface FlexCandidate {
  firstName: string;
  lastName: string;
  email: string;
  product: string;
  daysUsed: number;
  firstUsageDate?: string;
  lastUsageDate?: string;
  currentSubscription?: string;
}

export interface SubscriptionDetail {
  subscriptionId?: string;
  offeringName: string;
  startDate?: string;
  endDate?: string;
  term?: string;
  quantity: number;
}

export interface AnalysisResult {
  subscriptions: {
    totalAssets: number;
    details: any[];
    list: SubscriptionDetail[];
  };
  users: {
    verified: number;
    unverified: number;
    totalUsers: number;
    details: any[];
    userSubscriptions: Record<string, string>; // Email -> Subscription Name (primary/best)
    userSubscriptionsList: Record<string, string[]>; // Email -> All offering names assigned
    userSubscriptionIds: Record<string, string[]>; // Email -> All subscription IDs assigned
  };
  usage: {
    totalDaysByProduct: Record<string, number>;
    totalDaysByUserProduct: Record<string, Record<string, { days: number, firstDate: string | null, lastDate: string | null }>>; // User -> Product -> { Days, FirstDate, LastDate }
    productVersions: Record<string, Record<string, number>>; // Product -> Version -> Days
    userProductVersions: Record<string, Record<string, { min: string, max: string }>>; // User -> Product -> { min, max } version strings
    totalUsageDays: number;
    flexCandidates: FlexCandidate[];
    highUsageCount: number; // Count of users with >= 84 days usage (non-Flex candidates)
    chartData: Array<{ name: string; value: number }>;
    usageByDate: Record<string, number>; // Date (YYYY-MM-DD) -> Total usage days
    timeline: Array<{ date: string; value: number; cad2d?: number; bim3d?: number; cloud?: number }>; // Sorted array for charting with category breakdown
  };
}

export const parseExcelFile = async (file: File): Promise<AnalysisResult> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = read(data, { type: 'array' });

        const result: AnalysisResult = {
          subscriptions: { totalAssets: 0, details: [], list: [] },
          users: { verified: 0, unverified: 0, totalUsers: 0, details: [], userSubscriptions: {}, userSubscriptionsList: {}, userSubscriptionIds: {} },
          usage: { 
            totalDaysByProduct: {}, 
            totalDaysByUserProduct: {}, 
            productVersions: {},
            userProductVersions: {},
            totalUsageDays: 0,
            flexCandidates: [],
            highUsageCount: 0,
            chartData: [],
            usageByDate: {},
            timeline: []
          },
        };

        // Initialize list early to avoid undefined if sheet check fails
        result.subscriptions.list = [];

        const mmbSubscriptionIds = new Set<string>();

        // 1. Process "Subscriptions" Tab
        const subSheetName = workbook.SheetNames.find(n => n.toLowerCase().includes('subscription'));
        if (subSheetName) {
          const subData = utils.sheet_to_json(workbook.Sheets[subSheetName]);
          result.subscriptions.details = subData;
          
          // Debug: Log first row columns to help identify correct column names
          if (subData.length > 0) {
            console.log('Subscription columns found:', Object.keys(subData[0]));
          }
          
          let totalAssets = 0;
          const subscriptionsList: SubscriptionDetail[] = [];

          // Helper to find column values flexibly
          const getValue = (row: any, keys: string[]) => {
             for (const k of keys) {
               const foundKey = Object.keys(row).find(rk => rk.toLowerCase().includes(k.toLowerCase()));
               if (foundKey) return row[foundKey];
             }
             return null;
          };

          const parseDate = (val: any): string | undefined => {
             if (!val) return undefined;
             if (typeof val === 'number') {
                const date = new Date(Math.round((val - 25569) * 86400 * 1000));
                return date.toISOString().split('T')[0];
             }
             const date = new Date(val);
             if (!isNaN(date.getTime())) {
                return date.toISOString().split('T')[0];
             }
             return undefined;
          };

          subData.forEach((row: any) => {
            const qtyVal = getValue(row, ['Seats', 'Seat', 'Quantity', 'Qty']);
            const qty = Number(qtyVal);
            
            // Extract subscription ID
            const subscriptionId = getValue(row, ['subscription_id', 'Subscription ID', 'SubscriptionID', 'Subscription Id', 'Sub ID', 'Contract ID', 'Contract Number', 'Serial Number', 'Serial']);
            
            // Extract subscription details first to check for Build Unlimited
            const offeringName = getValue(row, ['Offering Name', 'Offering', 'Product', 'Service']) || 'Unknown Product';

            if (String(offeringName).toLowerCase().includes('model management bundle')) {
              if (subscriptionId) mmbSubscriptionIds.add(String(subscriptionId));
            }
            
            // Detect "Build Unlimited" for other logic; any 9999-qty subscription counts as 1 seat
            const isBuildUnlimited = String(offeringName).toLowerCase().includes('build') && 
                                     String(offeringName).toLowerCase().includes('unlimited') && 
                                     qty === 9999;
            const validQty = qty === 9999 ? 1 : (!isNaN(qty) ? qty : 1);
            
            if (!isNaN(qty)) {
                totalAssets += qty === 9999 ? 1 : qty;
            } else {
                totalAssets += 1;
            }
            const startDate = parseDate(getValue(row, ['start_date', 'Start Date', 'Term Start', 'Begin Date', 'Start', 'Contract Start', 'Subscription Start', 'StartDate']));
            const endDate = parseDate(getValue(row, ['end_date', 'End Date', 'Term End', 'Expiration', 'End', 'Contract End', 'Subscription End', 'Expiry', 'Renewal Date', 'EndDate']));
            
            // Try to get term directly from the data if available
            let termFromData = getValue(row, ['Term', 'Contract Term', 'Subscription Term', 'Duration', 'Period', 'Term Length']);

            // Use term from data if available, otherwise calculate from dates
            let term: string | undefined;
            if (termFromData) {
              term = String(termFromData);
            } else if (startDate && endDate) {
              const start = new Date(startDate);
              const end = new Date(endDate);
              const months = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
              if (months >= 12) {
                const years = Math.round(months / 12);
                term = years === 1 ? '1 Year' : `${years} Years`;
              } else if (months > 0) {
                term = months === 1 ? '1 Month' : `${months} Months`;
              }
            }

            subscriptionsList.push({
                subscriptionId: subscriptionId ? String(subscriptionId) : undefined,
                offeringName: String(offeringName),
                startDate,
                endDate,
                term,
                quantity: validQty
            });
          });
          
          // Fallback if loop didn't run or total is 0 (unlikely with subData.length > 0)
          if (totalAssets === 0 && subData.length > 0) totalAssets = subData.length;
          
          if (mmbSubscriptionIds.size > 0) {
            console.log('[Parser] Model Management Bundle subscription IDs detected:', [...mmbSubscriptionIds]);
          }

          result.subscriptions.totalAssets = totalAssets;
          result.subscriptions.list = subscriptionsList;
        } else {
            // Initialize list if no sheet found to avoid undefined errors
            result.subscriptions.list = [];
        }

        // 2. Process "Users" Tab
        const userSheetName = workbook.SheetNames.find(n => n.toLowerCase().includes('users') || n.toLowerCase().includes('user'));
        const userSubscriptions: Record<string, string> = {};
        let userSubscriptionTier: Record<string, number> = {};
        const userSubscriptionsList: Record<string, string[]> = {};
        const userSubscriptionIds: Record<string, string[]> = {};
        const allUniqueUsers = new Set<string>();
        const usageUniqueUsers = new Set<string>();
        const mmbUserOfferings: Record<string, Set<string>> = {};

        if (userSheetName) {
          const userData = utils.sheet_to_json(workbook.Sheets[userSheetName]);
          result.users.details = userData;
          
          if (userData.length > 0) {
            console.log('Users tab columns found:', Object.keys(userData[0]));
          }
          
          let verified = 0;
          let unverified = 0;

          // Helper to find column values flexibly
          const getValue = (row: any, keys: string[]) => {
            for (const k of keys) {
              const foundKey = Object.keys(row).find(rk => rk.toLowerCase().includes(k.toLowerCase()));
              if (foundKey) return row[foundKey];
            }
            return null;
          };

          userData.forEach((row: any) => {
            // Look for "Status" column
            const status = String(Object.values(row).find(v => String(v).toLowerCase().includes('verified')) || '').toLowerCase();
            if (status.includes('unverified')) {
              unverified++;
            } else if (status.includes('verified')) {
              verified++;
            } else {
              unverified++;
            }

            // Extract Subscription info if available
            const email = getValue(row, ['Email', 'User', 'Name']);
            
            // Track unique users
            if (email) {
              allUniqueUsers.add(String(email).toLowerCase().trim());
            }
            
            // Priority given to "Offering Name" if available, then fallback to other keys
            const subscription = getValue(row, ['Offering Name', 'Offering', 'Product', 'Service', 'Subscription', 'Access', 'License']);
            
            const userSubId = getValue(row, ['subscription_id', 'Subscription ID', 'SubscriptionID', 'Sub ID']);
            
            if (email && subscription) {
                const subName = String(subscription);
                const subLower = subName.toLowerCase();
                const emailKey = String(email).toLowerCase();
                
                // Track ALL subscriptions per user for filtering
                if (!userSubscriptionsList[emailKey]) {
                  userSubscriptionsList[emailKey] = [];
                }
                if (!userSubscriptionsList[emailKey].includes(subName)) {
                  userSubscriptionsList[emailKey].push(subName);
                }
                
                // Track subscription IDs per user for filtering by specific subscription
                if (userSubId) {
                  const subIdStr = String(userSubId).trim();
                  if (subIdStr) {
                    if (!userSubscriptionIds[emailKey]) {
                      userSubscriptionIds[emailKey] = [];
                    }
                    if (!userSubscriptionIds[emailKey].includes(subIdStr)) {
                      userSubscriptionIds[emailKey].push(subIdStr);
                    }
                    if (mmbSubscriptionIds.has(subIdStr)) {
                      if (!mmbUserOfferings[emailKey]) mmbUserOfferings[emailKey] = new Set();
                      mmbUserOfferings[emailKey].add(subName);
                    }
                  }
                }
                
                // Tiered primary subscription priority: Desktop (3) > Flex (2) > Cloud/MMB (1)
                const isMMB = userSubId ? mmbSubscriptionIds.has(String(userSubId).trim()) : false;
                const isCloudOrMMB = isMMB ||
                                subLower.includes('cloud') || 
                                subLower.includes('acc') || 
                                subLower.includes('bim') ||
                                subLower.includes('docs') ||
                                subLower.includes('insight') ||
                                subLower.includes('takeoff') ||
                                subLower.includes('build') ||
                                subLower.includes('web') ||
                                subLower.includes('connect');
                const isFlex = subLower.includes('flex');
                
                const tier = isCloudOrMMB ? 1 : (isFlex ? 2 : 3);

                if (!userSubscriptions[emailKey]) {
                  userSubscriptions[emailKey] = subName;
                  userSubscriptionTier[emailKey] = tier;
                } else {
                  const existingTier = userSubscriptionTier[emailKey] || 1;
                  if (tier > existingTier) {
                    userSubscriptions[emailKey] = subName;
                    userSubscriptionTier[emailKey] = tier;
                  }
                }
            }
          });
          result.users.verified = verified;
          result.users.unverified = unverified;
          result.users.userSubscriptions = userSubscriptions;
          result.users.userSubscriptionsList = userSubscriptionsList;
          result.users.userSubscriptionIds = userSubscriptionIds;
          
          console.log('[Parser] userSubscriptionsList entries:', Object.keys(userSubscriptionsList).length);
          console.log('[Parser] userSubscriptionIds entries:', Object.keys(userSubscriptionIds).length);
          console.log('[Parser] userSubscriptions entries:', Object.keys(userSubscriptions).length);
          if (Object.keys(userSubscriptionsList).length > 0) {
            const sample = Object.entries(userSubscriptionsList).slice(0, 3);
            console.log('[Parser] Sample userSubscriptionsList:', sample);
          }
          if (Object.keys(mmbUserOfferings).length > 0) {
            console.log('[Parser] Users with MMB-sourced offerings:', Object.keys(mmbUserOfferings).length);
            const sampleMMB = Object.entries(mmbUserOfferings).slice(0, 3).map(([email, offs]) => [email, [...offs]]);
            console.log('[Parser] Sample MMB user offerings:', sampleMMB);
          }
        }

        // 3. Process "Usage" Tab
        const usageSheetName = workbook.SheetNames.find(n => n.toLowerCase().includes('usage'));
        if (usageSheetName) {
          const usageData = utils.sheet_to_json(workbook.Sheets[usageSheetName]);
          
          // Helper to find column values flexibly
          const getValue = (row: any, keys: string[]) => {
            for (const k of keys) {
              const foundKey = Object.keys(row).find(rk => rk.toLowerCase().includes(k.toLowerCase()));
              if (foundKey) return row[foundKey];
            }
            return null;
          };

          const usageByProduct: Record<string, number> = {};
          const usageByUserProduct: Record<string, Record<string, { days: number, firstDate: string | null, lastDate: string | null }>> = {};
          const usageByUserProductOffering: Record<string, Record<string, Set<string>>> = {};
          const productVersions: Record<string, Record<string, number>> = {};
          const userProductVersions: Record<string, Record<string, { min: string, max: string }>> = {};
          const usageByDate: Record<string, number> = {};
          const usageByDateCategory: Record<string, { cad2d: number; bim3d: number; cloud: number }> = {};
          
          // Deduplication: Track unique user+product+date combinations to avoid double-counting
          const seenUserProductDate = new Set<string>();
          
          // Category classification keywords
          const products2D = ['autocad lt', 'autocad electrical', 'autocad mechanical', 'autocad architecture', 'autocad mep', 'autocad map', 'autocad plant', 'dwg trueview', 'sketchbook'];
          const products3D = ['revit', 'civil 3d', 'civil3d', 'inventor', 'fusion', '3ds max', 'maya', 'navisworks', 'infraworks', 'advance steel', 'robot structural', 'formit', 'alias', 'vred', 'moldflow', 'powermill', 'powershape', 'powerinspect', 'featurecam', 'netfabb', 'nastran', 'cfd', 'recap', 'twinmotion', 'fabrication', 'structural bridge'];
          const productsCloud = ['docs', 'build', 'bim 360', 'bim360', 'collaborate', 'takeoff', 'plangrid', 'buildingconnected', 'assemble', 'pype', 'proest', 'construction cloud', 'acc', 'web', 'mobile', 'rendering cloud', 'tandem', 'workshop xr', 'forma', 'cloud models', 'drive'];

          usageData.forEach((row: any) => {
            const product = getValue(row, ['product_name', 'Product', 'Item', 'Service']) || 'Unknown Product';
            const user = getValue(row, ['User', 'Email', 'Name']) || 'Unknown User';
            
            // Track unique users from usage data
            if (user && user !== 'Unknown User') {
              const userKey = String(user).toLowerCase().trim();
              allUniqueUsers.add(userKey);
              usageUniqueUsers.add(userKey);
            }
            
            // Extract offering name from usage row to map users to subscriptions
            const usageOffering = getValue(row, ['offering_name', 'Offering Name', 'Offering']);
            if (user && user !== 'Unknown User' && usageOffering) {
              const lowerUser = String(user).toLowerCase().trim();
              const offeringStr = String(usageOffering);
              if (!userSubscriptionsList[lowerUser]) {
                userSubscriptionsList[lowerUser] = [];
              }
              if (!userSubscriptionsList[lowerUser].includes(offeringStr)) {
                userSubscriptionsList[lowerUser].push(offeringStr);
              }
              // Fallback: only populate userSubscriptions if not already set from Users tab
              if (!userSubscriptions[lowerUser]) {
                userSubscriptions[lowerUser] = offeringStr;
              }
            }

            const productLower = String(product).toLowerCase().trim();
            if (productLower === 'drive' || productLower.includes('autodesk drive')) return;

            const version = getValue(row, ['Version', 'Ver', 'Release', 'Year']) || 'Unknown';
            const daysStr = getValue(row, ['Days', 'Usage', 'Count']) || 1;
            const days = Number(daysStr) || 1;
            
            // Try to find a date
            const dateVal = getValue(row, ['Date', 'Day', 'Time', 'Session Start', 'Start Date']);
            let dateStr: string | null = null;
            if (dateVal) {
                // If it's a number (Excel serial date)
                if (typeof dateVal === 'number') {
                    const date = new Date(Math.round((dateVal - 25569) * 86400 * 1000));
                    dateStr = date.toISOString().split('T')[0];
                } else {
                   // Try to parse string
                   const date = new Date(dateVal);
                   if (!isNaN(date.getTime())) {
                       dateStr = date.toISOString().split('T')[0];
                   }
                }
            }

            // Per-user-product version min/max tracking
            // Done BEFORE the usage-day dedup so every row contributes — a user may
            // have used two different versions of the same product on the same date.
            // "Unknown" is excluded from min/max when any real version exists.
            const versionStr = String(version);
            if (!userProductVersions[user]) userProductVersions[user] = {};
            const existingV = userProductVersions[user][product];
            if (!existingV) {
              userProductVersions[user][product] = { min: versionStr, max: versionStr };
            } else {
              const isUnknown = (v: string) => v.trim().toLowerCase() === 'unknown' || v.trim() === '';
              const newIsUnknown = isUnknown(versionStr);
              const existingMinIsUnknown = isUnknown(existingV.min);
              const existingMaxIsUnknown = isUnknown(existingV.max);

              if (!newIsUnknown) {
                // Real version: replace any Unknown placeholders, otherwise compare
                const cmp = (a: string, b: string): number => {
                  const an = parseInt(a.split('.')[0], 10);
                  const bn = parseInt(b.split('.')[0], 10);
                  if (!isNaN(an) && !isNaN(bn) && an !== bn) return an - bn;
                  return a.localeCompare(b);
                };
                let newMin = existingMinIsUnknown ? versionStr : existingV.min;
                let newMax = existingMaxIsUnknown ? versionStr : existingV.max;
                if (cmp(versionStr, newMin) < 0) newMin = versionStr;
                if (cmp(versionStr, newMax) > 0) newMax = versionStr;
                userProductVersions[user][product] = { min: newMin, max: newMax };
              }
              // If newIsUnknown and a real version is already recorded, ignore.
            }

            // Deduplication: Only deduplicate if we have a valid date
            // Each unique user+product+date should count as 1 day, regardless of multiple rows
            if (dateStr) {
              const dedupKey = `${String(user).toLowerCase().trim()}|${String(product).toLowerCase().trim()}|${dateStr}`;
              
              // Skip if we've already counted this user+product+date combination
              if (seenUserProductDate.has(dedupKey)) {
                return; // Skip duplicate entry
              }
              
              // Mark this combination as seen
              seenUserProductDate.add(dedupKey);
            }
            
            // For deduplicated entries, count as 1 day (since each unique date = 1 usage day)
            // For entries without dates, use the original days value from the data
            const countedDays = dateStr ? 1 : days;

            // Total Usage by Product
            usageByProduct[product] = (usageByProduct[product] || 0) + countedDays;

            // Aggregate usage by date for timeline chart
            if (dateStr) {
              usageByDate[dateStr] = (usageByDate[dateStr] || 0) + countedDays;
              
              // Classify product into category and track by date
              const productLower = String(product).toLowerCase();
              if (!usageByDateCategory[dateStr]) {
                usageByDateCategory[dateStr] = { cad2d: 0, bim3d: 0, cloud: 0 };
              }
              
              if (productsCloud.some(kw => productLower.includes(kw))) {
                usageByDateCategory[dateStr].cloud += countedDays;
              } else if (products2D.some(kw => productLower.includes(kw))) {
                usageByDateCategory[dateStr].cad2d += countedDays;
              } else if (products3D.some(kw => productLower.includes(kw))) {
                usageByDateCategory[dateStr].bim3d += countedDays;
              } else if (productLower.includes('autocad')) {
                usageByDateCategory[dateStr].cad2d += countedDays;
              }
            }

            // Product Versions
            if (!productVersions[product]) productVersions[product] = {};
            productVersions[product][String(version)] = (productVersions[product][String(version)] || 0) + countedDays;

            // Usage by User for specific products
            if (!usageByUserProduct[user]) usageByUserProduct[user] = {};
            
            const current = usageByUserProduct[user][product] || { days: 0, firstDate: null, lastDate: null };
            
            // Update last date if current row date is newer
            let newLastDate = current.lastDate;
            let newFirstDate = current.firstDate;
            if (dateStr) {
                if (!current.lastDate || dateStr > current.lastDate) {
                    newLastDate = dateStr;
                }
                if (!current.firstDate || dateStr < current.firstDate) {
                    newFirstDate = dateStr;
                }
            }

            usageByUserProduct[user][product] = {
                days: current.days + countedDays,
                firstDate: newFirstDate,
                lastDate: newLastDate
            };

            if (usageOffering) {
              const userKey = String(user).toLowerCase().trim();
              if (!usageByUserProductOffering[userKey]) usageByUserProductOffering[userKey] = {};
              if (!usageByUserProductOffering[userKey][product]) usageByUserProductOffering[userKey][product] = new Set();
              usageByUserProductOffering[userKey][product].add(String(usageOffering));
            }
          });

          result.usage.totalDaysByProduct = usageByProduct;
          result.usage.totalDaysByUserProduct = usageByUserProduct;
          
          // Cross-reference usage user keys with userSubscriptions to ensure
          // userSubscriptionsList has entries for usage-tab identifiers too
          Object.keys(usageByUserProduct).forEach(user => {
            const lowerUser = user.toLowerCase().trim();
            const sub = userSubscriptions[lowerUser];
            if (sub && !userSubscriptionsList[lowerUser]) {
              userSubscriptionsList[lowerUser] = [sub];
            } else if (sub && userSubscriptionsList[lowerUser] && !userSubscriptionsList[lowerUser].includes(sub)) {
              userSubscriptionsList[lowerUser].push(sub);
            }
          });
          result.users.userSubscriptionsList = userSubscriptionsList;
          result.users.userSubscriptionIds = userSubscriptionIds;
          
          const usageUserKeys = Object.keys(usageByUserProduct).slice(0, 5);
          console.log('[Parser] Usage tab user keys (sample):', usageUserKeys);
          console.log('[Parser] Total usage users:', Object.keys(usageByUserProduct).length);
          console.log('[Parser] userSubscriptionsList entries (after merge):', Object.keys(userSubscriptionsList).length);
          result.usage.productVersions = productVersions;
          result.usage.userProductVersions = userProductVersions;
          result.usage.totalUsageDays = Object.values(usageByProduct).reduce((sum, days) => sum + days, 0);
          result.usage.usageByDate = usageByDate;
          
          // Create sorted timeline for charting with category breakdown
          const sortedDates = Object.keys(usageByDate).sort();
          
          // If more than 90 data points, aggregate to monthly buckets
          if (sortedDates.length > 90) {
            const monthlyUsage: Record<string, { value: number; cad2d: number; bim3d: number; cloud: number }> = {};
            sortedDates.forEach(date => {
              const month = date.substring(0, 7); // YYYY-MM
              if (!monthlyUsage[month]) {
                monthlyUsage[month] = { value: 0, cad2d: 0, bim3d: 0, cloud: 0 };
              }
              monthlyUsage[month].value += usageByDate[date];
              const catData = usageByDateCategory[date] || { cad2d: 0, bim3d: 0, cloud: 0 };
              monthlyUsage[month].cad2d += catData.cad2d;
              monthlyUsage[month].bim3d += catData.bim3d;
              monthlyUsage[month].cloud += catData.cloud;
            });
            result.usage.timeline = Object.entries(monthlyUsage)
              .sort((a, b) => a[0].localeCompare(b[0]))
              .map(([date, data]) => ({ date, ...data }));
          } else {
            result.usage.timeline = sortedDates.map(date => {
              const catData = usageByDateCategory[date] || { cad2d: 0, bim3d: 0, cloud: 0 };
              return { date, value: usageByDate[date], ...catData };
            });
          }
          
          // Prepare Chart Data
          // Return all products sorted by usage for the component to filter
          const sortedProducts = Object.entries(usageByProduct)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

          result.usage.chartData = sortedProducts;

          // Identify Flex Candidates (< 84 days TOTAL) and count high-usage users (>= 84 days)
          const flexCandidates: FlexCandidate[] = [];
          let highUsageCount = 0;
          
          // Allowlist for Flex-eligible products (includes AutoCAD for total usage calculation)
          const ALLOWED_PRODUCTS = [
            'AutoCAD',
            'Civil 3D', 
            'Revit', 
            'Inventor', 
            'Navisworks',
            '3ds Max',
            'Fusion',
            'Maya',
            'InfraWorks',
            'Plant 3D'
          ];

          const MMB_OFFERING_NAMES = new Set([
            'recap pro',
            'navisworks manage',
            'bim collaborate',
            'model management bundle',
            'model management'
          ]);

          Object.entries(usageByUserProduct).forEach(([user, products]) => {
            const userKey = String(user).toLowerCase().trim();
            const userMmbOfferings = mmbUserOfferings[userKey];

            const subTier = userSubscriptionTier[userKey] || 0;
            if (subTier <= 1) return;

            const relevantEntries = Object.entries(products).filter(([productName]) => {
               const lowerName = productName.toLowerCase();

               const EXCLUDED_TERMS = [
                 'cloud model',
                 'cloud models',
                 'cloud worksharing',
                 'worksharing',
                 'bim 360',
                 'bim360',
                 'collaborate',
                 'collaboration',
                 'docs',
                 'acc -',
                 'acc - document management',
                 'acc - insight',
                 'acc - takeoff',
                 'construction cloud',
                 'content catalog',
                 'desktop connector',
                 'takeoff',
                 'trace',
                 'vault',
                 'extension',
                 'plugin',
                 'add-in',
                 'add-on',
                 'web',
                 'mobile',
                 'driver',
                 'connector',
                 'performance',
                 'feedback',
                 'dwg history',
                 'drive',
                 'rendering',
                 'tandem',
                 'forma',
                 'insight'
               ];
               
               if (EXCLUDED_TERMS.some(term => lowerName.includes(term))) return false;

               if (!ALLOWED_PRODUCTS.some(allowed => lowerName.includes(allowed.toLowerCase()))) return false;

               if (userMmbOfferings && userMmbOfferings.size > 0) {
                 const productOfferings = usageByUserProductOffering[userKey]?.[productName];
                 if (productOfferings) {
                   const allFromMMB = [...productOfferings].every(off => {
                     const offLower = off.toLowerCase().trim();
                     if (MMB_OFFERING_NAMES.has(offLower)) return true;
                     for (const mmbOff of userMmbOfferings) {
                       if (mmbOff.toLowerCase().trim() === offLower) return true;
                     }
                     return false;
                   });
                   if (allFromMMB) return false;
                 }
               }

               return true;
            });

            if (relevantEntries.length === 0) return;

            // Calculate TOTAL days across all RELEVANT products for this user
            const totalDays = relevantEntries.reduce((sum, [_, data]) => sum + data.days, 0);

            // Find the latest and earliest date among all products
            let latestDate: string | null = null;
            let earliestDate: string | null = null;
            relevantEntries.forEach(([_, data]) => {
                if (data.lastDate) {
                    if (!latestDate || data.lastDate > latestDate) {
                        latestDate = data.lastDate;
                    }
                }
                if (data.firstDate) {
                    if (!earliestDate || data.firstDate < earliestDate) {
                        earliestDate = data.firstDate;
                    }
                }
            });

            if (totalDays < 84) {
                // Try to parse First/Last name
                let firstName = '';
                let lastName = '';
                let email = user;

                if (user.includes('@')) {
                  // Email format: first.last@domain.com
                  const parts = user.split('@')[0].split('.');
                  if (parts.length >= 2) {
                    firstName = parts[0];
                    lastName = parts[1];
                  } else {
                    firstName = parts[0];
                  }
                } else {
                  // Name format "First Last"
                  const parts = user.split(' ');
                  if (parts.length >= 2) {
                    firstName = parts[0];
                    lastName = parts.slice(1).join(' ');
                  } else {
                    firstName = user;
                  }
                }

                // Capitalize
                const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
                firstName = capitalize(firstName);
                lastName = capitalize(lastName);

                // Create a summary string of products used (e.g., "AutoCAD (10), Revit (5)")
                // Using relevantEntries to only show what counted
                const productSummary = relevantEntries
                    .map(([p, data]) => `${p} (${data.days}d)`)
                    .join(', ');

                // Look up subscription from the Users tab data
                const currentSubscription = result.users.userSubscriptions[user.toLowerCase()] || 'Unknown';

                flexCandidates.push({
                  firstName,
                  lastName,
                  email,
                  product: productSummary, // Storing summary here for now as the interface expects string
                  daysUsed: totalDays,
                  firstUsageDate: earliestDate || undefined,
                  lastUsageDate: latestDate || undefined,
                  currentSubscription
                });
            } else {
                // User has >= 84 days usage - high usage, not a Flex candidate
                highUsageCount++;
            }
          });
          
          result.usage.flexCandidates = flexCandidates.sort((a, b) => a.daysUsed - b.daysUsed);
          result.usage.highUsageCount = highUsageCount;
        }

        // Set total unique users from Usage tab only (people with actual product usage)
        result.users.totalUsers = usageUniqueUsers.size;

        resolve(result);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};
