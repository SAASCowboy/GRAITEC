import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Package, Calendar, Wallet, TrendingUp, Scale } from "lucide-react";

type IndustryMode = 'AEC' | 'MFG';

interface StatsCardsProps {
  stats: {
    totalAssets: number;
    totalUsageDays: number;
    totalUsers: number;
    flexCandidatesCount: number;
    optimizedBudget: number;
    serviceCost?: number;
  };
  industryMode?: IndustryMode;
}

export function StatsCards({ stats, industryMode = 'AEC' }: StatsCardsProps) {
  // GRAITEC Brand Colors:
  // Primary Orange: #EB9105 (Close to amber-500/600)
  // Secondary Purple: #1E0F69 (Close to violet-950 or indigo-950)
  
  const bgColor = industryMode === 'MFG' ? 'bg-[#4a2800]/95' : 'bg-[#1a0b2e]/95';
  
  return (
    <div className={`grid gap-4 grid-cols-2 md:grid-cols-4 lg:grid-cols-7 sticky top-16 z-40 ${bgColor} backdrop-blur-md py-4 -mx-4 px-4 border-b border-white/10 shadow-2xl transition-all`}>
      <Card className="hover:shadow-lg transition-all border-l-4 border-l-slate-400 bg-white/95 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 truncate">Total Assets</CardTitle>
          <Package className="h-4 w-4 text-slate-400" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-2xl font-black text-slate-800" data-testid="stat-total-assets">{stats.totalAssets.toLocaleString()}</div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-all border-l-4 border-l-[#1E0F69] bg-white/95 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-[#1E0F69] truncate">Usage Days</CardTitle>
          <Calendar className="h-4 w-4 text-[#1E0F69]" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-2xl font-black text-slate-800" data-testid="stat-total-usage">{stats.totalUsageDays.toLocaleString()}</div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-all border-l-4 border-l-[#1E0F69] bg-white/95 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-[#1E0F69] truncate">Total Users</CardTitle>
          <Users className="h-4 w-4 text-[#1E0F69]" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-2xl font-black text-slate-800" data-testid="stat-total-users">{stats.totalUsers}</div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-all border-l-4 border-l-[#1E0F69] bg-white/95 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-[#1E0F69] truncate">Flex Candidates</CardTitle>
          <Users className="h-4 w-4 text-[#1E0F69]" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-2xl font-black text-slate-800" data-testid="stat-flex-candidates">
            {stats.flexCandidatesCount}
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-all border-l-4 border-l-emerald-500 bg-white/95 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-emerald-600 truncate">Est. Savings</CardTitle>
          <Wallet className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-2xl font-black text-emerald-600" data-testid="stat-optimized-budget">
            ${stats.optimizedBudget.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-all border-l-4 border-l-blue-500 bg-white/95 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-blue-600 truncate">Optimized Investment</CardTitle>
          <TrendingUp className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-2xl font-black text-slate-800" data-testid="stat-service-cost">
            ${(stats.serviceCost || 0).toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-lg transition-all border-l-4 border-l-[#EB9105] bg-white/95 backdrop-blur">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-[#EB9105] truncate">Net Financial Impact</CardTitle>
          <Scale className="h-4 w-4 text-[#EB9105]" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className={`text-2xl font-black ${(stats.optimizedBudget - (stats.serviceCost || 0)) >= 0 ? 'text-emerald-600' : 'text-red-600'}`} data-testid="stat-net-impact">
            ${(stats.optimizedBudget - (stats.serviceCost || 0)).toLocaleString()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

