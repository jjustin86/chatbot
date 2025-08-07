import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MessageCircle, 
  Cog, 
  TrendingUp, 
  Clock, 
  Plus, 
  Upload, 
  Play,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import Header from "@/components/header";

export default function Dashboard() {
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/analytics"],
  });

  interface Analytics {
    totalConversations: number;
    activeRules: number;
    successRate: number;
    avgResponseTime: number;
  }

  const { data: conversations, isLoading: conversationsLoading } = useQuery({
    queryKey: ["/api/conversations"],
    queryFn: async () => {
      const response = await fetch("/api/conversations?limit=3");
      return response.json();
    },
  });

  const stats = [
    {
      title: "Total Conversations",
      value: (analytics as Analytics)?.totalConversations || 0,
      icon: MessageCircle,
      change: "+12%",
      changeType: "positive" as const,
      description: "from last month"
    },
    {
      title: "Active Rules",
      value: (analytics as Analytics)?.activeRules || 0,
      icon: Cog,
      change: "+8%",
      changeType: "positive" as const,
      description: "new rules added"
    },
    {
      title: "Success Rate",
      value: `${(analytics as Analytics)?.successRate || 0}%`,
      icon: TrendingUp,
      change: "+2.1%",
      changeType: "positive" as const,
      description: "improvement"
    },
    {
      title: "Avg Response Time",
      value: `${(analytics as Analytics)?.avgResponseTime || 0}s`,
      icon: Clock,
      change: "-0.3s",
      changeType: "positive" as const,
      description: "faster than last month"
    }
  ];

  const quickActions = [
    {
      title: "Add New Rule",
      description: "Create a new chatbot response rule",
      icon: Plus,
      action: () => window.location.href = "/rules"
    },
    {
      title: "Import Configuration",
      description: "Upload existing chatbot rules",
      icon: Upload,
      action: () => {}
    },
    {
      title: "Test Chatbot",
      description: "Preview chatbot responses",
      icon: Play,
      action: () => {}
    }
  ];

  const getLanguageColor = (language: string) => {
    switch (language) {
      case "en": return "bg-blue-100 text-blue-800";
      case "ms": return "bg-green-100 text-green-800";
      case "zh": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (resolved: boolean) => {
    return resolved 
      ? "bg-secondary text-secondary-foreground" 
      : "bg-accent text-accent-foreground";
  };

  return (
    <>
      <Header />
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground">
                    {analyticsLoading ? "..." : stat.value}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                {stat.changeType === "positive" ? (
                  <ArrowUp className="w-4 h-4 text-secondary mr-1" />
                ) : (
                  <ArrowDown className="w-4 h-4 text-destructive mr-1" />
                )}
                <span className={stat.changeType === "positive" ? "text-secondary" : "text-destructive"}>
                  {stat.change}
                </span>
                <span className="text-muted-foreground ml-1">{stat.description}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Conversations</h3>
            <div className="space-y-4">
              {conversationsLoading ? (
                <div className="text-muted-foreground">Loading conversations...</div>
              ) : conversations?.length > 0 ? (
                conversations.map((conversation: any, index: number) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-sm">U</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{conversation.userMessage}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(conversation.createdAt).toLocaleTimeString()} • {conversation.language.toUpperCase()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(conversation.resolved)}`}>
                      {conversation.resolved ? "Resolved" : "In Progress"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground">No recent conversations</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-start h-auto p-4"
                  onClick={action.action}
                >
                  <action.icon className="w-5 h-5 mr-3 text-primary" />
                  <div className="text-left">
                    <p className="font-medium">{action.title}</p>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
