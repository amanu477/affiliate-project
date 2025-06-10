import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Save, Zap, Globe, Target, Settings as SettingsIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const [automationSettings, setAutomationSettings] = useState({
    autoDiscovery: true,
    contentGeneration: true,
    dailyContentPosts: 3,
    preferredPlatforms: ['instagram', 'tiktok'],
    targetNiches: ['fitness', 'tech', 'beauty'],
    maxLinksPerDay: 5,
    optimizationFrequency: 'daily'
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    performanceAlerts: true,
    weeklyReports: true,
    conversionThreshold: 5
  });

  const { toast } = useToast();

  const { data: platforms } = useQuery({
    queryKey: ["/api/affiliate-platforms"],
    retry: false
  });

  const saveSettingsMutation = useMutation({
    mutationFn: (settings: any) => apiRequest("POST", "/api/settings", settings),
    onSuccess: () => {
      toast({ title: "Settings saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
    onError: () => {
      toast({ title: "Failed to save settings", variant: "destructive" });
    }
  });

  const handleSaveAutomation = () => {
    saveSettingsMutation.mutate({ type: 'automation', ...automationSettings });
  };

  const handleSaveNotifications = () => {
    saveSettingsMutation.mutate({ type: 'notifications', ...notificationSettings });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-600 mt-1">Configure your affiliate marketing automation</p>
      </div>

      <Tabs defaultValue="automation" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="platforms">Platforms</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="automation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Automation Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Auto-Discovery</Label>
                  <div className="text-sm text-muted-foreground">
                    Automatically discover new affiliate opportunities
                  </div>
                </div>
                <Switch
                  checked={automationSettings.autoDiscovery}
                  onCheckedChange={(checked) =>
                    setAutomationSettings(prev => ({ ...prev, autoDiscovery: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Content Generation</Label>
                  <div className="text-sm text-muted-foreground">
                    Automatically generate social media content
                  </div>
                </div>
                <Switch
                  checked={automationSettings.contentGeneration}
                  onCheckedChange={(checked) =>
                    setAutomationSettings(prev => ({ ...prev, contentGeneration: checked }))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dailyPosts">Daily Content Posts</Label>
                  <Input
                    id="dailyPosts"
                    type="number"
                    value={automationSettings.dailyContentPosts}
                    onChange={(e) =>
                      setAutomationSettings(prev => ({ 
                        ...prev, 
                        dailyContentPosts: parseInt(e.target.value) || 0 
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxLinks">Max Links Per Day</Label>
                  <Input
                    id="maxLinks"
                    type="number"
                    value={automationSettings.maxLinksPerDay}
                    onChange={(e) =>
                      setAutomationSettings(prev => ({ 
                        ...prev, 
                        maxLinksPerDay: parseInt(e.target.value) || 0 
                      }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Optimization Frequency</Label>
                <Select 
                  value={automationSettings.optimizationFrequency}
                  onValueChange={(value) =>
                    setAutomationSettings(prev => ({ ...prev, optimizationFrequency: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleSaveAutomation} disabled={saveSettingsMutation.isPending}>
                <Save className="w-4 h-4 mr-2" />
                Save Automation Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="platforms" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Affiliate Platforms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(platforms?.platforms || []).map((platform: any) => (
                  <Card key={platform.name} className="p-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold">{platform.name}</h3>
                      <p className="text-sm text-gray-600">
                        Commission: {platform.commissionRange.min}% - {platform.commissionRange.max}%
                      </p>
                      <p className="text-sm text-gray-600">
                        Cookie: {platform.cookieDuration} days
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {platform.categories.slice(0, 3).map((category: string) => (
                          <span
                            key={category}
                            className="px-2 py-1 bg-gray-100 text-xs rounded capitalize"
                          >
                            {category}
                          </span>
                        ))}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => window.open(platform.signupUrl, '_blank')}
                      >
                        Sign Up
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Notification Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Email Notifications</Label>
                  <div className="text-sm text-muted-foreground">
                    Receive updates via email
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.emailNotifications}
                  onCheckedChange={(checked) =>
                    setNotificationSettings(prev => ({ ...prev, emailNotifications: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Performance Alerts</Label>
                  <div className="text-sm text-muted-foreground">
                    Get notified about significant performance changes
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.performanceAlerts}
                  onCheckedChange={(checked) =>
                    setNotificationSettings(prev => ({ ...prev, performanceAlerts: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Weekly Reports</Label>
                  <div className="text-sm text-muted-foreground">
                    Receive weekly performance summaries
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.weeklyReports}
                  onCheckedChange={(checked) =>
                    setNotificationSettings(prev => ({ ...prev, weeklyReports: checked }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="conversionThreshold">Conversion Alert Threshold (%)</Label>
                <Input
                  id="conversionThreshold"
                  type="number"
                  value={notificationSettings.conversionThreshold}
                  onChange={(e) =>
                    setNotificationSettings(prev => ({ 
                      ...prev, 
                      conversionThreshold: parseInt(e.target.value) || 0 
                    }))
                  }
                />
              </div>

              <Button onClick={handleSaveNotifications} disabled={saveSettingsMutation.isPending}>
                <Save className="w-4 h-4 mr-2" />
                Save Notification Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}