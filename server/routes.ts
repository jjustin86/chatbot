import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertChatbotRuleSchema, 
  insertChatbotConfigSchema, 
  insertConversationSchema,
  insertLiveAgentSessionSchema,
  insertLiveAgentMessageSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Chatbot Rules API
  app.get("/api/rules", async (req, res) => {
    try {
      const { language, isActive } = req.query;
      const rules = await storage.getChatbotRules(
        language as string,
        isActive ? isActive === 'true' : undefined
      );
      res.json(rules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rules" });
    }
  });

  app.get("/api/rules/:id", async (req, res) => {
    try {
      const rule = await storage.getChatbotRule(req.params.id);
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }
      res.json(rule);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rule" });
    }
  });

  app.post("/api/rules", async (req, res) => {
    try {
      const validatedData = insertChatbotRuleSchema.parse(req.body);
      const rule = await storage.createChatbotRule(validatedData);
      res.status(201).json(rule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create rule" });
    }
  });

  app.put("/api/rules/:id", async (req, res) => {
    try {
      const partialData = insertChatbotRuleSchema.partial().parse(req.body);
      const rule = await storage.updateChatbotRule(req.params.id, partialData);
      if (!rule) {
        return res.status(404).json({ error: "Rule not found" });
      }
      res.json(rule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update rule" });
    }
  });

  app.delete("/api/rules/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteChatbotRule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Rule not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete rule" });
    }
  });

  // Chatbot Configuration API
  app.get("/api/configs", async (req, res) => {
    try {
      const configs = await storage.getChatbotConfigs();
      res.json(configs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch configs" });
    }
  });

  app.get("/api/configs/:botId", async (req, res) => {
    try {
      const config = await storage.getChatbotConfig(req.params.botId);
      if (!config) {
        return res.status(404).json({ error: "Config not found" });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch config" });
    }
  });

  app.post("/api/configs", async (req, res) => {
    try {
      const validatedData = insertChatbotConfigSchema.parse(req.body);
      const config = await storage.createChatbotConfig(validatedData);
      res.status(201).json(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create config" });
    }
  });

  app.put("/api/configs/:botId", async (req, res) => {
    try {
      const partialData = insertChatbotConfigSchema.partial().parse(req.body);
      const config = await storage.updateChatbotConfig(req.params.botId, partialData);
      if (!config) {
        return res.status(404).json({ error: "Config not found" });
      }
      res.json(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update config" });
    }
  });

  // Chat API
  app.post("/api/chat", async (req, res) => {
    try {
      const { botId, message, language = "en", sessionId } = req.body;

      if (!botId || !message) {
        return res.status(400).json({ error: "botId and message are required" });
      }

      // Find matching rule
      const rule = await storage.findMatchingRule(message, language);
      
      let response = "I'm sorry, I don't understand that. Can you please rephrase your question?";
      let ruleId = null;

      if (rule) {
        response = rule.response;
        ruleId = rule.id;
        await storage.incrementRuleUsage(rule.id);
      }

      // Save conversation
      await storage.createConversation({
        botId,
        sessionId: sessionId || "anonymous",
        userMessage: message,
        botResponse: response,
        language,
        resolved: !!rule,
      });

      res.json({
        response,
        ruleId,
        language,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // Analytics API
  app.get("/api/analytics", async (req, res) => {
    try {
      const { botId } = req.query;
      const analytics = await storage.getAnalytics(botId as string);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Conversations API
  app.get("/api/conversations", async (req, res) => {
    try {
      const { botId, limit } = req.query;
      const conversations = await storage.getConversations(
        botId as string,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Export/Import API
  app.get("/api/export", async (req, res) => {
    try {
      const rules = await storage.getChatbotRules();
      const configs = await storage.getChatbotConfigs();
      
      const exportData = {
        version: "1.0",
        timestamp: new Date().toISOString(),
        rules,
        configs,
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="chatbot-config.json"');
      res.json(exportData);
    } catch (error) {
      res.status(500).json({ error: "Failed to export configuration" });
    }
  });

  app.post("/api/import", async (req, res) => {
    try {
      const { rules, configs } = req.body;

      if (!Array.isArray(rules) && !Array.isArray(configs)) {
        return res.status(400).json({ error: "Invalid import data format" });
      }

      let importedRules = 0;
      let importedConfigs = 0;

      if (Array.isArray(rules)) {
        for (const rule of rules) {
          try {
            const validatedRule = insertChatbotRuleSchema.parse(rule);
            await storage.createChatbotRule(validatedRule);
            importedRules++;
          } catch (error) {
            console.error("Failed to import rule:", error);
          }
        }
      }

      if (Array.isArray(configs)) {
        for (const config of configs) {
          try {
            const validatedConfig = insertChatbotConfigSchema.parse(config);
            await storage.createChatbotConfig(validatedConfig);
            importedConfigs++;
          } catch (error) {
            console.error("Failed to import config:", error);
          }
        }
      }

      res.json({
        message: "Import completed",
        importedRules,
        importedConfigs,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to import configuration" });
    }
  });

  // Live Agent API
  app.get("/api/live-agent/sessions", async (req, res) => {
    try {
      const { status } = req.query;
      const sessions = await storage.getLiveAgentSessions(status as string);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch live agent sessions" });
    }
  });

  app.post("/api/live-agent/sessions", async (req, res) => {
    try {
      const validatedSession = insertLiveAgentSessionSchema.parse(req.body);
      const session = await storage.createLiveAgentSession(validatedSession);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid session data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create live agent session" });
    }
  });

  app.get("/api/live-agent/sessions/:sessionId", async (req, res) => {
    try {
      const session = await storage.getLiveAgentSession(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  app.patch("/api/live-agent/sessions/:sessionId", async (req, res) => {
    try {
      const session = await storage.updateLiveAgentSession(req.params.sessionId, req.body);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  app.get("/api/live-agent/sessions/:sessionId/messages", async (req, res) => {
    try {
      const messages = await storage.getLiveAgentMessages(req.params.sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/live-agent/sessions/:sessionId/messages", async (req, res) => {
    try {
      const messageData = {
        ...req.body,
        sessionId: req.params.sessionId,
      };
      const validatedMessage = insertLiveAgentMessageSchema.parse(messageData);
      const message = await storage.addLiveAgentMessage(validatedMessage);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid message data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to add message" });
    }
  });

  // Auto-create rule from agent response
  app.post("/api/live-agent/messages/:messageId/create-rule", async (req, res) => {
    try {
      const { userMessage, agentResponse, language = "en" } = req.body;
      
      if (!userMessage || !agentResponse) {
        return res.status(400).json({ error: "User message and agent response are required" });
      }

      // Create a new rule from the agent's response
      const newRule = await storage.createChatbotRule({
        triggers: [userMessage.toLowerCase()],
        response: agentResponse,
        language,
        isActive: true,
      });

      // Mark the message as having a rule created
      await storage.markMessageRuleCreated(req.params.messageId);

      res.status(201).json({
        message: "Rule created successfully",
        rule: newRule,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create rule from agent response" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
