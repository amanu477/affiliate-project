import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Calendar, Clock, Send, Edit, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SocialPost } from "@shared/schema";

const postFormSchema = z.object({
  platform: z.string().min(1, "Platform is required"),
  content: z.string().min(1, "Content is required"),
  scheduledAt: z.string().optional(),
  affiliateLinkId: z.number().optional(),
});

type PostFormData = z.infer<typeof postFormSchema>;

const platforms = [
  { value: "instagram", label: "Instagram", color: "bg-pink-500" },
  { value: "twitter", label: "Twitter", color: "bg-blue-500" },
  { value: "linkedin", label: "LinkedIn", color: "bg-blue-700" },
  { value: "facebook", label: "Facebook", color: "bg-blue-600" },
];

const statusColors = {
  draft: "bg-gray-500",
  scheduled: "bg-yellow-500",
  published: "bg-green-500",
  failed: "bg-red-500",
};

export default function SocialScheduler() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<SocialPost | null>(null);
  const { toast } = useToast();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["/api/social-posts"],
  });

  const { data: affiliateLinks = [] } = useQuery({
    queryKey: ["/api/affiliate-links"],
  });

  const form = useForm<PostFormData>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      platform: "",
      content: "",
      scheduledAt: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: PostFormData) => {
      const payload = {
        ...data,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt).toISOString() : null,
        status: data.scheduledAt ? "scheduled" : "draft",
      };
      return apiRequest("POST", "/api/social-posts", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Social post created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create social post", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<PostFormData> }) => 
      apiRequest("PATCH", `/api/social-posts/${id}`, {
        ...data,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt).toISOString() : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      setEditingPost(null);
      form.reset();
      toast({ title: "Social post updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update social post", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/social-posts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      toast({ title: "Social post deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete social post", variant: "destructive" });
    },
  });

  const onSubmit = (data: PostFormData) => {
    if (editingPost) {
      updateMutation.mutate({ id: editingPost.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (post: SocialPost) => {
    setEditingPost(post);
    form.setValue("platform", post.platform);
    form.setValue("content", post.content);
    form.setValue("affiliateLinkId", post.affiliateLinkId || undefined);
    if (post.scheduledAt) {
      const date = new Date(post.scheduledAt);
      form.setValue("scheduledAt", date.toISOString().slice(0, 16));
    }
  };

  const getPlatformIcon = (platform: string) => {
    const platformData = platforms.find(p => p.value === platform);
    return platformData?.color || "bg-gray-500";
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "Not scheduled";
    const d = new Date(date);
    return d.toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Social Media Scheduler</h1>
          <p className="text-gray-600 mt-1">Schedule and manage your social media posts</p>
        </div>
        <Dialog open={isDialogOpen || !!editingPost} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingPost(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Schedule Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPost ? "Edit Social Post" : "Schedule New Post"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="platform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Platform</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select platform" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {platforms.map((platform) => (
                            <SelectItem key={platform.value} value={platform.value}>
                              <div className="flex items-center">
                                <div className={`w-3 h-3 rounded-full ${platform.color} mr-2`} />
                                {platform.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Write your social media post content here..."
                          className="min-h-[120px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="affiliateLinkId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Affiliate Link (optional)</FormLabel>
                      <Select onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)} defaultValue={field.value?.toString()}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select affiliate link" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="">None</SelectItem>
                          {affiliateLinks.map((link) => (
                            <SelectItem key={link.id} value={link.id.toString()}>
                              {link.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="scheduledAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Schedule Date & Time (optional)</FormLabel>
                      <FormControl>
                        <Input 
                          type="datetime-local"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      setEditingPost(null);
                      form.reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    {editingPost ? "Update" : "Schedule"} Post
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
        ) : posts.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="text-center py-8">
              <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled posts yet</h3>
              <p className="text-gray-500 mb-4">Create your first social media post to start scheduling</p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Schedule Your First Post
              </Button>
            </CardContent>
          </Card>
        ) : (
          posts.map((post: SocialPost) => (
            <Card key={post.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className={`w-3 h-3 rounded-full ${getPlatformIcon(post.platform)}`} />
                      <span className="font-medium text-gray-800 capitalize">
                        {post.platform}
                      </span>
                      <Badge 
                        variant="secondary" 
                        className={`${statusColors[post.status as keyof typeof statusColors]} text-white`}
                      >
                        {post.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(post)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(post.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {post.content}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(post.scheduledAt)}</span>
                  </div>

                  {post.engagement > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Engagement</span>
                      <span className="font-semibold text-blue-600">
                        {post.engagement}
                      </span>
                    </div>
                  )}

                  {post.publishedAt && (
                    <div className="flex items-center space-x-2 text-sm text-green-600">
                      <Send className="w-4 h-4" />
                      <span>Published {formatDate(post.publishedAt)}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
