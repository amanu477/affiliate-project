import { useState } from "react";
import { Bot, Calendar, Zap, Plus, Upload, BarChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function ActionCards() {
  const [, setLocation] = useLocation();

  const actionCards = [
    {
      title: "AI Content",
      description: "Generate engaging social media posts automatically",
      icon: Bot,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      buttonText: "Generate Posts",
      buttonClass: "bg-purple-600 hover:bg-purple-700",
      lastAction: "Last generated: 2 hours ago",
      successRate: "Success rate: 94%",
      onClick: () => setLocation("/ai-content"),
    },
    {
      title: "Scheduler",
      description: "Posts scheduled for today",
      icon: Calendar,
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
      buttonText: "Schedule Posts",
      buttonClass: "bg-primary hover:bg-blue-600",
      posts: [
        { platform: "Instagram", status: "posted", statusColor: "bg-green-100 text-green-600" },
        { platform: "Twitter", status: "2:30 PM", statusColor: "bg-yellow-100 text-yellow-600" },
        { platform: "LinkedIn", status: "5:00 PM", statusColor: "bg-yellow-100 text-yellow-600" },
      ],
      onClick: () => setLocation("/social-scheduler"),
    },
    {
      title: "Quick Actions",
      description: "Common tasks and shortcuts",
      icon: Zap,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      actions: [
        { text: "Create New Link", icon: Plus, onClick: () => setLocation("/affiliate-links") },
        { text: "Import Leads", icon: Upload, onClick: () => setLocation("/leads") },
        { text: "View Reports", icon: BarChart, onClick: () => setLocation("/analytics") },
      ],
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {actionCards.map((card) => {
        const Icon = card.icon;
        
        return (
          <Card key={card.title} className="bg-white">
            <CardHeader className="pb-4">
              <div className="flex items-center">
                <div className={`w-10 h-10 ${card.iconBg} rounded-lg flex items-center justify-center mr-3`}>
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
                <CardTitle className="text-lg font-semibold text-gray-800">{card.title}</CardTitle>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-gray-600">{card.description}</p>
              
              {/* AI Content Card */}
              {card.title === "AI Content" && (
                <>
                  <Button 
                    className={`w-full text-white transition-colors ${card.buttonClass}`}
                    onClick={card.onClick}
                  >
                    <Bot className="w-4 h-4 mr-2" />
                    {card.buttonText}
                  </Button>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>{card.lastAction}</p>
                    <p>{card.successRate}</p>
                  </div>
                </>
              )}
              
              {/* Scheduler Card */}
              {card.title === "Scheduler" && card.posts && (
                <>
                  <div className="space-y-2">
                    {card.posts.map((post, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{post.platform}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${post.statusColor}`}>
                          {post.status}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Button 
                    className={`w-full text-white transition-colors ${card.buttonClass}`}
                    onClick={card.onClick}
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    {card.buttonText}
                  </Button>
                </>
              )}
              
              {/* Quick Actions Card */}
              {card.title === "Quick Actions" && card.actions && (
                <div className="space-y-3">
                  {card.actions.map((action, index) => {
                    const ActionIcon = action.icon;
                    return (
                      <Button
                        key={index}
                        variant="outline"
                        className="w-full justify-start text-left p-3 h-auto border border-gray-200 hover:bg-gray-50 transition-colors"
                        onClick={action.onClick}
                      >
                        <ActionIcon className="w-4 h-4 mr-3 text-gray-600" />
                        {action.text}
                      </Button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
