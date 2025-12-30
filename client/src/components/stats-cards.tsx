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
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="stat-total-assets">{stats.totalAssets}</div>
          <p className="text-xs text-muted-foreground">Autodesk subscriptions</p>
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Days of Usage</CardTitle>
          <Calendar className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="stat-total-usage">{stats.totalUsageDays}</div>
          <p className="text-xs text-muted-foreground">Total product usage days</p>
        </CardContent>
      </Card>

      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Unverified Users</CardTitle>
          <AlertTriangle className="h-4 w-4 text-amber-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="stat-unverified">{stats.unverifiedUsers}</div>
          <p className="text-xs text-muted-foreground">Require attention</p>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50 dark:bg-amber-900/10 dark:border-amber-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-amber-900 dark:text-amber-100">Flex Candidates</CardTitle>
          <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-amber-900 dark:text-amber-100" data-testid="stat-flex-candidates">
            {stats.flexCandidatesCount}
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-300">
            Using products &lt; 84 days/year
          </p>
        </CardContent>
      </Card>

      <Card className="border-emerald-200 bg-emerald-50 dark:bg-emerald-900/10 dark:border-emerald-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-emerald-900 dark:text-emerald-100">Optimized Budget</CardTitle>
          <div className="h-4 w-4 text-emerald-600 dark:text-emerald-400 font-bold">$</div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-100" data-testid="stat-optimized-budget">
            ${stats.optimizedBudget.toLocaleString()}
          </div>
          <p className="text-xs text-emerald-700 dark:text-emerald-300">
            Estimated annual savings
          </p>
        </CardContent>
      </Card>

      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/10 dark:border-blue-800">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">Service Investment</CardTitle>
          <div className="h-4 w-4 text-blue-600 dark:text-blue-400 font-bold">$</div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-900 dark:text-blue-100" data-testid="stat-service-cost">
            ${(stats.serviceCost || 0).toLocaleString()}
          </div>
          <p className="text-xs text-blue-700 dark:text-blue-300">
            Selected services cost
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
