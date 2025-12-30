import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Package, AlertTriangle, Calendar } from "lucide-react";

interface StatsCardsProps {
  stats: {
    totalAssets: number;
    totalUsageDays: number;
    unverifiedUsers: number;
    flexCandidatesCount: number;
    optimizedBudget: number;
    serviceCost?: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid gap-2 grid-cols-2 md:grid-cols-3 lg:grid-cols-6 sticky top-16 z-40 bg-[#1a0b2e]/95 backdrop-blur py-2 -mx-4 px-4 border-b border-white/5 shadow-xl transition-all">
      <Card className="hover:shadow-md transition-shadow bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-medium truncate">Assets</CardTitle>
          <Package className="h-3 w-3 text-muted-foreground" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-lg font-bold" data-testid="stat-total-assets">{stats.totalAssets}</div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-medium truncate">Days Used</CardTitle>
          <Calendar className="h-3 w-3 text-emerald-500" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-lg font-bold" data-testid="stat-total-usage">{stats.totalUsageDays}</div>
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow bg-card/80 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-medium truncate text-amber-600">Unverified</CardTitle>
          <AlertTriangle className="h-3 w-3 text-amber-500" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-lg font-bold text-amber-600" data-testid="stat-unverified">{stats.unverifiedUsers}</div>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50/90 dark:bg-amber-900/10 dark:border-amber-800 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-medium text-amber-900 dark:text-amber-100 truncate">Flex Users</CardTitle>
          <Users className="h-3 w-3 text-amber-600 dark:text-amber-400" />
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-lg font-bold text-amber-900 dark:text-amber-100" data-testid="stat-flex-candidates">
            {stats.flexCandidatesCount}
          </div>
        </CardContent>
      </Card>

      <Card className="border-emerald-200 bg-emerald-50/90 dark:bg-emerald-900/10 dark:border-emerald-800 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-medium text-emerald-900 dark:text-emerald-100 truncate">Savings</CardTitle>
          <div className="h-3 w-3 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">$</div>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-lg font-bold text-emerald-900 dark:text-emerald-100" data-testid="stat-optimized-budget">
            ${stats.optimizedBudget.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card className="border-blue-200 bg-blue-50/90 dark:bg-blue-900/10 dark:border-blue-800 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 p-3">
          <CardTitle className="text-xs font-medium text-blue-900 dark:text-blue-100 truncate">Investment</CardTitle>
          <div className="h-3 w-3 text-blue-600 dark:text-blue-400 font-bold text-[10px]">$</div>
        </CardHeader>
        <CardContent className="p-3 pt-0">
          <div className="text-lg font-bold text-blue-900 dark:text-blue-100" data-testid="stat-service-cost">
            ${(stats.serviceCost || 0).toLocaleString()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
