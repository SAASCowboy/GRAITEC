import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { generateSmartOutcome, generateImplementationPlan, generateTargetMetrics, generateWorkflowAnalysis, type OutcomeRequest, type PlanRequest, type MetricsRequest, type ExecutionPhase } from "./ai-service";

const outcomeRequestSchema = z.object({
  categoryScores: z.array(z.object({
    category: z.string(),
    score: z.number().min(1).max(5),
    maturityLevel: z.string()
  })).min(1),
  focusAreas: z.array(z.string()),
  focusSubAreas: z.array(z.string()),
  selectedProducts: z.array(z.string()),
  selectedServices: z.array(z.string()),
  productsFromUsageData: z.array(z.string()).optional(),
  industry: z.string().optional()
});

const planRequestSchema = z.object({
  categoryScores: z.array(z.object({
    category: z.string(),
    score: z.number().min(1).max(5),
    maturityLevel: z.string()
  })).min(1),
  focusAreas: z.array(z.string()),
  focusSubAreas: z.array(z.string()),
  selectedProducts: z.array(z.string()),
  selectedServices: z.array(z.string()),
  productsFromUsageData: z.array(z.string()).optional(),
  outcomeStatement: z.string(),
  targetMetrics: z.array(z.object({
    metric: z.string(),
    target: z.string()
  })).optional(),
  priorityActions: z.array(z.object({
    category: z.string(),
    score: z.number(),
    maturityLevel: z.string(),
    action: z.string(),
    priority: z.string()
  })).optional(),
  industry: z.string().optional()
});

const metricsRequestSchema = z.object({
  categoryScores: z.array(z.object({
    category: z.string(),
    score: z.number().min(1).max(5),
    maturityLevel: z.string()
  })).min(1),
  focusAreas: z.array(z.string()),
  focusSubAreas: z.array(z.string()),
  selectedProducts: z.array(z.string()),
  productsFromUsageData: z.array(z.string()).optional(),
  outcomeStatement: z.string().optional(),
  industry: z.string().optional()
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // AI-powered SMART outcome generator
  app.post("/api/generate-outcome", async (req, res) => {
    try {
      const validationResult = outcomeRequestSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request format", 
          details: validationResult.error.issues.map(i => i.message).join(", ")
        });
      }
      
      const outcomeRequest: OutcomeRequest = validationResult.data;
      const outcome = await generateSmartOutcome(outcomeRequest);
      res.json({ outcome });
    } catch (error: any) {
      console.error("Error generating outcome:", error);
      
      if (error.message?.includes("API key")) {
        return res.status(503).json({ 
          error: "AI service not configured", 
          userMessage: "AI generation requires API key setup. Please configure OpenAI integration." 
        });
      }
      
      res.status(500).json({ error: "Failed to generate outcome statement" });
    }
  });

  // AI-powered implementation plan generator
  app.post("/api/generate-plan", async (req, res) => {
    try {
      const validationResult = planRequestSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request format", 
          details: validationResult.error.issues.map(i => i.message).join(", ")
        });
      }
      
      const planRequest: PlanRequest = validationResult.data;
      const phases = await generateImplementationPlan(planRequest);
      res.json({ phases });
    } catch (error: any) {
      console.error("Error generating plan:", error);
      
      if (error.message?.includes("API key")) {
        return res.status(503).json({ 
          error: "AI service not configured", 
          userMessage: "AI generation requires API key setup. Please configure OpenAI integration." 
        });
      }
      
      res.status(500).json({ error: "Failed to generate implementation plan" });
    }
  });

  // AI-powered target metrics generator
  app.post("/api/generate-metrics", async (req, res) => {
    try {
      const validationResult = metricsRequestSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request format", 
          details: validationResult.error.issues.map(i => i.message).join(", ")
        });
      }
      
      const metricsRequest: MetricsRequest = validationResult.data;
      const metrics = await generateTargetMetrics(metricsRequest);
      res.json({ metrics });
    } catch (error: any) {
      console.error("Error generating metrics:", error);
      
      if (error.message?.includes("API key")) {
        return res.status(503).json({ 
          error: "AI service not configured", 
          userMessage: "AI generation requires API key setup. Please configure OpenAI integration." 
        });
      }
      
      res.status(500).json({ error: "Failed to generate target metrics" });
    }
  });

  const workflowAnalysisSchema = z.object({
    workflows: z.array(z.string()).min(1).max(5),
    industry: z.string().optional()
  });

  app.post("/api/analyze-workflows", async (req, res) => {
    try {
      const validationResult = workflowAnalysisSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request format", 
          details: validationResult.error.issues.map(i => i.message).join(", ")
        });
      }
      
      const { workflows, industry } = validationResult.data;
      const analysis = await generateWorkflowAnalysis(workflows, industry);
      res.json({ analysis });
    } catch (error: any) {
      console.error("Error analyzing workflows:", error);
      
      if (error.message?.includes("API key")) {
        return res.status(503).json({ 
          error: "AI service not configured", 
          userMessage: "AI generation requires API key setup. Please configure OpenAI integration." 
        });
      }
      
      res.status(500).json({ error: "Failed to analyze workflows" });
    }
  });

  return httpServer;
}
