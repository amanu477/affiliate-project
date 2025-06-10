import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface RevenueGoalCardProps {
  dailyRevenue: number;
}

export default function RevenueGoalCard({ dailyRevenue }: RevenueGoalCardProps) {
  const goal = 1000;
  const progressPercentage = Math.min((dailyRevenue / goal) * 100, 100);
  const remaining = Math.max(goal - dailyRevenue, 0);

  return (
    <Card className="bg-white">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-800">Daily Revenue Goal</CardTitle>
          <span className="text-2xl font-bold text-green-600">${dailyRevenue.toFixed(2)}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Progress to $1000/day</span>
            <span>{progressPercentage.toFixed(1)}%</span>
          </div>
          <Progress value={progressPercentage} className="h-3" />
          <p className="text-sm text-gray-600">
            ${remaining.toFixed(2)} remaining to reach daily goal
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
