import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Plus, Upload, Search, Edit, Trash2 } from "lucide-react";
import Header from "@/components/header";
import RuleDialog from "@/components/rule-dialog";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ChatbotRule } from "@shared/schema";

export default function Rules() {
  console.log("Rules component loading");
  const [searchTerm, setSearchTerm] = useState("");
  const [languageFilter, setLanguageFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ChatbotRule | null>(null);
  const { toast } = useToast();

  const { data: rules, isLoading, error } = useQuery<ChatbotRule[]>({
    queryKey: ["/api/rules"],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (languageFilter) params.append("language", languageFilter);
      if (statusFilter) params.append("isActive", statusFilter);
      
      const response = await fetch(`/api/rules?${params}`);
      return response.json();
    },
  });

  console.log("Rules query state:", { rules, isLoading, error, rulesCount: rules?.length });

  if (isLoading) {
    console.log("Rules page is loading...");
    return (
      <>
        <Header 
          title="Rule Management" 
          subtitle="Create and manage chatbot response rules"
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading rules...</div>
        </div>
      </>
    );
  }

  if (error) {
    console.error("Rules page error:", error);
    return (
      <>
        <Header 
          title="Rule Management" 
          subtitle="Create and manage chatbot response rules"
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">Error loading rules</div>
        </div>
      </>
    );
  }

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/rules/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete rule");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rules"] });
      toast({
        title: "Success",
        description: "Rule deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete rule",
        variant: "destructive",
      });
    },
  });

  const filteredRules = rules?.filter(rule => {
    const matchesSearch = !searchTerm || 
      rule.triggers.some(trigger => trigger.toLowerCase().includes(searchTerm.toLowerCase())) ||
      rule.response.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  }) || [];

  const handleEdit = (rule: ChatbotRule) => {
    setEditingRule(rule);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this rule?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleAddRule = () => {
    setEditingRule(null);
    setDialogOpen(true);
  };

  const getLanguageBadge = (language: string) => {
    const colors = {
      en: "bg-blue-100 text-blue-800",
      ms: "bg-green-100 text-green-800", 
      zh: "bg-red-100 text-red-800",
    };
    return colors[language as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  return (
    <>
      <Header 
        title="Rule Management" 
        subtitle="Create and manage chatbot response rules"
      />

      <div className="space-y-6">
        {/* Action Bar */}
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold">Rule Management</h3>
          <div className="flex space-x-3">
            <Button onClick={handleAddRule} className="bg-secondary hover:bg-secondary/90">
              <Plus className="w-4 h-4 mr-2" />
              Add Rule
            </Button>
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Import Rules
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Search Rules</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search by keyword or trigger..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Language</label>
                <Select value={languageFilter} onValueChange={setLanguageFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Languages" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Languages</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ms">Bahasa Melayu</SelectItem>
                    <SelectItem value="zh">中文</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Status</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button className="w-full">
                  <Search className="w-4 h-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rules Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Trigger</TableHead>
                    <TableHead>Response</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Usage</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading rules...
                      </TableCell>
                    </TableRow>
                  ) : filteredRules.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        No rules found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRules.map((rule) => (
                      <TableRow key={rule.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">
                              {rule.triggers.join(", ")}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {rule.triggers.length} trigger{rule.triggers.length !== 1 ? "s" : ""}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-foreground max-w-xs truncate">
                            {rule.response}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge className={getLanguageBadge(rule.language)}>
                            {rule.language.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={rule.isActive ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}>
                            {rule.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-muted-foreground">
                            {rule.usageCount.toLocaleString()} times
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleEdit(rule)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDelete(rule.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <RuleDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        rule={editingRule}
      />
    </>
  );
}
