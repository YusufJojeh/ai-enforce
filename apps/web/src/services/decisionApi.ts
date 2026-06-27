import { USE_MOCK_API } from "@/config/env";
import {
  decisionTrend,
  decisions,
  evaluate as evaluateMockDecision,
  overview,
} from "@/lib/mockData";
import type { Decision, EvaluateDecisionRequest, EvaluateDecisionResponse } from "@/types/domain";
import { apiRequest } from "./apiClient";
import { getActivePolicy } from "./policyApi";

interface ApiDecision {
  id: string;
  subjectId: string;
  riskScore: number;
  signals?: Record<string, unknown> | null;
  policyVersion: number;
  result: Decision["decision"];
  state: Decision["state"];
  matchedRules: unknown;
  explanation: unknown;
  createdAt: string;
  transitions?: Array<{
    fromState: string | null;
    toState: string;
    createdAt: string;
    actor: string;
  }>;
  auditLogs?: Array<{ action: string; actor: string; createdAt: string }>;
}

export interface OverviewData {
  totalToday: number;
  allow: number;
  review: number;
  block: number;
  avgRiskScore: number;
  activePolicyVersion: string;
  pendingAppeals: number;
  apiLatencyMs: number;
  dbStatus: "healthy" | "unknown";
  engineStatus: "healthy" | "unknown";
}

export interface DecisionTrendPoint {
  hour: string;
  allow: number;
  review: number;
  block: number;
}

export async function getDecisions(): Promise<Decision[]> {
  if (USE_MOCK_API) return [...decisions];
  const response = await apiRequest<ApiDecision[]>("/decisions");
  return response.map(normalizeDecision);
}

export async function getDecision(id: string): Promise<Decision> {
  if (USE_MOCK_API) {
    const decision = decisions.find((item) => item.id === id);
    if (!decision) throw new Error(`Decision ${id} was not found.`);
    return decision;
  }

  const response = await apiRequest<ApiDecision>(`/decisions/${encodeURIComponent(id)}`);
  return normalizeDecision(response);
}

export async function evaluateDecision(
  request: EvaluateDecisionRequest,
): Promise<EvaluateDecisionResponse> {
  if (USE_MOCK_API) {
    const result = evaluateMockDecision(request);
    return {
      decision: result.decision,
      matchedRules: result.matched,
      explanation: result.explanation,
    };
  }

  return apiRequest<EvaluateDecisionResponse>("/decisions/evaluate", {
    method: "POST",
    body: JSON.stringify({
      subjectId: request.subjectId,
      riskScore: request.riskScore,
      signals: {
        paymentDispute: request.paymentDispute,
        fraudKeyword: request.fraudKeyword,
        suspiciousActivity: request.suspiciousActivity,
      },
    }),
  });
}

export async function getOverviewData(): Promise<{
  overview: OverviewData;
  trend: DecisionTrendPoint[];
  recentDecisions: Decision[];
}> {
  if (USE_MOCK_API) {
    return {
      overview,
      trend: decisionTrend,
      recentDecisions: decisions.slice(0, 5),
    };
  }

  const startedAt = performance.now();
  const [allDecisions, activePolicy] = await Promise.all([getDecisions(), getActivePolicy()]);
  const apiLatencyMs = Math.round(performance.now() - startedAt);
  const allow = allDecisions.filter((item) => item.decision === "allow").length;
  const review = allDecisions.filter((item) => item.decision === "review").length;
  const block = allDecisions.filter((item) => item.decision === "block").length;
  const total = allDecisions.length;
  const averageRisk =
    total === 0 ? 0 : allDecisions.reduce((sum, item) => sum + item.riskScore, 0) / total;

  return {
    overview: {
      totalToday: total,
      allow,
      review,
      block,
      avgRiskScore: averageRisk,
      activePolicyVersion: activePolicy.version,
      pendingAppeals: allDecisions.filter((item) => item.state === "appealed").length,
      apiLatencyMs,
      dbStatus: "unknown",
      engineStatus: "healthy",
    },
    trend: buildHourlyTrend(allDecisions),
    recentDecisions: allDecisions.slice(0, 5),
  };
}

function normalizeDecision(item: ApiDecision): Decision {
  return {
    id: item.id,
    subjectId: item.subjectId,
    riskScore: item.riskScore,
    decision: item.result,
    state: item.state,
    policyVersion: `v${item.policyVersion}`,
    matchedRules: stringArray(item.matchedRules),
    createdAt: item.createdAt,
    input: {
      subjectId: item.subjectId,
      riskScore: item.riskScore,
      ...(item.signals ?? {}),
    },
    explanation: stringArray(item.explanation),
    transitions: (item.transitions ?? []).map((transition) => ({
      from: transition.fromState ?? "pending",
      to: transition.toState,
      at: transition.createdAt,
      actor: transition.actor,
    })),
    audit: (item.auditLogs ?? []).map((event) => ({
      action: event.action,
      actor: event.actor,
      at: event.createdAt,
    })),
  };
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function buildHourlyTrend(items: Decision[]): DecisionTrendPoint[] {
  const buckets = new Map<string, DecisionTrendPoint>();
  for (const item of items) {
    const hour = new Date(item.createdAt).getHours().toString().padStart(2, "0");
    const bucket = buckets.get(hour) ?? { hour, allow: 0, review: 0, block: 0 };
    bucket[item.decision] += 1;
    buckets.set(hour, bucket);
  }
  return [...buckets.values()].sort((a, b) => a.hour.localeCompare(b.hour));
}
