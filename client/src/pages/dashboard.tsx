import { useState, useMemo } from "react";
import { FileUpload } from "@/components/file-upload";
import { StatsCards } from "@/components/stats-cards";
import { UsageCharts } from "@/components/usage-charts";
import { FlexCandidates } from "@/components/flex-candidates";
import { SubscriptionList } from "@/components/subscription-list";
import { OptimizerSection } from "@/components/optimizer-section";
import { parseExcelFile, type AnalysisResult } from "@/lib/excel-parser";
import { calculateFlexCost, getSubscriptionCost } from "@/lib/pricing-estimator";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState<Record<string, boolean>>({});
  const [servicesCost, setServicesCost] = useState(0);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    setLoading(true);
    try {
      const result = await parseExcelFile(file);
      setData(result);
      setSelectedCandidates({}); // Reset selection on new file upload
      setServicesCost(0); // Reset service cost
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

  const optimizedBudget = useMemo(() => {
    if (!data) return 0;
    
    // Filter candidates same way as FlexCandidates component (ignore unknown subs)
    const validCandidates = data.usage.flexCandidates.filter(c => 
      c.currentSubscription && c.currentSubscription !== 'Unknown'
    );

    let totalSavings = 0;
    validCandidates.forEach(c => {
      // Only count if selected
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
  }, [data, selectedCandidates]);

  return (
    <div className="min-h-screen bg-[#1a0b2e]">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">GRAITEC <span className="font-normal text-muted-foreground">Usage Optimizer</span></h1>
          </div>
          <div className="text-sm text-muted-foreground">v1.0</div>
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
              <h2 className="text-3xl font-bold tracking-tight text-white">Optimize your Autodesk investment</h2>
              <p className="text-slate-300 text-lg max-w-2xl mx-auto">
                Upload your usage report to identify unused subscriptions, verify users, and find candidates for Flex token savings.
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
                totalAssets: data.subscriptions.totalAssets,
                totalUsageDays: data.usage.totalUsageDays,
                unverifiedUsers: data.users.unverified,
                flexCandidatesCount: data.usage.flexCandidates.length,
                optimizedBudget: optimizedBudget,
                serviceCost: servicesCost
              }} 
            />

            <div className="grid gap-4 md:grid-cols-1">
               <SubscriptionList subscriptions={data.subscriptions.list} />
               <UsageCharts data={data.usage.chartData} />
               <FlexCandidates 
                 candidates={data.usage.flexCandidates} 
                 selectedCandidates={selectedCandidates}
                 onSelectionChange={setSelectedCandidates}
               />
               <OptimizerSection data={data} onCostChange={setServicesCost} />
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
