import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Wand2, Copy, Download, RefreshCw, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const contentFormSchema = z.object({
  platform: z.string().min(1, "Platform is required"),
  topic: z.string().optional(),
  productName: z.string().optional(),
  targetAudience: z.string().optional(),
  tone: z.enum(["professional", "casual", "enthusiastic", "informative"]).default("professional"),
  includeHashtags: z.boolean().default(true),
  includeCallToAction: z.boolean().default(true),
});

type ContentFormData = z.infer<typeof contentFormSchema>;

const platforms = [
  { value: "instagram", label: "Instagram" },
  { value: "twitter", label: "Twitter" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "facebook", label: "Facebook" },
];

const tones = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "enthusiastic", label: "Enthusiastic" },
  { value: "informative", label: "Informative" },
];

interface GeneratedContent {
  content: string;
  hashtags?: string[];
  platform: string;
  estimatedEngagement: number;
}

export default function AIContent() {
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent[]>([]);
  const { toast } = useToast();

  const form = useForm<ContentFormData>({
    resolver: zodResolver(contentFormSchema),
    defaultValues: {
      platform: "",
      tone: "professional",
      includeHashtags: true,
      includeCallToAction: true,
    },
  });

  const generateMutation = useMutation({
    mutationFn: (data: ContentFormData) => apiRequest("POST", "/api/ai/generate-content", data),
    onSuccess: (response) => {
      response.json().then((data) => {
        setGeneratedContent(data);
        toast({ title: "Content generated successfully!" });
      });
    },
    onError: () => {
      toast({ title: "Failed to generate content", variant: "destructive" });
    },
  });

  const optimizeMutation = useMutation({
    mutationFn: ({ content, platform }: { content: string; platform: string }) => 
      apiRequest("POST", "/api/ai/optimize-content", { content, platform }),
    onSuccess: (response) => {
      response.json().then((data) => {
        toast({ title: "Content optimized successfully!" });
        // You could update the specific content item here
      });
    },
    onError: () => {
      toast({ title: "Failed to optimize content", variant: "destructive" });
    },
  });

  const onSubmit = (data: ContentFormData) => {
    generateMutation.mutate(data);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  const optimizeContent = (content: string, platform: string) => {
    optimizeMutation.mutate({ content, platform });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">AI Content Generator</h1>
        <p className="text-gray-600 mt-1">Generate engaging social media content with AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Generation Form */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
              Content Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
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
                              {platform.label}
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
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Digital marketing, fitness, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Course name, product title, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="targetAudience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Audience (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Entrepreneurs, fitness enthusiasts, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tone</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tones.map((tone) => (
                            <SelectItem key={tone.value} value={tone.value}>
                              {tone.label}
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
                  name="includeHashtags"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm">Include Hashtags</FormLabel>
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

                <FormField
                  control={form.control}
                  name="includeCallToAction"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm">Include Call-to-Action</FormLabel>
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

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={generateMutation.isPending}
                >
                  {generateMutation.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 mr-2" />
                      Generate Content
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Generated Content */}
        <div className="lg:col-span-2 space-y-4">
          {generatedContent.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Wand2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No content generated yet</h3>
                <p className="text-gray-500">Fill out the form and click "Generate Content" to create AI-powered social media posts</p>
              </CardContent>
            </Card>
          ) : (
            generatedContent.map((content, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-purple-500 mr-2" />
                      {content.platform.charAt(0).toUpperCase() + content.platform.slice(1)} Post
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary">
                        {content.estimatedEngagement}% engagement
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => optimizeContent(content.content, content.platform)}
                        disabled={optimizeMutation.isPending}
                      >
                        <RefreshCw className="w-3 h-3 mr-1" />
                        Optimize
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-600 mb-2">Content</h4>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-gray-800 whitespace-pre-wrap">{content.content}</p>
                      </div>
                    </div>

                    {content.hashtags && content.hashtags.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-600 mb-2">Hashtags</h4>
                        <div className="flex flex-wrap gap-2">
                          {content.hashtags.map((hashtag, hashIndex) => (
                            <Badge key={hashIndex} variant="outline">
                              #{hashtag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(
                          content.content + 
                          (content.hashtags ? '\n\n' + content.hashtags.map(h => `#${h}`).join(' ') : '')
                        )}
                      >
                        <Copy className="w-3 h-3 mr-1" />
                        Copy
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const text = content.content + 
                            (content.hashtags ? '\n\n' + content.hashtags.map(h => `#${h}`).join(' ') : '');
                          const blob = new Blob([text], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${content.platform}-post-${index + 1}.txt`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
