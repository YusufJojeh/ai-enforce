import {
  AppealStatus,
  DecisionEffect,
  PolicyStatus,
} from "@prisma/client";

const now = () => new Date();
const uuid = (() => {
  let sequence = 1;
  return () =>
    `00000000-0000-4000-8000-${String(sequence++).padStart(12, "0")}`;
})();

export class InMemoryPrisma {
  policies = [
    {
      id: uuid(),
      version: 1,
      name: "Core Integrity Policy",
      status: PolicyStatus.active,
      createdAt: now(),
      updatedAt: now(),
    },
  ];
  rules = [
    {
      id: uuid(),
      policyId: this.policies[0].id,
      code: "LOW_RISK_ALLOW",
      description: "allow",
      priority: 10,
      condition: { field: "riskScore", operator: "lt", value: 50 },
      effect: DecisionEffect.allow,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: uuid(),
      policyId: this.policies[0].id,
      code: "HIGH_RISK_BLOCK",
      description: "block",
      priority: 30,
      condition: { field: "riskScore", operator: "gte", value: 80 },
      effect: DecisionEffect.block,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: uuid(),
      policyId: this.policies[0].id,
      code: "FRAUD_KEYWORD_BLOCK",
      description: "block fraud",
      priority: 50,
      condition: {
        field: "signals.fraudKeyword",
        operator: "eq",
        value: true,
      },
      effect: DecisionEffect.block,
      createdAt: now(),
      updatedAt: now(),
    },
  ];
  decisions: any[] = [];
  transitions: any[] = [];
  auditLogs: any[] = [];
  appeals: any[] = [];
  overrides: any[] = [];

  policy = {
    findFirst: async () => ({
      ...this.policies[0],
      rules: [...this.rules].sort((a, b) => a.priority - b.priority),
    }),
    findMany: async () =>
      this.policies.map((policy) => ({ ...policy, rules: this.rules })),
    findUnique: async ({ where }: any) => {
      const policy = this.policies.find((item) => item.id === where.id);
      return policy ? { ...policy, rules: this.rules } : null;
    },
  };

  decision = {
    create: async ({ data }: any) => {
      const decision = {
        id: uuid(),
        ...data,
        createdAt: now(),
        updatedAt: now(),
      };
      this.decisions.push(decision);
      return decision;
    },
    findMany: async () =>
      this.decisions.map((item) => this.withRelations(item)),
    findUnique: async ({ where }: any) => {
      const decision = this.decisions.find((item) => item.id === where.id);
      return decision ? this.withRelations(decision) : null;
    },
    update: async ({ where, data }: any) => {
      const decision = this.decisions.find((item) => item.id === where.id);
      if (!decision) throw new Error("Decision not found");
      Object.assign(decision, data, { updatedAt: now() });
      return decision;
    },
  };

  decisionTransition = {
    create: async ({ data }: any) => {
      const transition = { id: uuid(), ...data, createdAt: now() };
      this.transitions.push(transition);
      return transition;
    },
  };

  auditLog = {
    create: async ({ data }: any) => {
      const log = { id: uuid(), ...data, createdAt: now() };
      this.auditLogs.push(log);
      return log;
    },
    findMany: async () => [...this.auditLogs].reverse(),
  };

  appeal = {
    create: async ({ data }: any) => {
      const appeal = {
        id: uuid(),
        ...data,
        status: AppealStatus.open,
        createdAt: now(),
        updatedAt: now(),
      };
      this.appeals.push(appeal);
      return appeal;
    },
    findMany: async () =>
      this.appeals.map((appeal) => ({
        ...appeal,
        override: this.overrides.find((item) => item.appealId === appeal.id),
      })),
    findUnique: async ({ where }: any) => {
      const appeal = this.appeals.find((item) => item.id === where.id);
      if (!appeal) return null;
      return {
        ...appeal,
        decision: this.decisions.find((item) => item.id === appeal.decisionId),
      };
    },
    updateMany: async ({ where, data }: any) => {
      const appeal = this.appeals.find(
        (item) => item.id === where.id && item.status === where.status,
      );
      if (!appeal) return { count: 0 };
      Object.assign(appeal, data, { updatedAt: now() });
      return { count: 1 };
    },
  };

  override = {
    create: async ({ data }: any) => {
      const record = { id: uuid(), ...data, createdAt: now() };
      this.overrides.push(record);
      return record;
    },
  };

  async $transaction<T>(
    callback: (transaction: this) => Promise<T>,
  ): Promise<T> {
    return callback(this);
  }

  async $connect() {}
  async $disconnect() {}

  private withRelations(decision: any) {
    return {
      ...decision,
      transitions: this.transitions.filter(
        (item) => item.decisionId === decision.id,
      ),
      appeals: this.appeals.filter((item) => item.decisionId === decision.id),
      auditLogs: this.auditLogs.filter(
        (item) => item.decisionId === decision.id,
      ),
    };
  }
}
