import { Bell, Plus, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

const pageInfo = {
  "/": { title: "Dashboard", subtitle: "Track your progress to $1000/day" },
  "/affiliate-links": { title: "Affiliate Links", subtitle: "Manage and track your affiliate marketing links" },
  "/social-scheduler": { title: "Social Media Scheduler", subtitle: "Schedule and manage your social media posts" },
  "/ai-content": { title: "AI Content Generator", subtitle: "Generate engaging social media content with AI" },
  "/leads": { title: "Leads", subtitle: "Manage and track your potential customers" },
  "/analytics": { title: "Analytics", subtitle: "Detailed insights into your affiliate performance" },
  "/settings": { title: "Settings", subtitle: "Configure your account and preferences" },
};

export default function Header() {
  const [location] = useLocation();
  const currentPage = pageInfo[location as keyof typeof pageInfo] || pageInfo["/"];

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{currentPage.title}</h1>
          <p className="text-gray-600 mt-1">{currentPage.subtitle}</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Mobile menu button */}
          <Button className="md:hidden" variant="ghost" size="sm">
            <Menu className="text-gray-600" />
          </Button>
          
          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </Button>
          
          {/* Add New Button */}
          <Button className="bg-primary text-white hover:bg-blue-600">
            <Plus className="w-4 h-4 mr-2" />
            Add Campaign
          </Button>
        </div>
      </div>
    </header>
  );
}
