import { useState, useMemo, useEffect } from "react";
import { FileUpload } from "@/components/file-upload";
import { StatsCards } from "@/components/stats-cards";
import { UsageCharts } from "@/components/usage-charts";
import { FlexCandidates } from "@/components/flex-candidates";
import { SubscriptionList } from "@/components/subscription-list";
import { OptimizerSection } from "@/components/optimizer-section";
import { ReportView } from "@/components/report-view";
import { SuccessPlanView } from "@/components/success-plan-view";
import { parseExcelFile, type AnalysisResult } from "@/lib/excel-parser";
import { calculateFlexCost, getSubscriptionCost } from "@/lib/pricing-estimator";
import { getOptimizerRecommendations } from "@/lib/optimizer-logic";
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
  // M2S (Move to Subscription) state
  const [m2sConfig, setM2sConfig] = useState<{
    subscription: string;
    seats: number;
    pricePerSeat: number;
  }>({ subscription: "AutoCAD", seats: 0, pricePerSeat: 0 });
  const [m2sAssignments, setM2sAssignments] = useState<Map<string, number>>(new Map());
  const [userScores, setUserScores] = useState<Record<string, number>>({
    "Model Management": 1,
    "Collaboration & Coordination": 1,
    "CAD/BIM Standards": 1,
    "Support and Training": 1,
    "Project Delivery": 1
  });
  const [touchedSliders, setTouchedSliders] = useState<Set<string>>(new Set());
  const [focusAreas, setFocusAreas] = useState<Set<string>>(new Set());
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
      setM2sConfig({ subscription: "AutoCAD", seats: 0, pricePerSeat: 0 }); // Reset M2S config
      setM2sAssignments(new Map()); // Reset M2S assignments
      setTouchedSliders(new Set()); // Reset touched sliders
      setUserScores({
        "Model Management": 1,
        "Collaboration & Coordination": 1,
        "CAD/BIM Standards": 1,
        "Support and Training": 1,
        "Project Delivery": 1
      }); // Reset user scores to 1
      setFocusAreas(new Set()); // Reset focus areas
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

  // Compute M2S assignments from ALL users sorted by total usage days (highest first)
  // M2S goes to power users first, not Flex candidates
  const computedM2sAssignments = useMemo(() => {
    if (!data || m2sConfig.seats <= 0 || m2sConfig.pricePerSeat <= 0) return new Map<string, number>();
    
    // Build list of ALL users with their total usage days from totalDaysByUserProduct
    // Structure is: User (email) -> Product -> { days, lastDate }
    // Normalize emails to lowercase for consistent matching
    const allUsersUsage: { email: string; totalDays: number }[] = [];
    const userProductData = data.usage.totalDaysByUserProduct;
    
    for (const rawEmail of Object.keys(userProductData)) {
      const email = rawEmail.toLowerCase().trim();
      // Skip non-email entries
      if (!email.includes('@')) continue;
      
      const products = userProductData[rawEmail];
      let totalDays = 0;
      for (const product of Object.keys(products)) {
        totalDays += products[product].days;
      }
      allUsersUsage.push({ email, totalDays });
    }
    
    // Sort ALL users by totalDays descending (highest usage first) - these are power users who get M2S
    allUsersUsage.sort((a, b) => b.totalDays - a.totalDays || a.email.localeCompare(b.email));
    
    // Assign M2S to top N users by usage (power users get subscriptions)
    const assignments = new Map<string, number>();
    for (let i = 0; i < Math.min(m2sConfig.seats, allUsersUsage.length); i++) {
      assignments.set(allUsersUsage[i].email, m2sConfig.pricePerSeat);
    }
    return assignments;
  }, [data, m2sConfig]);

  // Sync computed assignments to state for child components
  useEffect(() => {
    setM2sAssignments(computedM2sAssignments);
  }, [computedM2sAssignments]);

  // Calculate optimized budget (Flex Savings) - excludes M2S users since they're not Flex candidates
  const optimizedBudget = useMemo(() => {
    if (!data) return 0;
    
    // Filter candidates same way as FlexCandidates component (ignore unknown subs AND M2S users)
    const validCandidates = data.usage.flexCandidates.filter(c => 
      c.currentSubscription && c.currentSubscription !== 'Unknown' && !m2sAssignments.has(c.email.toLowerCase().trim())
    );

    let totalSavings = 0;
    validCandidates.forEach(c => {
      // Only count if selected (M2S users are already excluded above)
      if (selectedCandidates[c.email]) {
        const subCost = getSubscriptionCost(c.currentSubscription);
        const flexCost = calculateFlexCost(c.product, c.daysUsed);
        const savings = subCost - flexCost;
        if (savings > 0) {
          totalSavings += savings;
        }
      }
    });
    
    return totalSavings;
  }, [data, selectedCandidates, m2sAssignments]);

  // Calculate Services Cost
  useEffect(() => {
    if (!data) return;
    
    const recommendations = getOptimizerRecommendations(data, userScores);
    let total = 0;
    
    recommendations.forEach(section => {
        section.recommendations.forEach(rec => {
            if (selectedServices.has(rec.text)) {
                if (rec.type === 'autodesk' || rec.type === 'product') {
                    const seats = seatCounts[rec.text] || 1;
                    total += rec.price * seats;
                } else {
                    total += rec.price;
                }
            }
        });
    });
    
    setServicesCost(total);
  }, [data, selectedServices, seatCounts, userScores]);

  // Calculate filtered total assets
  const filteredTotalAssets = useMemo(() => {
    if (!data) return 0;
    
    if (hideFlex) {
      return data.subscriptions.list
        .filter(sub => !sub.offeringName.toLowerCase().includes('flex'))
        .reduce((sum, sub) => sum + (sub.quantity || 0), 0);
    }
    
    return data.subscriptions.totalAssets;
  }, [data, hideFlex]);

  return (
    <div className="min-h-screen relative">
      {/* Background image - hidden in print */}
      <div 
        className="dashboard-bg fixed inset-0 bg-cover bg-center bg-no-repeat print:hidden"
        style={{ backgroundImage: "url('/bg-analytics.jpg')" }}
      />
      {/* Purple overlay with transparency - hidden in print */}
      <div className="dashboard-bg fixed inset-0 bg-[#1a0b2e]/85 print:hidden" />
      {/* Content layer */}
      <div className="relative z-10">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 print:hidden">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
                <img src="/graitec-logo.png" alt="Graitec Logo" className="h-12 object-contain" />
            </div>
            <h1 className="font-bold text-2xl tracking-tight text-black border-l border-black/20 pl-4 ml-1">Usage Optimizer <span className="text-base font-normal text-black/60">ver 1.0</span></h1>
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
            <FileUpload onFileUpload={handleFileUpload} isLoading={loading} />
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
                        onClick={() => setData(null)}
                        className="text-sm text-slate-300 hover:text-white transition-colors underline"
                    >
                        Upload new file
                    </button>
                    </div>

                    <StatsCards 
                    stats={{
                        totalAssets: filteredTotalAssets,
                        totalUsageDays: data.usage.totalUsageDays,
                        totalUsers: data.users.totalUsers,
                        flexCandidatesCount: data.usage.flexCandidates.length,
                        optimizedBudget: optimizedBudget,
                        serviceCost: servicesCost
                    }} 
                    />

                    <div className="grid gap-4 grid-cols-1">
                    <SubscriptionList 
                        subscriptions={data.subscriptions.list} 
                        hideFlex={hideFlex}
                    />
                    <UsageCharts data={data} />
                    <FlexCandidates 
                        candidates={data.usage.flexCandidates} 
                        selectedCandidates={selectedCandidates}
                        onSelectionChange={setSelectedCandidates}
                        hideFlex={hideFlex}
                        onHideFlexChange={setHideFlex}
                        m2sConfig={m2sConfig}
                        onM2sConfigChange={setM2sConfig}
                        m2sAssignments={m2sAssignments}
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
                    flexSavings={optimizedBudget}
                    touchedSliders={touchedSliders}
                    focusSubAreas={focusSubAreas}
                    onFocusSubAreasChange={setFocusSubAreas}
                    generatedMetrics={generatedMetrics}
                    onGeneratedMetricsChange={setGeneratedMetrics}
                    userMetrics={userMetrics}
                    onUserMetricsChange={setUserMetrics}
                    generatedPhases={generatedPhases}
                    onGeneratedPhasesChange={setGeneratedPhases}
                />
            )}
            {viewMode === 'report' && (
                <ReportView 
                    data={data} 
                    selectedServices={selectedServices} 
                    servicesCost={servicesCost}
                    flexSavings={optimizedBudget}
                    selectedCandidates={selectedCandidates}
                    userScores={userScores}
                    outcomeStatement={outcomeStatement}
                    focusAreas={focusAreas}
                    focusSubAreas={focusSubAreas}
                    generatedMetrics={generatedMetrics}
                    userMetrics={userMetrics}
                    generatedPhases={generatedPhases}
                />
            )}
          </motion.div>
        )}
      </main>
      </div>
    </div>
  );
}
