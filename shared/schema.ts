import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const chatbotRules = pgTable("chatbot_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  triggers: text("triggers").array().notNull(),
  response: text("response").notNull(),
  language: varchar("language", { length: 5 }).notNull().default("en"),
  isActive: boolean("is_active").notNull().default(true),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const chatbotConfigs = pgTable("chatbot_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull().unique(),
  name: text("name").notNull(),
  primaryColor: varchar("primary_color", { length: 7 }).notNull().default("#2563eb"),
  position: varchar("position", { length: 20 }).notNull().default("bottom-right"),
  language: varchar("language", { length: 5 }).notNull().default("auto"),
  showTimestamp: boolean("show_timestamp").notNull().default(true),
  enableTyping: boolean("enable_typing").notNull().default(true),
  welcomeMessage: text("welcome_message").notNull().default("Hello! How can I help you today?"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  botId: varchar("bot_id").notNull(),
  sessionId: varchar("session_id").notNull(),
  userMessage: text("user_message").notNull(),
  botResponse: text("bot_response").notNull(),
  language: varchar("language", { length: 5 }).notNull().default("en"),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertChatbotRuleSchema = createInsertSchema(chatbotRules).omit({
  id: true,
  usageCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatbotConfigSchema = createInsertSchema(chatbotConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

// Live Agent Schema
export const liveAgentSessions = pgTable("live_agent_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  userId: varchar("user_id"),
  agentId: varchar("agent_id"),
  status: varchar("status").notNull().default("waiting"), // waiting, active, completed
  language: varchar("language", { length: 5 }).notNull().default("en"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const liveAgentMessages = pgTable("live_agent_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => liveAgentSessions.id),
  sender: varchar("sender").notNull(), // user, agent
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  ruleCreated: boolean("rule_created").notNull().default(false),
});

export const insertLiveAgentSessionSchema = createInsertSchema(liveAgentSessions).omit({
  id: true,
  createdAt: true,
});

export const insertLiveAgentMessageSchema = createInsertSchema(liveAgentMessages).omit({
  id: true,
  timestamp: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type ChatbotRule = typeof chatbotRules.$inferSelect;
export type InsertChatbotRule = z.infer<typeof insertChatbotRuleSchema>;
export type ChatbotConfig = typeof chatbotConfigs.$inferSelect;
export type InsertChatbotConfig = z.infer<typeof insertChatbotConfigSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type LiveAgentSession = typeof liveAgentSessions.$inferSelect;
export type InsertLiveAgentSession = z.infer<typeof insertLiveAgentSessionSchema>;
export type LiveAgentMessage = typeof liveAgentMessages.$inferSelect;
export type InsertLiveAgentMessage = z.infer<typeof insertLiveAgentMessageSchema>;
