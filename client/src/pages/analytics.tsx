import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import Header from "@/components/header";

interface Analytics {
  totalConversations: number;
  activeRules: number;
  successRate: number;
  avgResponseTime: number;
}

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["/api/analytics"],
  });

  const { data: conversations } = useQuery({
    queryKey: ["/api/conversations"],
    queryFn: async () => {
      const response = await fetch("/api/conversations?limit=100");
      return response.json();
    },
  });

  // Mock data for charts
  const weeklyData = [
    { name: "Mon", conversations: 45, resolved: 42 },
    { name: "Tue", conversations: 52, resolved: 48 },
    { name: "Wed", conversations: 38, resolved: 35 },
    { name: "Thu", conversations: 61, resolved: 58 },
    { name: "Fri", conversations: 55, resolved: 51 },
    { name: "Sat", conversations: 32, resolved: 30 },
    { name: "Sun", conversations: 28, resolved: 26 },
  ];

  const languageData = [
    { name: "English", value: 65, color: "#2563eb" },
    { name: "Malay", value: 25, color: "#10b981" },
    { name: "Chinese", value: 10, color: "#f59e0b" },
  ];

  const responseTimeData = [
    { time: "00:00", avgTime: 1.2 },
    { time: "04:00", avgTime: 0.9 },
    { time: "08:00", avgTime: 1.8 },
    { time: "12:00", avgTime: 2.1 },
    { time: "16:00", avgTime: 1.6 },
    { time: "20:00", avgTime: 1.3 },
  ];

  return (
    <>
      <Header 
        title="Analytics" 
        subtitle="Monitor chatbot performance and user interactions"
      />

      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Conversations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : (analytics as Analytics)?.totalConversations || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Success Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : `${(analytics as Analytics)?.successRate || 0}%`}
              </div>
              <p className="text-xs text-muted-foreground">
                +2.1% improvement
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg Response Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : `${(analytics as Analytics)?.avgResponseTime || 0}s`}
              </div>
              <p className="text-xs text-muted-foreground">
                -0.3s faster
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Rules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? "..." : (analytics as Analytics)?.activeRules || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                +8% new rules
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Conversations */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Conversations</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="conversations" fill="#2563eb" />
                  <Bar dataKey="resolved" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Language Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Language Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={languageData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                  >
                    {languageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Response Time Trend */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Response Time Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={responseTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}s`, "Avg Response Time"]} />
                  <Line 
                    type="monotone" 
                    dataKey="avgTime" 
                    stroke="#2563eb" 
                    strokeWidth={2}
                    dot={{ fill: "#2563eb" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {conversations?.slice(0, 5).map((conv: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium">{conv.userMessage}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(conv.createdAt).toLocaleString()} • {conv.language.toUpperCase()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    conv.resolved 
                      ? "bg-secondary text-secondary-foreground" 
                      : "bg-accent text-accent-foreground"
                  }`}>
                    {conv.resolved ? "Resolved" : "Pending"}
                  </span>
                </div>
              )) || (
                <div className="text-center text-muted-foreground py-8">
                  No recent activity
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
