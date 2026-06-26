export type DecisionEffect = "allow" | "review" | "block";
export type DecisionState =
  | "allowed"
  | "under_review"
  | "blocked"
  | "appealed"
  | "overridden";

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
  transitions: { from: string; to: string; at: string; actor: string }[];
  audit: { action: string; actor: string; at: string }[];
}

export const decisions: Decision[] = [
  {
    id: "dec_01HMQX7K8",
    subjectId: "merchant_1024",
    riskScore: 24,
    decision: "allow",
    state: "allowed",
    policyVersion: "v12",
    matchedRules: ["LOW_RISK_ALLOW"],
    createdAt: "2026-06-26T09:14:21Z",
    input: { subjectId: "merchant_1024", riskScore: 24, paymentDispute: false, fraudKeyword: false },
    explanation: [
      "Loaded active policy v12",
      "Evaluated risk score rules",
      "Matched LOW_RISK_ALLOW",
      "Strictest effect selected: allow",
      "Decision state moved from pending to allowed",
      "Audit log written",
    ],
    transitions: [
      { from: "pending", to: "allowed", at: "2026-06-26T09:14:21Z", actor: "engine" },
    ],
    audit: [
      { action: "DECISION_EVALUATED", actor: "engine", at: "2026-06-26T09:14:21Z" },
      { action: "STATE_TRANSITION_CREATED", actor: "engine", at: "2026-06-26T09:14:21Z" },
    ],
  },
  {
    id: "dec_01HMQX7M2",
    subjectId: "checkout_8821",
    riskScore: 56,
    decision: "review",
    state: "under_review",
    policyVersion: "v12",
    matchedRules: ["MEDIUM_RISK_REVIEW", "PAYMENT_DISPUTE_REVIEW"],
    createdAt: "2026-06-26T09:11:02Z",
    input: { subjectId: "checkout_8821", riskScore: 56, paymentDispute: true, fraudKeyword: false },
    explanation: [
      "Loaded active policy v12",
      "Evaluated risk score rules",
      "Matched MEDIUM_RISK_REVIEW",
      "Matched PAYMENT_DISPUTE_REVIEW",
      "Strictest effect selected: review",
      "Decision state moved from pending to under_review",
      "Audit log written",
    ],
    transitions: [
      { from: "pending", to: "under_review", at: "2026-06-26T09:11:02Z", actor: "engine" },
    ],
    audit: [
      { action: "DECISION_EVALUATED", actor: "engine", at: "2026-06-26T09:11:02Z" },
      { action: "STATE_TRANSITION_CREATED", actor: "engine", at: "2026-06-26T09:11:02Z" },
    ],
  },
  {
    id: "dec_01HMQX7N9",
    subjectId: "store_773",
    riskScore: 87,
    decision: "block",
    state: "blocked",
    policyVersion: "v12",
    matchedRules: ["HIGH_RISK_BLOCK"],
    createdAt: "2026-06-26T09:02:47Z",
    input: { subjectId: "store_773", riskScore: 87, paymentDispute: false, fraudKeyword: false },
    explanation: [
      "Loaded active policy v12",
      "Evaluated risk score rules",
      "Matched HIGH_RISK_BLOCK",
      "Strictest effect selected: block",
      "Decision state moved from pending to blocked",
      "Audit log written",
    ],
    transitions: [
      { from: "pending", to: "blocked", at: "2026-06-26T09:02:47Z", actor: "engine" },
    ],
    audit: [
      { action: "DECISION_EVALUATED", actor: "engine", at: "2026-06-26T09:02:47Z" },
      { action: "STATE_TRANSITION_CREATED", actor: "engine", at: "2026-06-26T09:02:47Z" },
    ],
  },
  {
    id: "dec_01HMQX7P4",
    subjectId: "merchant_2210",
    riskScore: 94,
    decision: "block",
    state: "appealed",
    policyVersion: "v12",
    matchedRules: ["HIGH_RISK_BLOCK", "FRAUD_KEYWORD_BLOCK"],
    createdAt: "2026-06-26T08:51:10Z",
    input: { subjectId: "merchant_2210", riskScore: 94, paymentDispute: false, fraudKeyword: true },
    explanation: [
      "Loaded active policy v12",
      "Evaluated risk score rules",
      "Matched HIGH_RISK_BLOCK",
      "Matched FRAUD_KEYWORD_BLOCK",
      "Strictest effect selected: block",
      "Decision state moved from pending to blocked",
      "Appeal received from merchant",
      "State moved from blocked to appealed",
      "Audit log written",
    ],
    transitions: [
      { from: "pending", to: "blocked", at: "2026-06-26T08:51:10Z", actor: "engine" },
      { from: "blocked", to: "appealed", at: "2026-06-26T09:30:00Z", actor: "merchant_2210" },
    ],
    audit: [
      { action: "DECISION_EVALUATED", actor: "engine", at: "2026-06-26T08:51:10Z" },
      { action: "APPEAL_CREATED", actor: "merchant_2210", at: "2026-06-26T09:30:00Z" },
    ],
  },
  {
    id: "dec_01HMQX7Q7",
    subjectId: "checkout_9120",
    riskScore: 41,
    decision: "allow",
    state: "allowed",
    policyVersion: "v12",
    matchedRules: ["LOW_RISK_ALLOW"],
    createdAt: "2026-06-26T08:42:33Z",
    input: { subjectId: "checkout_9120", riskScore: 41, paymentDispute: false, fraudKeyword: false },
    explanation: ["Loaded active policy v12", "Matched LOW_RISK_ALLOW", "Decision: allow"],
    transitions: [
      { from: "pending", to: "allowed", at: "2026-06-26T08:42:33Z", actor: "engine" },
    ],
    audit: [{ action: "DECISION_EVALUATED", actor: "engine", at: "2026-06-26T08:42:33Z" }],
  },
  {
    id: "dec_01HMQX7R1",
    subjectId: "store_445",
    riskScore: 72,
    decision: "review",
    state: "overridden",
    policyVersion: "v12",
    matchedRules: ["MEDIUM_RISK_REVIEW"],
    createdAt: "2026-06-26T08:20:08Z",
    input: { subjectId: "store_445", riskScore: 72, paymentDispute: false, fraudKeyword: false },
    explanation: [
      "Loaded active policy v12",
      "Matched MEDIUM_RISK_REVIEW",
      "Decision: review",
      "Manual override applied by ops_admin",
      "State moved from under_review to overridden",
    ],
    transitions: [
      { from: "pending", to: "under_review", at: "2026-06-26T08:20:08Z", actor: "engine" },
      { from: "under_review", to: "overridden", at: "2026-06-26T08:55:11Z", actor: "ops_admin" },
    ],
    audit: [
      { action: "DECISION_EVALUATED", actor: "engine", at: "2026-06-26T08:20:08Z" },
      { action: "OVERRIDE_APPLIED", actor: "ops_admin", at: "2026-06-26T08:55:11Z" },
    ],
  },
];

