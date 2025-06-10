import { useQuery } from "@tanstack/react-query";
import RevenueGoalCard from "@/components/dashboard/revenue-goal-card";
import MetricsGrid from "@/components/dashboard/metrics-grid";
import RevenueChart from "@/components/dashboard/revenue-chart";
import TopLinksCard from "@/components/dashboard/top-links-card";
import ActionCards from "@/components/dashboard/action-cards";
import RecentActivity from "@/components/dashboard/recent-activity";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ["/api/activities"],
  });

  const { data: affiliateLinks, isLoading: linksLoading } = useQuery({
    queryKey: ["/api/affiliate-links"],
  });

  if (metricsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <RevenueGoalCard dailyRevenue={metrics?.dailyRevenue || 0} />
      
      <MetricsGrid 
        totalClicks={metrics?.totalClicks || 0}
        conversionRate={metrics?.conversionRate || 0}
        activeLinks={metrics?.activeLinks || 0}
        newLeads={metrics?.newLeads || 0}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <TopLinksCard 
          links={affiliateLinks || []} 
          isLoading={linksLoading} 
        />
      </div>

      <ActionCards />

      <RecentActivity 
        activities={activities || []} 
        isLoading={activitiesLoading} 
      />
    </div>
  );
}
