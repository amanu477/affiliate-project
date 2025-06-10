import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink } from "lucide-react";
import type { AffiliateLink } from "@shared/schema";

interface TopLinksCardProps {
  links: AffiliateLink[];
  isLoading: boolean;
}

export default function TopLinksCard({ links, isLoading }: TopLinksCardProps) {
  // Sort links by revenue and take top 3
  const topLinks = links
    .sort((a, b) => parseFloat(b.revenue || "0") - parseFloat(a.revenue || "0"))
    .slice(0, 3);

  if (isLoading) {
    return (
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-800">Top Performing Links</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <div className="text-right">
                  <Skeleton className="h-4 w-16 mb-1" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-800">Top Performing Links</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topLinks.length === 0 ? (
            <div className="text-center py-8">
              <ExternalLink className="mx-auto h-8 w-8 text-gray-400 mb-2" />
              <p className="text-gray-500 text-sm">No affiliate links found</p>
              <p className="text-gray-400 text-xs mt-1">Create some links to see performance data</p>
            </div>
          ) : (
            topLinks.map((link) => (
              <div key={link.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">{link.title}</p>
                  <p className="text-sm text-gray-600 truncate">{link.shortUrl}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <p className="font-semibold text-gray-800">
                    ${parseFloat(link.revenue || "0").toFixed(0)}
                  </p>
                  <p className="text-sm text-green-600">
                    {link.clicks?.toLocaleString() || 0} clicks
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