export interface Rule {
  code: string;
  priority: number;
  condition: string;
  effect: DecisionEffect;
  description: string;
  updatedAt: string;
}

export const rules: Rule[] = [
  {
    code: "FRAUD_KEYWORD_BLOCK",
    priority: 1,
    condition: "fraudKeyword == true",
    effect: "block",
    description: "Block subjects flagged with known fraud keywords.",
    updatedAt: "2026-06-20",
  },
  {
    code: "HIGH_RISK_BLOCK",
    priority: 2,
    condition: "riskScore >= 80",
    effect: "block",
    description: "Block decisions with a risk score of 80 or higher.",
    updatedAt: "2026-06-18",
  },
  {
    code: "PAYMENT_DISPUTE_REVIEW",
    priority: 3,
    condition: "paymentDispute == true",
    effect: "review",
    description: "Route active payment dispute cases to manual review.",
    updatedAt: "2026-06-15",
  },
  {
    code: "MEDIUM_RISK_REVIEW",
    priority: 4,
    condition: "riskScore >= 50 and riskScore < 80",
    effect: "review",
    description: "Send medium risk decisions to ops for verification.",
    updatedAt: "2026-06-10",
  },
  {
    code: "LOW_RISK_ALLOW",
    priority: 5,
    condition: "riskScore < 50",
    effect: "allow",
    description: "Auto-allow low risk decisions.",
    updatedAt: "2026-06-01",
  },
];

export interface Policy {
  name: string;
  version: string;
  status: "active" | "archived";
  ruleCount: number;
  createdAt: string;
  rules: string[];
}

export const policies: Policy[] = [
  {
    name: "Core Integrity Policy",
    version: "v12",
    status: "active",
    ruleCount: 5,
    createdAt: "2026-06-20",
    rules: rules.map((r) => r.code),
  },
  {
    name: "Core Integrity Policy",
    version: "v11",
    status: "archived",
    ruleCount: 4,
    createdAt: "2026-05-30",
    rules: ["FRAUD_KEYWORD_BLOCK", "HIGH_RISK_BLOCK", "MEDIUM_RISK_REVIEW", "LOW_RISK_ALLOW"],
  },
  {
    name: "Core Integrity Policy",
    version: "v10",
    status: "archived",
    ruleCount: 3,
    createdAt: "2026-04-12",
    rules: ["HIGH_RISK_BLOCK", "MEDIUM_RISK_REVIEW", "LOW_RISK_ALLOW"],
  },
];

export interface Appeal {
  id: string;
  decisionId: string;
  reason: string;
  createdBy: string;
  status: "open" | "accepted" | "rejected";
  createdAt: string;
}

