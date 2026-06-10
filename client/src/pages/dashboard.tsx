import { useState, useMemo, useEffect } from "react";
import { FileUpload } from "@/components/file-upload";
import { StatsCards } from "@/components/stats-cards";
import { UsageCharts } from "@/components/usage-charts";
import { FlexCandidates } from "@/components/flex-candidates";
import { SubscriptionList } from "@/components/subscription-list";
import { OptimizerSection, type CustomScorecardItem } from "@/components/optimizer-section";
import { ReportView } from "@/components/report-view";
import { SuccessPlanView } from "@/components/success-plan-view";
import { parseExcelFile, type AnalysisResult } from "@/lib/excel-parser";
import { calculateFlexCost, getSubscriptionCost } from "@/lib/pricing-estimator";
import { getOptimizerRecommendations, calculateASATieredPrice } from "@/lib/optimizer-logic";
import { subscriptionMatchesM2S, candidateMatchesM2S } from "@/lib/m2s-matching";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Activity, FileText, LayoutDashboard, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<Record<string, boolean>>({});
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [seatCounts, setSeatCounts] = useState<Record<string, number>>({});
  const [servicesCost, setServicesCost] = useState(0);
  const [viewMode, setViewMode] = useState<'dashboard' | 'successplan' | 'report'>('dashboard');
  const [isOptimizerOpen, setIsOptimizerOpen] = useState(false);
  const [hideFlex, setHideFlex] = useState(false);
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<Set<string>>(new Set());
  const [industryMode, setIndustryMode] = useState<'AEC' | 'MFG'>('AEC');
  // M2S (Move to Subscription) state
  const [m2sConfig, setM2sConfig] = useState<{
    subscription: string;
    seats: number;
    pricePerSeat: number;
  }>({ subscription: "AutoCAD", seats: 0, pricePerSeat: 0 });
  const [m2sAssignments, setM2sAssignments] = useState<Map<string, number>>(new Map());
  const [filteredFlexSavings, setFilteredFlexSavings] = useState<number | null>(null);
  const [userScores, setUserScores] = useState<Record<string, number>>({
    // AEC categories
    "Model Management": 1,
    "Collaboration & Coordination": 1,
    "CAD/BIM Standards": 1,
    // MFG categories
    "Data Management": 1,
    "PLM": 1,
    // Shared categories
    "Support and Training": 1,
    "Project Delivery": 1,
    "Design Automation": 1
  });
  const [touchedSliders, setTouchedSliders] = useState<Set<string>>(new Set());
  const [focusAreas, setFocusAreas] = useState<Set<string>>(new Set());
  const [companyName, setCompanyName] = useState<string>("");
  const [productTiers, setProductTiers] = useState<Record<string, string>>({
    "IDEATE Software Bundle by GRAITEC": "5-seat"
  });
  const [customItems, setCustomItems] = useState<CustomScorecardItem[]>([]);
  const [outcomeStatement, setOutcomeStatement] = useState<string>("");
  const [focusSubAreas, setFocusSubAreas] = useState<Set<string>>(new Set());
  const [generatedMetrics, setGeneratedMetrics] = useState<{metric: string; target: string}[]>([]);
  const [userMetrics, setUserMetrics] = useState<{metric: string; target: string}[]>([
    { metric: "", target: "" },
    { metric: "", target: "" }
  ]);
  const [generatedPhases, setGeneratedPhases] = useState<{
    phase: string;
    weeks: string;
    milestones: { name: string; week: number }[];
    deliverables: string[];
    activities: { task: string; owner: string; status: "milestone" | "task" }[];
  }[]>([]);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    setLoading(true);
    try {
      const result = await parseExcelFile(file);
      setData(result);
      setSelectedCandidates({}); // Reset selection on new file upload
      setSelectedServices(new Set()); // Reset services
      setSeatCounts({}); // Reset seat counts
      setServicesCost(0); // Reset service cost
      setViewMode('dashboard'); // Reset view
      setHideFlex(false); // Reset flex filter
      setSelectedSubscriptions(new Set()); // Reset subscription filter
      setM2sConfig({ subscription: "AutoCAD", seats: 0, pricePerSeat: 0 }); // Reset M2S config
      setM2sAssignments(new Map()); // Reset M2S assignments
      setTouchedSliders(new Set()); // Reset touched sliders
      setUserScores({
        // AEC categories
        "Model Management": 1,
        "Collaboration & Coordination": 1,
        "CAD/BIM Standards": 1,
        // MFG categories
        "Data Management": 1,
        "PLM": 1,
        // Shared categories
        "Support and Training": 1,
        "Project Delivery": 1,
        "Design Automation": 1
      }); // Reset user scores to 1
      setFocusAreas(new Set()); // Reset focus areas
      setProductTiers({ "IDEATE Software Bundle by GRAITEC": "5-seat" }); // Reset product tiers to default
      setFocusSubAreas(new Set()); // Reset focus sub-areas
      setOutcomeStatement(""); // Reset outcome statement
      setGeneratedMetrics([]); // Reset generated metrics
      setUserMetrics([{ metric: "", target: "" }, { metric: "", target: "" }]); // Reset user metrics
      setGeneratedPhases([]); // Reset generated phases
      toast({
        title: "Analysis Complete",
        description: `Successfully processed ${file.name}`,
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error Parsing File",
        description: "Please ensure the file format matches the template (Subscriptions, Users, Usage tabs).",
      });
    } finally {
      setLoading(false);
    }
  };

  // Build set of offering names from selected subscription keys (normalized lowercase)
  const selectedSubIds = useMemo(() => {
    if (!data || selectedSubscriptions.size === 0) return null;
    const ids = new Set<string>();
    selectedSubscriptions.forEach(key => {
      const parts = key.split('||');
      if (parts.length >= 2) {
        const subId = parts[0].trim();
        if (subId && !subId.startsWith('idx_')) {
          ids.add(subId);
        }
      }
    });
    if (ids.size === 0) {
      const names = new Set<string>();
      selectedSubscriptions.forEach(key => {
        const parts = key.split('||');
        if (parts.length >= 2) {
          names.add(parts[1].toLowerCase().trim());
        }
      });
      return { type: 'offering' as const, names };
    }
    return { type: 'subId' as const, ids };
  }, [data, selectedSubscriptions]);

  // Create filtered data view when subscription filter is active
  const effectiveData = useMemo(() => {
    if (!data || !selectedSubIds) return data;

    const userBelongsToSelected = (userKey: string): boolean => {
      const lowerKey = userKey.toLowerCase().trim();
      
      if (selectedSubIds.type === 'subId') {
        const userIds = data.users.userSubscriptionIds[lowerKey];
        if (userIds && userIds.some(id => selectedSubIds.ids.has(id))) {
          return true;
        }
        return false;
      } else {
        const allSubs = data.users.userSubscriptionsList[lowerKey];
        if (allSubs && allSubs.some(sub => selectedSubIds.names.has(sub.toLowerCase().trim()))) {
          return true;
        }
        const primarySub = data.users.userSubscriptions[lowerKey];
        if (primarySub && selectedSubIds.names.has(primarySub.toLowerCase().trim())) {
          return true;
        }
        return false;
      }
    };

    const filteredUsageByProduct: Record<string, number> = {};
    const filteredUsageByUserProduct: Record<string, Record<string, { days: number, firstDate: string | null, lastDate: string | null }>> = {};
    const matchedUsers = new Set<string>();
    
    Object.entries(data.usage.totalDaysByUserProduct).forEach(([user, products]) => {
      if (userBelongsToSelected(user)) {
        matchedUsers.add(user.toLowerCase());
        filteredUsageByUserProduct[user] = products;
        Object.entries(products).forEach(([product, info]) => {
          filteredUsageByProduct[product] = (filteredUsageByProduct[product] || 0) + info.days;
        });
      }
    });

    const filteredChartData = Object.entries(filteredUsageByProduct)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const filteredFlexCandidates = data.usage.flexCandidates.filter(c => 
      userBelongsToSelected(c.email)
    );

    let filteredHighUsageCount = 0;
    Object.entries(filteredUsageByUserProduct).forEach(([user]) => {
      const isFlexCandidate = filteredFlexCandidates.some(fc => fc.email.toLowerCase() === user.toLowerCase());
      if (!isFlexCandidate) {
        const hasRelevantUsage = Object.keys(filteredUsageByUserProduct[user] || {}).some(p => {
          const lp = p.toLowerCase();
          return ['autocad', 'civil 3d', 'revit', 'inventor', 'navisworks', '3ds max', 'fusion', 'maya', 'infraworks', 'plant 3d'].some(a => lp.includes(a));
        });
        if (hasRelevantUsage) filteredHighUsageCount++;
      }
    });

    const filterDesc = selectedSubIds.type === 'subId' 
      ? Array.from(selectedSubIds.ids) 
      : Array.from(selectedSubIds.names);
    console.log('[Sub Filter] Filter by:', selectedSubIds.type, filterDesc);
    console.log('[Sub Filter] Matched users:', matchedUsers.size, 'of', Object.keys(data.usage.totalDaysByUserProduct).length);
    console.log('[Sub Filter] Flex candidates:', filteredFlexCandidates.length, 'of', data.usage.flexCandidates.length);

    return {
      ...data,
      usage: {
        ...data.usage,
        totalDaysByProduct: filteredUsageByProduct,
        totalDaysByUserProduct: filteredUsageByUserProduct,
        totalUsageDays: Object.values(filteredUsageByProduct).reduce((s, d) => s + d, 0),
        chartData: filteredChartData,
        flexCandidates: filteredFlexCandidates,
        highUsageCount: filteredHighUsageCount,
      },
      users: {
        ...data.users,
        totalUsers: matchedUsers.size,
      }
    } as AnalysisResult;
  }, [data, selectedSubIds]);

  // Filter candidates same way as FlexCandidates component (ignore unknown subs)
  const validFlexCandidates = useMemo(() => {
    if (!effectiveData) return [];
    return effectiveData.usage.flexCandidates.filter(c => 
      c.currentSubscription && c.currentSubscription !== 'Unknown'
    );
  }, [effectiveData]);

  const displayedFlexCount = useMemo(() => {
    if (!hideFlex) return validFlexCandidates.length;
    return validFlexCandidates.filter(c => {
      const subLower = c.currentSubscription?.toLowerCase() || '';
      const productLower = c.product.toLowerCase();
      return !(subLower.includes('flex') || subLower.includes('token') || 
               productLower.includes('flex') || productLower.includes('token'));
    }).length;
  }, [validFlexCandidates, hideFlex]);

  // Calculate optimized budget (Flex Savings) - uses m2sAssignments from FlexCandidates
  const optimizedBudget = useMemo(() => {
    if (!data) return 0;

    let totalSavings = 0;
    validFlexCandidates.forEach(c => {
      // Only count if selected
      if (selectedCandidates[c.email]) {
        // Use M2S override price if this user is M2S-assigned, otherwise use standard subscription cost
        const subCost = m2sAssignments.has(c.email) 
          ? m2sAssignments.get(c.email)! 
          : getSubscriptionCost(c.currentSubscription);
        const flexCost = calculateFlexCost(c.product, c.daysUsed);
        const savings = subCost - flexCost;
        if (savings > 0) {
          totalSavings += savings;
        }
      }
    });
    
    return totalSavings;
  }, [validFlexCandidates, selectedCandidates, m2sAssignments]);

  // Calculate Services Cost
  useEffect(() => {
    if (!data) return;
    
    const recommendations = getOptimizerRecommendations(data, userScores, industryMode);
    let total = 0;
    
    recommendations.forEach(section => {
        section.recommendations.forEach(rec => {
            if (selectedServices.has(rec.text)) {
                if (rec.type === 'autodesk' || rec.type === 'product') {
                    // Check if product has price tiers (like IDEATE bundles) - these are fixed-seat bundles
                    if (rec.priceTiers) {
                      const selectedTier = productTiers[rec.text] || Object.keys(rec.priceTiers)[0];
                      const tierPrice = rec.priceTiers[selectedTier]?.price || rec.price;
                      total += tierPrice; // Bundles are fixed price, no seat multiplication
                    } else {
                      const seats = seatCounts[rec.text] || 1;
                      total += rec.price * seats;
                    }
                } else if (rec.text === "GRAITEC ASA Premium Support") {
                    // Use tiered pricing for ASA based on seat count
                    const seats = seatCounts[rec.text] || data.subscriptions.totalAssets || 10;
                    total += calculateASATieredPrice(seats);
                } else {
                    total += rec.price;
                }
            }
        });
    });

    customItems.forEach(ci => {
      if (selectedServices.has(ci.text)) {
        if (ci.type === 'autodesk' || ci.type === 'product') {
          const seats = seatCounts[ci.text] || 1;
          total += ci.price * seats;
        } else {
          total += ci.price;
        }
      }
    });
    
    setServicesCost(total);
  }, [data, selectedServices, seatCounts, userScores, industryMode, productTiers, customItems]);

  // Calculate filtered total assets
  const filteredTotalAssets = useMemo(() => {
    if (!data) return 0;
    
    let subs = data.subscriptions.list;
    
    if (hideFlex) {
      subs = subs.filter(sub => !sub.offeringName.toLowerCase().includes('flex'));
    }
    
    if (selectedSubscriptions.size > 0) {
      const selectedNames = new Set<string>();
      selectedSubscriptions.forEach(key => {
        const parts = key.split('||');
        if (parts.length >= 2) selectedNames.add(parts[1].toLowerCase().trim());
      });
      subs = subs.filter(sub => selectedNames.has(sub.offeringName.toLowerCase().trim()));
    }
    
    return subs.reduce((sum, sub) => sum + (sub.quantity || 0), 0);
  }, [data, hideFlex, selectedSubscriptions]);

  // Count of non-Flex assets whose subscription matches the chosen M2S product family.
  // Used by the M2S simulator so AEC Collection seats are only "consumed" by users
  // currently on AEC products (Revit, Civil 3D, AutoCAD, AEC Collection, etc.).
  const nonFlexMatchingCount = useMemo(() => {
    if (!data) return 0;

    let subs = data.subscriptions.list;
    if (hideFlex) {
      subs = subs.filter(sub => !sub.offeringName.toLowerCase().includes('flex'));
    }
    if (selectedSubscriptions.size > 0) {
      const selectedNames = new Set<string>();
      selectedSubscriptions.forEach(key => {
        const parts = key.split('||');
        if (parts.length >= 2) selectedNames.add(parts[1].toLowerCase().trim());
      });
      subs = subs.filter(sub => selectedNames.has(sub.offeringName.toLowerCase().trim()));
    }

    // Total assets whose offering matches the M2S subscription product family.
    const matchingTotalAssets = subs
      .filter(sub => subscriptionMatchesM2S(sub.offeringName, m2sConfig.subscription))
      .reduce((sum, sub) => sum + (sub.quantity || 0), 0);

    // Apply the same hideFlex filter to candidates that the table uses for displayedFlexCount,
    // so subtraction stays consistent between the asset count and the candidate pool.
    const candidatePool = hideFlex
      ? validFlexCandidates.filter(c => {
          const subLower = c.currentSubscription?.toLowerCase() || '';
          const productLower = c.product.toLowerCase();
          return !(subLower.includes('flex') || subLower.includes('token') ||
                   productLower.includes('flex') || productLower.includes('token'));
        })
      : validFlexCandidates;

    // Subtract Flex candidates whose product matches (they are not non-Flex assets).
    const matchingFlexCandidates = candidatePool.filter(c =>
      candidateMatchesM2S(c.product, c.currentSubscription, m2sConfig.subscription)
    ).length;

    return Math.max(0, matchingTotalAssets - matchingFlexCandidates);
  }, [data, hideFlex, selectedSubscriptions, m2sConfig.subscription, validFlexCandidates]);

  return (
    <div className="min-h-screen relative">
      {/* Background image - hidden in print */}
      <div 
        className="dashboard-bg fixed inset-0 bg-cover bg-center bg-no-repeat print:hidden"
        style={{ backgroundImage: "url('/bg-analytics.jpg')" }}
      />
      {/* Overlay with transparency - hidden in print - purple for AEC, orange for MFG */}
      <div className={`dashboard-bg fixed inset-0 print:hidden transition-colors duration-500 ${
        industryMode === 'MFG' ? 'bg-[#4a2800]/85' : 'bg-[#1a0b2e]/85'
      }`} />
      {/* Content layer */}
      <div className="relative z-10">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 print:hidden">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
                <img src="/graitec-logo.png" alt="Graitec Logo" className="h-12 object-contain" />
            </div>
            <h1 className="font-bold text-2xl tracking-tight text-black border-l border-black/20 pl-4 ml-1">Usage Optimizer <span className="text-base font-normal text-black/60">ver 5.0</span></h1>
            <div className="flex items-center gap-1 ml-4 bg-gray-100 rounded-full p-1" data-testid="toggle-industry-mode">
              <button
                onClick={() => setIndustryMode('AEC')}
                className={`px-3 py-1 text-sm font-medium rounded-full transition-all ${
                  industryMode === 'AEC' 
                    ? 'bg-[#1E0F69] text-white shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                data-testid="button-aec-mode"
              >
                AEC
              </button>
              <button
                onClick={() => setIndustryMode('MFG')}
                className={`px-3 py-1 text-sm font-medium rounded-full transition-all ${
                  industryMode === 'MFG' 
                    ? 'bg-[#EB9105] text-white shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                data-testid="button-mfg-mode"
              >
                MFG
              </button>
            </div>
          </div>
          
          {data && (
            <div className="flex items-center gap-2">
                <Button 
                    variant={viewMode === 'dashboard' ? 'default' : 'ghost'} 
                    size="sm"
                    onClick={() => setViewMode('dashboard')}
                    className="gap-2"
                    data-testid="button-dashboard"
                >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                </Button>
                <Button 
                    variant={viewMode === 'successplan' ? 'default' : 'ghost'} 
                    size="sm"
                    onClick={() => {
                      setViewMode('successplan');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="gap-2"
                    data-testid="button-successplan"
                >
                    <Target className="w-4 h-4" />
                    Success Plan
                </Button>
                <Button 
                    variant={viewMode === 'report' ? 'default' : 'ghost'} 
                    size="sm"
                    onClick={() => {
                      setViewMode('report');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="gap-2"
                    data-testid="button-report"
                >
                    <FileText className="w-4 h-4" />
                    Report
                </Button>
            </div>
          )}

        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {!data ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-12"
          >
            <div className="text-center mb-10 space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-white">Optimize Your Autodesk Investment</h2>
              <p className="text-slate-300 text-lg max-w-2xl mx-auto">
                Convert Cost Savings into Operational Excellence and Technology Innovation.
              </p>
            </div>
            <FileUpload onFileUpload={handleFileUpload} isLoading={loading} companyName={companyName} onCompanyNameChange={setCompanyName} />
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {viewMode === 'dashboard' && (
                <>
                    <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold tracking-tight text-white">Dashboard Overview</h2>
                    <button 
                        onClick={() => { setData(null); setCompanyName(""); }}
                        className="text-sm text-slate-300 hover:text-white transition-colors underline"
                    >
                        Upload new file
                    </button>
                    </div>

                    <StatsCards 
                    stats={{
                        totalAssets: filteredTotalAssets,
                        totalUsageDays: effectiveData!.usage.totalUsageDays,
                        totalUsers: effectiveData!.users.totalUsers,
                        flexCandidatesCount: displayedFlexCount,
                        optimizedBudget: filteredFlexSavings !== null ? filteredFlexSavings : optimizedBudget,
                        serviceCost: servicesCost
                    }}
                    industryMode={industryMode}
                    />

                    <div className="grid gap-4 grid-cols-1">
                    <SubscriptionList 
                        subscriptions={data.subscriptions.list} 
                        hideFlex={hideFlex}
                        selectedSubscriptions={selectedSubscriptions}
                        onSelectedSubscriptionsChange={setSelectedSubscriptions}
                    />
                    <UsageCharts data={effectiveData!} />
                    <FlexCandidates 
                        candidates={effectiveData!.usage.flexCandidates} 
                        selectedCandidates={selectedCandidates}
                        onSelectionChange={setSelectedCandidates}
                        hideFlex={hideFlex}
                        onHideFlexChange={setHideFlex}
                        m2sConfig={m2sConfig}
                        onM2sConfigChange={setM2sConfig}
                        onM2sAssignmentsChange={setM2sAssignments}
                        onFilteredSavingsChange={setFilteredFlexSavings}
                        totalAssets={filteredTotalAssets}
                        nonFlexMatchingCount={nonFlexMatchingCount}
                        usageByUserProduct={effectiveData!.usage.totalDaysByUserProduct}
                    />
                    <OptimizerSection 
                        data={data} 
                        selectedServices={selectedServices}
                        onSelectionChange={setSelectedServices}
                        seatCounts={seatCounts}
                        onSeatCountsChange={setSeatCounts}
                        userScores={userScores}
                        onUserScoresChange={setUserScores}
                        touchedSliders={touchedSliders}
                        onTouchedSlidersChange={setTouchedSliders}
                        focusAreas={focusAreas}
                        onFocusAreasChange={setFocusAreas}
                        isOpen={isOptimizerOpen}
                        onOpenChange={setIsOptimizerOpen}
                        industryMode={industryMode}
                        productTiers={productTiers}
                        onProductTiersChange={setProductTiers}
                        customItems={customItems}
                        onCustomItemsChange={setCustomItems}
                    />
                    </div>
                </>
            )}
            {viewMode === 'successplan' && (
                <SuccessPlanView 
                    data={data}
                    selectedServices={selectedServices}
                    userScores={userScores}
                    outcomeStatement={outcomeStatement}
                    onOutcomeStatementChange={setOutcomeStatement}
                    focusAreas={focusAreas}
                    flexSavings={filteredFlexSavings !== null ? filteredFlexSavings : optimizedBudget}
                    touchedSliders={touchedSliders}
                    focusSubAreas={focusSubAreas}
                    onFocusSubAreasChange={setFocusSubAreas}
                    generatedMetrics={generatedMetrics}
                    onGeneratedMetricsChange={setGeneratedMetrics}
                    userMetrics={userMetrics}
                    onUserMetricsChange={setUserMetrics}
                    seatCounts={seatCounts}
                    generatedPhases={generatedPhases}
                    onGeneratedPhasesChange={setGeneratedPhases}
                    industryMode={industryMode}
                    companyName={companyName}
                />
            )}
            {viewMode === 'report' && (
                <ReportView 
                    data={data} 
                    selectedServices={selectedServices} 
                    servicesCost={servicesCost}
                    flexSavings={filteredFlexSavings !== null ? filteredFlexSavings : optimizedBudget}
                    selectedCandidates={selectedCandidates}
                    userScores={userScores}
                    outcomeStatement={outcomeStatement}
                    focusAreas={focusAreas}
                    focusSubAreas={focusSubAreas}
                    generatedMetrics={generatedMetrics}
                    userMetrics={userMetrics}
                    seatCounts={seatCounts}
                    generatedPhases={generatedPhases}
                    industryMode={industryMode}
                    companyName={companyName}
                />
            )}
          </motion.div>
        )}
      </main>
      </div>
    </div>
  );
}
