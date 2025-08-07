import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import Rules from "@/pages/rules";
import Integration from "@/pages/integration";
import Analytics from "@/pages/analytics";
import Settings from "@/pages/settings";
import LiveAgent from "@/pages/live-agent";
import NotFound from "@/pages/not-found";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";
import ChatWidgetPreview from "@/components/chat-widget-preview";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/rules" component={Rules} />
      <Route path="/integration" component={Integration} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/settings" component={Settings} />
      <Route path="/live-agent" component={LiveAgent} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex h-screen overflow-hidden bg-background">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-auto p-6">
              <Router />
            </main>
          </div>
        </div>
        <ChatWidgetPreview />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
