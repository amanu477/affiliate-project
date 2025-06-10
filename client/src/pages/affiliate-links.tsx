import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Edit, Trash2, ExternalLink, Copy, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AffiliateLink } from "@shared/schema";

const linkFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  originalUrl: z.string().url("Must be a valid URL"),
  shortUrl: z.string().optional(),
  isActive: z.boolean().default(true),
});

type LinkFormData = z.infer<typeof linkFormSchema>;

export default function AffiliateLinks() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<AffiliateLink | null>(null);
  const { toast } = useToast();

  const { data: links = [], isLoading } = useQuery({
    queryKey: ["/api/affiliate-links"],
  });

  const form = useForm<LinkFormData>({
    resolver: zodResolver(linkFormSchema),
    defaultValues: {
      title: "",
      originalUrl: "",
      shortUrl: "",
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: LinkFormData) => apiRequest("POST", "/api/affiliate-links", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/affiliate-links"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Affiliate link created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create affiliate link", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<LinkFormData> }) => 
      apiRequest("PATCH", `/api/affiliate-links/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/affiliate-links"] });
      setEditingLink(null);
      form.reset();
      toast({ title: "Affiliate link updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update affiliate link", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/affiliate-links/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/affiliate-links"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      toast({ title: "Affiliate link deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete affiliate link", variant: "destructive" });
    },
  });

  const onSubmit = (data: LinkFormData) => {
    if (editingLink) {
      updateMutation.mutate({ id: editingLink.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (link: AffiliateLink) => {
    setEditingLink(link);
    form.setValue("title", link.title);
    form.setValue("originalUrl", link.originalUrl);
    form.setValue("shortUrl", link.shortUrl);
    form.setValue("isActive", link.isActive);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Affiliate Links</h1>
          <p className="text-gray-600 mt-1">Manage and track your affiliate marketing links</p>
        </div>
        <Dialog open={isDialogOpen || !!editingLink} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingLink(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Link
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingLink ? "Edit Affiliate Link" : "Create New Affiliate Link"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Premium Course Bundle" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="originalUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Original URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/product?ref=123" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="shortUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short URL (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="bit.ly/my-link" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Active</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Enable tracking and clicks for this link
                        </div>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      setEditingLink(null);
                      form.reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    {editingLink ? "Update" : "Create"} Link
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mt-2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : links.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="text-center py-8">
              <ExternalLink className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No affiliate links yet</h3>
              <p className="text-gray-500 mb-4">Create your first affiliate link to start tracking performance</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Link
              </Button>
            </CardContent>
          </Card>
        ) : (
          links.map((link: AffiliateLink) => {
            // Extract platform from URL
            const getPlatformFromUrl = (url: string) => {
              if (url.includes('shareasale.com')) return 'ShareASale';
              if (url.includes('clickbank.com')) return 'ClickBank';
              if (url.includes('amazon.com') || url.includes('affiliate-program.amazon')) return 'Amazon Associates';
              if (url.includes('cj.com')) return 'Commission Junction';
              if (url.includes('impact.com')) return 'Impact Radius';
              if (url.includes('rakutenadvertising.com')) return 'Rakuten Advertising';
              return 'Direct';
            };

            const platform = getPlatformFromUrl(link.url);
            const conversionRate = link.clicks > 0 ? ((link.conversions || 0) / link.clicks) * 100 : 0;

            return (
              <Card key={link.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-gray-800 mb-1">
                        {link.name}
                      </CardTitle>
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant="default" className="bg-blue-100 text-blue-800">
                          {platform}
                        </Badge>
                        <Badge variant={link.isActive ? "default" : "secondary"}>
                          {link.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {link.category && (
                          <Badge variant="outline" className="capitalize">
                            {link.category}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>{link.clicks || 0} clicks</span>
                        <span>{link.conversions || 0} conversions</span>
                        <span>{conversionRate.toFixed(1)}% CTR</span>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(link)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteMutation.mutate(link.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    {link.description && (
                      <p className="text-sm text-gray-600">{link.description}</p>
                    )}
                    
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">Tracking URL</p>
                      <div className="flex items-center space-x-2">
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded flex-1 truncate">
                          {link.url}
                        </code>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(link.url)}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(link.url, '_blank')}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Revenue</span>
                      <span className="font-semibold text-green-600">
                        ${parseFloat(link.revenue || "0").toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Conversions</span>
                      <span className="font-semibold">
                        {link.conversions || 0}
                      </span>
                    </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Conversion Rate</span>
                    <span className="font-semibold">
                      {conversionRate.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
