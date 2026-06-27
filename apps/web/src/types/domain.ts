export type DecisionEffect = "allow" | "review" | "block";

export type DecisionState = "allowed" | "under_review" | "blocked" | "appealed" | "overridden";

export interface DecisionTransition {
  from: string;
  to: string;
  at: string;
  actor: string;
}

export interface DecisionAuditEvent {
  action: string;
  actor: string;
  at: string;
}

export interface Decision {
  id: string;
  subjectId: string;
  riskScore: number;
  decision: DecisionEffect;
  state: DecisionState;
  policyVersion: string;
  matchedRules: string[];
  createdAt: string;
  input: Record<string, unknown>;
  explanation: string[];
  transitions: DecisionTransition[];
  audit: DecisionAuditEvent[];
}

export interface Rule {
  code: string;
  priority: number;
  condition: string;
  effect: DecisionEffect;
  description: string;
  updatedAt: string;
}

export interface Policy {
  name: string;
  version: string;
  status: "active" | "archived";
  ruleCount: number;
  createdAt: string;
  rules: string[];
}

export interface Appeal {
  id: string;
  decisionId: string;
  reason: string;
  createdBy: string;
  status: "open" | "accepted" | "rejected";
  createdAt: string;
}

export interface AuditEntry {
  at: string;
  actor: string;
  entityType: string;
  entityId: string;
  action: string;
  metadata: Record<string, unknown>;
}

export interface EvaluateDecisionRequest {
  subjectId: string;
  riskScore: number;
  paymentDispute: boolean;
  fraudKeyword: boolean;
  suspiciousActivity: boolean;
}

export interface EvaluateDecisionResponse {
  decisionId?: string;
  decision: DecisionEffect;
  state?: DecisionState;
  policyVersion?: number;
  matchedRules: string[];
  explanation: string[];
  decisionRecord?: Decision;
}

export interface OverrideAppealRequest {
  newDecision: DecisionEffect;
  reason: string;
  actor: string;
}

export interface CreateAppealRequest {
  decisionId: string;
  reason: string;
  createdBy: string;
}
