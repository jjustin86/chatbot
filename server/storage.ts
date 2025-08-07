import { 
  type User, 
  type InsertUser, 
  type ChatbotRule, 
  type InsertChatbotRule,
  type ChatbotConfig,
  type InsertChatbotConfig,
  type Conversation,
  type InsertConversation
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Chatbot rule methods
  getChatbotRules(language?: string, isActive?: boolean): Promise<ChatbotRule[]>;
  getChatbotRule(id: string): Promise<ChatbotRule | undefined>;
  createChatbotRule(rule: InsertChatbotRule): Promise<ChatbotRule>;
  updateChatbotRule(id: string, rule: Partial<ChatbotRule>): Promise<ChatbotRule | undefined>;
  deleteChatbotRule(id: string): Promise<boolean>;
  findMatchingRule(message: string, language: string): Promise<ChatbotRule | undefined>;
  incrementRuleUsage(id: string): Promise<void>;

  // Chatbot config methods
  getChatbotConfigs(): Promise<ChatbotConfig[]>;
  getChatbotConfig(botId: string): Promise<ChatbotConfig | undefined>;
  createChatbotConfig(config: InsertChatbotConfig): Promise<ChatbotConfig>;
  updateChatbotConfig(botId: string, config: Partial<ChatbotConfig>): Promise<ChatbotConfig | undefined>;
  deleteChatbotConfig(botId: string): Promise<boolean>;

  // Conversation methods
  getConversations(botId?: string, limit?: number): Promise<Conversation[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  markConversationResolved(id: string): Promise<boolean>;

  // Analytics methods
  getAnalytics(botId?: string): Promise<{
    totalConversations: number;
    activeRules: number;
    successRate: number;
    avgResponseTime: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chatbotRules: Map<string, ChatbotRule>;
  private chatbotConfigs: Map<string, ChatbotConfig>;
  private conversations: Map<string, Conversation>;

  constructor() {
    this.users = new Map();
    this.chatbotRules = new Map();
    this.chatbotConfigs = new Map();
    this.conversations = new Map();
    
    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create default bot config
    const defaultConfig: ChatbotConfig = {
      id: randomUUID(),
      botId: "default-bot",
      name: "Default Chatbot",
      primaryColor: "#2563eb",
      position: "bottom-right",
      language: "auto",
      showTimestamp: true,
      enableTyping: true,
      welcomeMessage: "Hello! How can I help you today?",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.chatbotConfigs.set(defaultConfig.botId, defaultConfig);

    // Create sample rules
    const sampleRules: ChatbotRule[] = [
      {
        id: randomUUID(),
        triggers: ["hello", "hi", "greetings", "hey"],
        response: "Hello! How can I help you today?",
        language: "en",
        isActive: true,
        usageCount: 1234,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        triggers: ["harga", "price", "berapa"],
        response: "Sila rujuk halaman harga kami untuk maklumat terkini.",
        language: "ms",
        isActive: true,
        usageCount: 567,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        triggers: ["联系", "客服", "帮助"],
        response: "您可以通过邮件support@company.com联系我们的客服团队。",
        language: "zh",
        isActive: true,
        usageCount: 89,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    sampleRules.forEach(rule => {
      this.chatbotRules.set(rule.id, rule);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getChatbotRules(language?: string, isActive?: boolean): Promise<ChatbotRule[]> {
    let rules = Array.from(this.chatbotRules.values());
    
    if (language) {
      rules = rules.filter(rule => rule.language === language);
    }
    
    if (isActive !== undefined) {
      rules = rules.filter(rule => rule.isActive === isActive);
    }
    
    return rules.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getChatbotRule(id: string): Promise<ChatbotRule | undefined> {
    return this.chatbotRules.get(id);
  }

  async createChatbotRule(rule: InsertChatbotRule): Promise<ChatbotRule> {
    const id = randomUUID();
    const newRule: ChatbotRule = {
      ...rule,
      id,
      language: rule.language || "en",
      isActive: rule.isActive ?? true,
      usageCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.chatbotRules.set(id, newRule);
    return newRule;
  }

  async updateChatbotRule(id: string, rule: Partial<ChatbotRule>): Promise<ChatbotRule | undefined> {
    const existingRule = this.chatbotRules.get(id);
    if (!existingRule) return undefined;

    const updatedRule: ChatbotRule = {
      ...existingRule,
      ...rule,
      updatedAt: new Date(),
    };
    this.chatbotRules.set(id, updatedRule);
    return updatedRule;
  }

  async deleteChatbotRule(id: string): Promise<boolean> {
    return this.chatbotRules.delete(id);
  }

  async findMatchingRule(message: string, language: string): Promise<ChatbotRule | undefined> {
    const rules = await this.getChatbotRules(language, true);
    const messageLower = message.toLowerCase();
    
    return rules.find(rule => 
      rule.triggers.some(trigger => 
        messageLower.includes(trigger.toLowerCase())
      )
    );
  }

  async incrementRuleUsage(id: string): Promise<void> {
    const rule = this.chatbotRules.get(id);
    if (rule) {
      rule.usageCount += 1;
      rule.updatedAt = new Date();
      this.chatbotRules.set(id, rule);
    }
  }

  async getChatbotConfigs(): Promise<ChatbotConfig[]> {
    return Array.from(this.chatbotConfigs.values());
  }

  async getChatbotConfig(botId: string): Promise<ChatbotConfig | undefined> {
    return this.chatbotConfigs.get(botId);
  }

  async createChatbotConfig(config: InsertChatbotConfig): Promise<ChatbotConfig> {
    const id = randomUUID();
    const newConfig: ChatbotConfig = {
      ...config,
      id,
      language: config.language || "auto",
      position: config.position || "bottom-right",
      isActive: config.isActive ?? true,
      primaryColor: config.primaryColor || "#2563eb",
      showTimestamp: config.showTimestamp ?? true,
      enableTyping: config.enableTyping ?? true,
      welcomeMessage: config.welcomeMessage || "Hello! How can I help you today?",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.chatbotConfigs.set(config.botId, newConfig);
    return newConfig;
  }

  async updateChatbotConfig(botId: string, config: Partial<ChatbotConfig>): Promise<ChatbotConfig | undefined> {
    const existingConfig = this.chatbotConfigs.get(botId);
    if (!existingConfig) return undefined;

    const updatedConfig: ChatbotConfig = {
      ...existingConfig,
      ...config,
      updatedAt: new Date(),
    };
    this.chatbotConfigs.set(botId, updatedConfig);
    return updatedConfig;
  }

  async deleteChatbotConfig(botId: string): Promise<boolean> {
    return this.chatbotConfigs.delete(botId);
  }

  async getConversations(botId?: string, limit = 100): Promise<Conversation[]> {
    let conversations = Array.from(this.conversations.values());
    
    if (botId) {
      conversations = conversations.filter(conv => conv.botId === botId);
    }
    
    return conversations
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const newConversation: Conversation = {
      ...conversation,
      id,
      language: conversation.language || "en",
      resolved: conversation.resolved ?? false,
      createdAt: new Date(),
    };
    this.conversations.set(id, newConversation);
    return newConversation;
  }

  async markConversationResolved(id: string): Promise<boolean> {
    const conversation = this.conversations.get(id);
    if (!conversation) return false;

    conversation.resolved = true;
    this.conversations.set(id, conversation);
    return true;
  }

  async getAnalytics(botId?: string): Promise<{
    totalConversations: number;
    activeRules: number;
    successRate: number;
    avgResponseTime: number;
  }> {
    const conversations = await this.getConversations(botId);
    const rules = await this.getChatbotRules(undefined, true);
    
    const resolvedConversations = conversations.filter(conv => conv.resolved);
    const successRate = conversations.length > 0 ? (resolvedConversations.length / conversations.length) * 100 : 0;
    
    return {
      totalConversations: conversations.length,
      activeRules: rules.length,
      successRate: Math.round(successRate * 10) / 10,
      avgResponseTime: 1.2, // Simulated average response time
    };
  }
}

export const storage = new MemStorage();