export const appeals: Appeal[] = [
  {
    id: "apl_001",
    decisionId: "dec_01HMQX7P4",
    reason: "Keyword detection was a false positive. Item name is legitimate.",
    createdBy: "merchant_2210",
    status: "open",
    createdAt: "2026-06-26T09:30:00Z",
  },
  {
    id: "apl_002",
    decisionId: "dec_01HMQX7R1",
    reason: "Dispute was already resolved with customer.",
    createdBy: "store_445",
    status: "accepted",
    createdAt: "2026-06-26T08:55:00Z",
  },
  {
    id: "apl_003",
    decisionId: "dec_01HMQX7N9",
    reason: "Manual KYC verification completed.",
    createdBy: "store_773",
    status: "rejected",
    createdAt: "2026-06-25T17:12:00Z",
  },
];

export interface AuditEntry {
  at: string;
  actor: string;
  entityType: string;
  entityId: string;
  action: string;
  metadata: Record<string, unknown>;
}

export const auditLog: AuditEntry[] = [
  {
    at: "2026-06-26T09:30:00Z",
    actor: "merchant_2210",
    entityType: "Appeal",
    entityId: "apl_001",
    action: "APPEAL_CREATED",
    metadata: { decisionId: "dec_01HMQX7P4" },
  },
  {
    at: "2026-06-26T09:14:21Z",
    actor: "engine",
    entityType: "Decision",
    entityId: "dec_01HMQX7K8",
    action: "DECISION_EVALUATED",
    metadata: { decision: "allow", riskScore: 24 },
  },
  {
    at: "2026-06-26T09:14:21Z",
    actor: "engine",
    entityType: "Decision",
    entityId: "dec_01HMQX7K8",
    action: "STATE_TRANSITION_CREATED",
    metadata: { from: "pending", to: "allowed" },
  },
  {
    at: "2026-06-26T08:55:11Z",
    actor: "ops_admin",
    entityType: "Decision",
    entityId: "dec_01HMQX7R1",
    action: "OVERRIDE_APPLIED",
    metadata: { newDecision: "allow", reason: "Customer verified" },
  },
  {
    at: "2026-06-26T08:51:10Z",
    actor: "engine",
    entityType: "Decision",
    entityId: "dec_01HMQX7P4",
    action: "DECISION_EVALUATED",
    metadata: { decision: "block", riskScore: 94 },
  },
  {
    at: "2026-06-20T11:00:00Z",
    actor: "policy_admin",
    entityType: "Policy",
    entityId: "v12",
    action: "POLICY_VERSION_ACTIVATED",
    metadata: { previous: "v11" },
  },
];

export const overview = {
  totalToday: 1284,
  allow: 942,
  review: 251,
  block: 91,
  avgRiskScore: 38.6,
  activePolicyVersion: "v12",
  pendingAppeals: 7,
  apiLatencyMs: 84,
  dbStatus: "healthy" as const,
  engineStatus: "healthy" as const,
};

export const decisionTrend = [
  { hour: "00", allow: 32, review: 8, block: 3 },
  { hour: "03", allow: 21, review: 5, block: 2 },
  { hour: "06", allow: 48, review: 14, block: 4 },
  { hour: "09", allow: 92, review: 28, block: 11 },
  { hour: "12", allow: 134, review: 42, block: 18 },
  { hour: "15", allow: 156, review: 51, block: 22 },
  { hour: "18", allow: 121, review: 38, block: 14 },
  { hour: "21", allow: 78, review: 21, block: 7 },
];

export function evaluate(input: {
  riskScore: number;
  paymentDispute: boolean;
  fraudKeyword: boolean;
  suspiciousActivity: boolean;
}): { decision: DecisionEffect; matched: string[]; explanation: string[] } {
  const matched: string[] = [];
  const explanation: string[] = ["Loaded active policy v12", "Evaluated rules in priority order"];
  if (input.fraudKeyword) {
    matched.push("FRAUD_KEYWORD_BLOCK");
    explanation.push("Matched FRAUD_KEYWORD_BLOCK");
  }
  if (input.riskScore >= 80) {
    matched.push("HIGH_RISK_BLOCK");
    explanation.push("Matched HIGH_RISK_BLOCK");
  }
  if (input.paymentDispute) {
    matched.push("PAYMENT_DISPUTE_REVIEW");
    explanation.push("Matched PAYMENT_DISPUTE_REVIEW");
  }
  if (input.riskScore >= 50 && input.riskScore < 80) {
    matched.push("MEDIUM_RISK_REVIEW");
    explanation.push("Matched MEDIUM_RISK_REVIEW");
  }
  if (input.riskScore < 50 && !input.paymentDispute && !input.fraudKeyword) {
    matched.push("LOW_RISK_ALLOW");
    explanation.push("Matched LOW_RISK_ALLOW");
  }
  if (input.suspiciousActivity) explanation.push("Signal: suspiciousActivity flagged");
  const effects = matched.map((c) => rules.find((r) => r.code === c)!.effect);
  let decision: DecisionEffect = "allow";
  if (effects.includes("block")) decision = "block";
  else if (effects.includes("review")) decision = "review";
  explanation.push(`Strictest effect selected: ${decision}`);
  explanation.push(`Decision state moved from pending to ${decision === "allow" ? "allowed" : decision === "block" ? "blocked" : "under_review"}`);
  explanation.push("Audit log written");
  return { decision, matched, explanation };
}
