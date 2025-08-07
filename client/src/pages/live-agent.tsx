import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, MessageSquare, Clock, CheckCircle, Plus, Send, Bot } from "lucide-react";
import Header from "@/components/header";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { LiveAgentSession, LiveAgentMessage } from "@shared/schema";

export default function LiveAgent() {
  const [selectedSession, setSelectedSession] = useState<LiveAgentSession | null>(null);
  const [userMessage, setUserMessage] = useState("");
  const [agentResponse, setAgentResponse] = useState("");
  const [newSessionData, setNewSessionData] = useState({
    sessionId: "",
    language: "en",
    userId: "",
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  // Fetch live agent sessions
  const { data: sessions, isLoading: sessionsLoading } = useQuery<LiveAgentSession[]>({
    queryKey: ["/api/live-agent/sessions"],
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });

  // Fetch messages for selected session
  const { data: messages, isLoading: messagesLoading } = useQuery<LiveAgentMessage[]>({
    queryKey: ["/api/live-agent/sessions", selectedSession?.id, "messages"],
    enabled: !!selectedSession?.id,
    refetchInterval: 2000, // Auto-refresh every 2 seconds for real-time feel
  });

  // Create new session mutation
  const createSessionMutation = useMutation({
    mutationFn: (data: typeof newSessionData) =>
      apiRequest("/api/live-agent/sessions", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/live-agent/sessions"] });
      setDialogOpen(false);
      setNewSessionData({ sessionId: "", language: "en", userId: "" });
      toast({
        title: "Session Created",
        description: "New live agent session created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create session",
        variant: "destructive",
      });
    },
  });

  // Add message mutation
  const addMessageMutation = useMutation({
    mutationFn: ({ sessionId, message, sender }: { sessionId: string; message: string; sender: string }) =>
      apiRequest(`/api/live-agent/sessions/${sessionId}/messages`, "POST", { message, sender }),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/live-agent/sessions", selectedSession?.id, "messages"] 
      });
      if (userMessage) setUserMessage("");
      if (agentResponse) setAgentResponse("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add message",
        variant: "destructive",
      });
    },
  });

  // Create rule from agent response
  const createRuleMutation = useMutation({
    mutationFn: ({ messageId, userMsg, agentResp, language }: { 
      messageId: string; 
      userMsg: string; 
      agentResp: string; 
      language: string;
    }) =>
      apiRequest(`/api/live-agent/messages/${messageId}/create-rule`, "POST", {
        userMessage: userMsg,
        agentResponse: agentResp,
        language,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rules"] });
      queryClient.invalidateQueries({ 
        queryKey: ["/api/live-agent/sessions", selectedSession?.id, "messages"] 
      });
      toast({
        title: "Rule Created!",
        description: "Agent response has been converted to a chatbot rule.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create rule from agent response",
        variant: "destructive",
      });
    },
  });

  // Update session status
  const updateSessionMutation = useMutation({
    mutationFn: ({ sessionId, status }: { sessionId: string; status: string }) =>
      apiRequest(`/api/live-agent/sessions/${sessionId}`, "PATCH", { 
        status, 
        completedAt: status === "completed" ? new Date() : null 
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/live-agent/sessions"] });
      toast({
        title: "Session Updated",
        description: "Session status updated successfully.",
      });
    },
  });

  const handleSendUserMessage = () => {
    if (!selectedSession || !userMessage.trim()) return;
    
    addMessageMutation.mutate({
      sessionId: selectedSession.id,
      message: userMessage.trim(),
      sender: "user",
    });
  };

  const handleSendAgentResponse = () => {
    if (!selectedSession || !agentResponse.trim()) return;
    
    addMessageMutation.mutate({
      sessionId: selectedSession.id,
      message: agentResponse.trim(),
      sender: "agent",
    });
  };

  const handleCreateRule = (userMsg: string, agentResp: string, messageId: string) => {
    if (!selectedSession) return;
    
    createRuleMutation.mutate({
      messageId,
      userMsg,
      agentResp,
      language: selectedSession.language,
    });
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      waiting: "bg-yellow-100 text-yellow-800",
      active: "bg-green-100 text-green-800",
      completed: "bg-blue-100 text-blue-800",
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  if (sessionsLoading) {
    return (
      <>
        <Header 
          title="Live Agent" 
          subtitle="Handle user questions and automatically create chatbot rules"
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading sessions...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header 
        title="Live Agent" 
        subtitle="Handle user questions and automatically create chatbot rules"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sessions List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Active Sessions
              </CardTitle>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    New Session
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Live Agent Session</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="Session ID"
                      value={newSessionData.sessionId}
                      onChange={(e) => setNewSessionData(prev => ({ ...prev, sessionId: e.target.value }))}
                    />
                    <Input
                      placeholder="User ID (optional)"
                      value={newSessionData.userId}
                      onChange={(e) => setNewSessionData(prev => ({ ...prev, userId: e.target.value }))}
                    />
                    <Select 
                      value={newSessionData.language} 
                      onValueChange={(value) => setNewSessionData(prev => ({ ...prev, language: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="ms">Bahasa Melayu</SelectItem>
                        <SelectItem value="zh">中文</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={() => createSessionMutation.mutate(newSessionData)}
                      disabled={!newSessionData.sessionId.trim() || createSessionMutation.isPending}
                      className="w-full"
                    >
                      Create Session
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {sessions?.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground">
                    No active sessions
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Session</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sessions?.map((session) => (
                        <TableRow 
                          key={session.id}
                          className={selectedSession?.id === session.id ? "bg-muted" : ""}
                        >
                          <TableCell>
                            <div className="font-medium">{session.sessionId}</div>
                            <div className="text-sm text-muted-foreground">{session.language}</div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(session.status)}>
                              {session.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedSession(session)}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-2">
          {selectedSession ? (
            <div className="space-y-6">
              {/* Session Info */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="w-5 h-5" />
                        Session: {selectedSession.sessionId}
                      </CardTitle>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>Language: {selectedSession.language}</span>
                        <span>Created: {new Date(selectedSession.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getStatusBadge(selectedSession.status)}>
                        {selectedSession.status}
                      </Badge>
                      {selectedSession.status === "waiting" && (
                        <Button
                          size="sm"
                          onClick={() => updateSessionMutation.mutate({ 
                            sessionId: selectedSession.id, 
                            status: "active" 
                          })}
                        >
                          Start Session
                        </Button>
                      )}
                      {selectedSession.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateSessionMutation.mutate({ 
                            sessionId: selectedSession.id, 
                            status: "completed" 
                          })}
                        >
                          Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Messages */}
              <Card>
                <CardHeader>
                  <CardTitle>Conversation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {messagesLoading ? (
                      <div className="text-center py-4">Loading messages...</div>
                    ) : messages?.length === 0 ? (
                      <div className="text-center py-4 text-muted-foreground">
                        No messages yet
                      </div>
                    ) : (
                      messages?.map((message, index) => (
                        <div
                          key={message.id}
                          className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-md p-3 rounded-lg ${
                              message.sender === "user"
                                ? "bg-blue-500 text-white"
                                : "bg-muted"
                            }`}
                          >
                            <div className="font-medium text-sm mb-1">
                              {message.sender === "user" ? "User" : "Agent"}
                            </div>
                            <div>{message.message}</div>
                            <div className="text-xs mt-2 opacity-70">
                              {new Date(message.timestamp).toLocaleTimeString()}
                            </div>
                            {message.sender === "agent" && !message.ruleCreated && (
                              <Button
                                size="sm"
                                variant="secondary"
                                className="mt-2"
                                onClick={() => {
                                  const userMsg = messages[index - 1]?.message || "";
                                  handleCreateRule(userMsg, message.message, message.id);
                                }}
                                disabled={createRuleMutation.isPending}
                              >
                                <Bot className="w-3 h-3 mr-1" />
                                Create Rule
                              </Button>
                            )}
                            {message.ruleCreated && (
                              <Badge variant="secondary" className="mt-2">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Rule Created
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Message Input */}
              {selectedSession.status === "active" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* User Message */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">User Message</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Textarea
                        placeholder="Enter user's question..."
                        value={userMessage}
                        onChange={(e) => setUserMessage(e.target.value)}
                        rows={3}
                      />
                      <Button
                        onClick={handleSendUserMessage}
                        disabled={!userMessage.trim() || addMessageMutation.isPending}
                        className="w-full"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Send as User
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Agent Response */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Agent Response</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Textarea
                        placeholder="Enter your response as an agent..."
                        value={agentResponse}
                        onChange={(e) => setAgentResponse(e.target.value)}
                        rows={3}
                      />
                      <Button
                        onClick={handleSendAgentResponse}
                        disabled={!agentResponse.trim() || addMessageMutation.isPending}
                        className="w-full"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Send as Agent
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-96">
                <div className="text-center">
                  <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">Select a Session</h3>
                  <p className="text-muted-foreground">
                    Choose a live agent session from the list to start handling user questions
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}