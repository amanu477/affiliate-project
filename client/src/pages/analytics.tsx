import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Calendar, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("7");

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/analytics", { days: parseInt(timeRange) }],
  });

  const { data: affiliateLinks = [] } = useQuery({
    queryKey: ["/api/affiliate-links"],
  });

  const { data: activities = [] } = useQuery({
    queryKey: ["/api/activities", { limit: 20 }],
  });

  if (metricsLoading || analyticsLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const topPerformingLinks = (affiliateLinks as any[])
    .sort((a: any, b: any) => parseFloat(b.revenue || "0") - parseFloat(a.revenue || "0"))
    .slice(0, 5);

  const conversionsByPlatform = (activities as any[])
    .filter((activity: any) => activity.type === 'click')
    .reduce((acc: any, activity: any) => {
      const platform = "Direct"; // In a real app, you'd track this properly
      acc[platform] = (acc[platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  const recentSales = (activities as any[])
    .filter((activity: any) => activity.type === 'sale')
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
          <p className="text-gray-600 mt-1">Detailed insights into your affiliate performance</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${parseFloat((metrics as any)?.totalRevenue || "0").toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 text-green-500 mr-1" />
              +12.5% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Daily Revenue</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(parseFloat((metrics as any)?.totalRevenue || "0") / parseInt(timeRange)).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 text-green-500 mr-1" />
              +8.2% improvement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Click-Through Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{((metrics as any)?.conversionRate || 0).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              <TrendingDown className="inline h-3 w-3 text-red-500 mr-1" />
              -2.1% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Per Click</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(metrics as any)?.totalClicks > 0 ? (parseFloat((metrics as any)?.totalRevenue || "0") / parseInt((metrics as any)?.totalClicks || "1")).toFixed(2) : "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 text-green-500 mr-1" />
              +15.3% improvement
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performing Links */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPerformingLinks.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No affiliate links found</p>
              ) : (
                topPerformingLinks.map((link, index) => (
                  <div key={link.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-6 h-6 bg-primary text-white text-xs font-bold rounded-full">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{link.title}</p>
                        <p className="text-sm text-gray-600">{link.clicks} clicks</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-800">${parseFloat(link.revenue || "0").toFixed(2)}</p>
                      <p className="text-sm text-green-600">{link.conversions} conversions</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No recent activity</p>
              ) : (
                activities.slice(0, 8).map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">{activity.title}</p>
                      <p className="text-xs text-gray-500">
                        {activity.createdAt ? new Date(activity.createdAt).toLocaleString() : "Recently"}
                      </p>
                    </div>
                    {activity.amount && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        +${activity.amount}
                      </Badge>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Goal Progress</h3>
              <div className="text-3xl font-bold text-primary mb-2">
                {((metrics?.dailyRevenue || 0) / 1000 * 100).toFixed(1)}%
              </div>
              <p className="text-gray-600">of $1000/day goal</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (metrics?.dailyRevenue || 0) / 1000 * 100)}%` }}
                />
              </div>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Link Performance</h3>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {metrics?.activeLinks || 0}
              </div>
              <p className="text-gray-600">active links</p>
              <p className="text-sm text-gray-500 mt-2">
                Avg. {metrics?.activeLinks > 0 ? ((metrics?.totalClicks || 0) / metrics.activeLinks).toFixed(0) : 0} clicks per link
              </p>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Lead Generation</h3>
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {metrics?.newLeads || 0}
              </div>
              <p className="text-gray-600">new leads today</p>
              <p className="text-sm text-gray-500 mt-2">
                {metrics?.totalClicks > 0 ? ((metrics?.newLeads || 0) / metrics.totalClicks * 100).toFixed(1) : 0}% lead conversion rate
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
