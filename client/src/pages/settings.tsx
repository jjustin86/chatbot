import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import Header from "@/components/header";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Settings() {
  const { toast } = useToast();
  const [botId] = useState("default-bot");

  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/configs", botId],
    queryFn: async () => {
      const response = await fetch(`/api/configs/${botId}`);
      return response.json();
    },
  });

  const [formData, setFormData] = useState({
    name: "",
    primaryColor: "#2563eb",
    position: "bottom-right",
    language: "auto",
    showTimestamp: true,
    enableTyping: true,
    welcomeMessage: "Hello! How can I help you today?",
    isActive: true,
  });

  // Update form data when config loads
  useState(() => {
    if (config) {
      setFormData({
        name: config.name || "",
        primaryColor: config.primaryColor || "#2563eb",
        position: config.position || "bottom-right",
        language: config.language || "auto",
        showTimestamp: config.showTimestamp ?? true,
        enableTyping: config.enableTyping ?? true,
        welcomeMessage: config.welcomeMessage || "Hello! How can I help you today?",
        isActive: config.isActive ?? true,
      });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PUT", `/api/configs/${botId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/configs", botId] });
      toast({
        title: "Success",
        description: "Settings updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  if (isLoading) {
    return (
      <>
        <Header 
          title="Settings" 
          subtitle="Configure general chatbot settings"
        />
        <div className="text-center py-8">Loading settings...</div>
      </>
    );
  }

  return (
    <>
      <Header 
        title="Settings" 
        subtitle="Configure general chatbot settings"
      />

      <div className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="name">Bot Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter bot name"
                />
              </div>

              <div>
                <Label htmlFor="welcomeMessage">Welcome Message</Label>
                <Textarea
                  id="welcomeMessage"
                  value={formData.welcomeMessage}
                  onChange={(e) => handleInputChange("welcomeMessage", e.target.value)}
                  placeholder="Enter welcome message"
                  rows={3}
                />
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={formData.primaryColor}
                      onChange={(e) => handleInputChange("primaryColor", e.target.value)}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={formData.primaryColor}
                      onChange={(e) => handleInputChange("primaryColor", e.target.value)}
                      placeholder="#2563eb"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="position">Widget Position</Label>
                  <Select 
                    value={formData.position} 
                    onValueChange={(value) => handleInputChange("position", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                      <SelectItem value="bottom-left">Bottom Left</SelectItem>
                      <SelectItem value="top-right">Top Right</SelectItem>
                      <SelectItem value="top-left">Top Left</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="language">Default Language</Label>
                <Select 
                  value={formData.language} 
                  onValueChange={(value) => handleInputChange("language", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto Detect</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ms">Bahasa Melayu</SelectItem>
                    <SelectItem value="zh">中文</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="showTimestamp">Show Timestamps</Label>
                    <p className="text-sm text-muted-foreground">Display message timestamps</p>
                  </div>
                  <Switch
                    id="showTimestamp"
                    checked={formData.showTimestamp}
                    onCheckedChange={(checked) => handleInputChange("showTimestamp", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="enableTyping">Typing Indicator</Label>
                    <p className="text-sm text-muted-foreground">Show typing animation</p>
                  </div>
                  <Switch
                    id="enableTyping"
                    checked={formData.enableTyping}
                    onCheckedChange={(checked) => handleInputChange("enableTyping", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="isActive">Active Status</Label>
                    <p className="text-sm text-muted-foreground">Enable/disable the chatbot</p>
                  </div>
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => handleInputChange("isActive", checked)}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline">
                  Reset to Defaults
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateMutation.isPending}
                >
                  Save Settings
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bot Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bot ID:</span>
                <span className="font-mono">{botId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created:</span>
                <span>{config?.createdAt ? new Date(config.createdAt).toLocaleDateString() : "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated:</span>
                <span>{config?.updatedAt ? new Date(config.updatedAt).toLocaleDateString() : "N/A"}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
