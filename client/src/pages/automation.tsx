import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Bot, Zap, TrendingUp, Target, Play, Settings, BarChart3 } from "lucide-react";

export default function Automation() {
  const [niche, setNiche] = useState("");
  const [platforms, setPlatforms] = useState<string[]>(["instagram", "tiktok"]);
  const [postsPerDay, setPostsPerDay] = useState(2);
  const [isRunning, setIsRunning] = useState(false);
  const { toast } = useToast();

  // Auto-discover products mutation
  const discoverProductsMutation = useMutation({
    mutationFn: (data: { niche: string; budget?: number }) => 
      apiRequest("POST", "/api/automation/discover-products", data),
    onSuccess: (data) => {
      toast({
        title: "Products Discovered",
        description: `Found ${data.products?.length || 0} profitable products in ${niche}`,
      });
    },
    onError: () => {
      toast({
        title: "Discovery Failed", 
        description: "Failed to discover products. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Auto-create links mutation
  const createLinksMutation = useMutation({
    mutationFn: (data: { niche: string; count: number }) => 
      apiRequest("POST", "/api/automation/auto-create-links", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/affiliate-links"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Links Created",
        description: "Affiliate links automatically created and added to your dashboard",
      });
    }
  });

  // Generate content mutation
  const generateContentMutation = useMutation({
    mutationFn: (data: { niche: string; platforms: string[]; postsPerDay: number }) => 
      apiRequest("POST", "/api/automation/generate-content", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({
        title: "Content Generated",
        description: "AI-powered content scheduled across your platforms",
      });
    }
  });

  // Full automation cycle mutation
  const runAutomationMutation = useMutation({
    mutationFn: (data: { niche: string }) => 
      apiRequest("POST", "/api/automation/run-cycle", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      queryClient.invalidateQueries({ queryKey: ["/api/affiliate-links"] });
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setIsRunning(false);
      toast({
        title: "Automation Complete",
        description: "Full automation cycle completed successfully",
      });
    },
    onError: () => {
      setIsRunning(false);
      toast({
        title: "Automation Failed",
        description: "Please check your settings and try again",
        variant: "destructive"
      });
    }
  });

  const handleStartAutomation = async () => {
    if (!niche.trim()) {
      toast({
        title: "Niche Required",
        description: "Please enter your target niche",
        variant: "destructive"
      });
      return;
    }

    setIsRunning(true);
    runAutomationMutation.mutate({ niche });
  };

  const topNiches = [
    "fitness", "tech", "beauty", "finance", "travel", "food", "fashion", 
    "health", "lifestyle", "education", "gaming", "home improvement"
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Automated Marketing</h1>
          <p className="text-gray-600">Let AI find profitable products and create content automatically</p>
        </div>
        <Badge variant="outline" className="text-green-600 border-green-200">
          <Bot className="w-4 h-4 mr-1" />
          AI Powered
        </Badge>
      </div>

      {/* Quick Start */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-500" />
            Quick Start Automation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="niche">Target Niche</Label>
              <Select value={niche} onValueChange={setNiche}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your niche" />
                </SelectTrigger>
                <SelectContent>
                  {topNiches.map(n => (
                    <SelectItem key={n} value={n}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="posts">Posts Per Day</Label>
              <Select value={postsPerDay.toString()} onValueChange={(value) => setPostsPerDay(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 post per day</SelectItem>
                  <SelectItem value="2">2 posts per day</SelectItem>
                  <SelectItem value="3">3 posts per day</SelectItem>
                  <SelectItem value="5">5 posts per day</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Button 
            onClick={handleStartAutomation}
            disabled={isRunning || !niche}
            className="w-full"
            size="lg"
          >
            {isRunning ? (
              <>
                <Bot className="w-4 h-4 mr-2 animate-spin" />
                Running Automation...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start Full Automation
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Individual Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Target className="w-8 h-8 text-blue-500" />
              <div>
                <h3 className="font-semibold">Discover Products</h3>
                <p className="text-sm text-gray-600">Find profitable affiliate products</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3"
              disabled={!niche || discoverProductsMutation.isPending}
              onClick={() => discoverProductsMutation.mutate({ niche, budget: 0 })}
            >
              {discoverProductsMutation.isPending ? "Searching..." : "Discover"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-8 h-8 text-green-500" />
              <div>
                <h3 className="font-semibold">Create Links</h3>
                <p className="text-sm text-gray-600">Auto-generate affiliate links</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3"
              disabled={!niche || createLinksMutation.isPending}
              onClick={() => createLinksMutation.mutate({ niche, count: 5 })}
            >
              {createLinksMutation.isPending ? "Creating..." : "Create Links"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Bot className="w-8 h-8 text-purple-500" />
              <div>
                <h3 className="font-semibold">Generate Content</h3>
                <p className="text-sm text-gray-600">AI-powered social posts</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3"
              disabled={!niche || generateContentMutation.isPending}
              onClick={() => generateContentMutation.mutate({ niche, platforms, postsPerDay })}
            >
              {generateContentMutation.isPending ? "Generating..." : "Generate"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-8 h-8 text-orange-500" />
              <div>
                <h3 className="font-semibold">Analytics</h3>
                <p className="text-sm text-gray-600">View performance metrics</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3"
            >
              View Analytics
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            How Automation Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">1. Product Discovery</h3>
              <p className="text-sm text-gray-600">AI analyzes your niche to find high-converting products with good commission rates</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Bot className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">2. Content Creation</h3>
              <p className="text-sm text-gray-600">Generates engaging social media content optimized for each platform</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">3. Performance Tracking</h3>
              <p className="text-sm text-gray-600">Monitors clicks, conversions, and revenue to optimize future campaigns</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}