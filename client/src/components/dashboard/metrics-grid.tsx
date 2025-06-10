import { TrendingUp, MousePointer, Link, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MetricsGridProps {
  totalClicks: number;
  conversionRate: number;
  activeLinks: number;
  newLeads: number;
}

export default function MetricsGrid({ 
  totalClicks, 
  conversionRate, 
  activeLinks, 
  newLeads 
}: MetricsGridProps) {
  const metrics = [
    {
      title: "Total Clicks",
      value: totalClicks.toLocaleString(),
      change: "+23.4%",
      changeType: "increase" as const,
      icon: MousePointer,
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
    },
    {
      title: "Conversion Rate",
      value: `${conversionRate.toFixed(1)}%`,
      change: "+0.8%",
      changeType: "increase" as const,
      icon: TrendingUp,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Active Links",
      value: activeLinks.toString(),
      change: "2 pending",
      changeType: "neutral" as const,
      icon: Link,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
    },
    {
      title: "New Leads",
      value: newLeads.toString(),
      change: "+12 today",
      changeType: "increase" as const,
      icon: Users,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        
        return (
          <Card key={metric.title} className="bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{metric.value}</p>
                  <p className={`text-sm mt-1 flex items-center ${
                    metric.changeType === "increase" 
                      ? "text-green-600" 
                      : metric.changeType === "decrease" 
                      ? "text-red-600" 
                      : "text-orange-600"
                  }`}>
                    {metric.changeType === "increase" && (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    )}
                    {metric.changeType === "neutral" && (
                      <span className="w-3 h-3 mr-1">→</span>
                    )}
                    {metric.change}
                  </p>
                </div>
                <div className={`w-12 h-12 ${metric.iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-6 h-6 ${metric.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
