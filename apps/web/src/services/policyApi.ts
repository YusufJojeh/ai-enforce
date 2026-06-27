import { USE_MOCK_API } from "@/config/env";
import { policies, rules } from "@/lib/mockData";
import type { Policy, Rule } from "@/types/domain";
import { apiRequest } from "./apiClient";

interface ApiRule {
  code: string;
  priority: number;
  condition: unknown;
  effect: Rule["effect"];
  description: string;
  updatedAt: string;
}

interface ApiPolicy {
  name: string;
  version: number;
  status: Policy["status"];
  createdAt: string;
  rules: ApiRule[];
}

type ActivePolicyResponse = Policy & { ruleDefinitions?: Rule[] };

export async function getPolicies(): Promise<Policy[]> {
  if (USE_MOCK_API) return [...policies];
  const response = await apiRequest<ApiPolicy[]>("/policies");
  return response.map(normalizePolicy);
}

export async function getActivePolicy(): Promise<ActivePolicyResponse> {
  if (USE_MOCK_API) {
    const activePolicy = policies.find((policy) => policy.status === "active");
    if (!activePolicy) throw new Error("No active policy is available.");
    return { ...activePolicy, ruleDefinitions: [...rules] };
  }

  const response = await apiRequest<ApiPolicy>("/policies/active");
  return {
    ...normalizePolicy(response),
    ruleDefinitions: response.rules.map(normalizeRule),
  };
}

export async function getActiveRules(): Promise<Rule[]> {
  const policy = await getActivePolicy();
  return policy.ruleDefinitions ?? [];
}

function normalizePolicy(policy: ApiPolicy): Policy {
  return {
    name: policy.name,
    version: `v${policy.version}`,
    status: policy.status,
    ruleCount: policy.rules.length,
    createdAt: policy.createdAt,
    rules: policy.rules.map((rule) => rule.code),
  };
}

function normalizeRule(rule: ApiRule): Rule {
  return {
    ...rule,
    condition: JSON.stringify(rule.condition),
  };
}
