import { DecisionEffect, Rule } from "@prisma/client";
import { PolicyService } from "../policy/policy.service";
import { ConditionEvaluator } from "./condition-evaluator.service";
import { RuleEngineService } from "./rule-engine.service";

const rules: Array<Pick<Rule, "code" | "condition" | "effect" | "priority">> = [
  {
    code: "LOW_RISK_ALLOW",
    priority: 10,
    condition: { field: "riskScore", operator: "lt", value: 50 },
    effect: DecisionEffect.allow,
  },
  {
    code: "MEDIUM_RISK_REVIEW",
    priority: 20,
    condition: {
      operator: "and",
      conditions: [
        { field: "riskScore", operator: "gte", value: 50 },
        { field: "riskScore", operator: "lt", value: 80 },
      ],
    },
    effect: DecisionEffect.review,
  },
  {
    code: "HIGH_RISK_BLOCK",
    priority: 30,
    condition: { field: "riskScore", operator: "gte", value: 80 },
    effect: DecisionEffect.block,
  },
  {
    code: "PAYMENT_DISPUTE_REVIEW",
    priority: 40,
    condition: {
      field: "signals.paymentDispute",
      operator: "eq",
      value: true,
    },
    effect: DecisionEffect.review,
  },
  {
    code: "FRAUD_KEYWORD_BLOCK",
    priority: 50,
    condition: {
      field: "signals.fraudKeyword",
      operator: "eq",
      value: true,
    },
    effect: DecisionEffect.block,
  },
];

describe("RuleEngineService", () => {
  const service = new RuleEngineService(
    {} as PolicyService,
    new ConditionEvaluator(),
  );

  it.each([
    [20, {}, DecisionEffect.allow],
    [60, {}, DecisionEffect.review],
    [90, {}, DecisionEffect.block],
  ])("maps risk score %s to %s", (riskScore, signals, expected) => {
    expect(
      service.evaluateRules(1, rules, { riskScore, signals }).decision,
    ).toBe(expected);
  });

  it("blocks when fraudKeyword is true", () => {
    const result = service.evaluateRules(1, rules, {
      riskScore: 20,
      signals: { fraudKeyword: true },
    });
    expect(result.decision).toBe(DecisionEffect.block);
    expect(result.matchedRules).toContain("FRAUD_KEYWORD_BLOCK");
  });

  it("reviews when paymentDispute is true", () => {
    const result = service.evaluateRules(1, rules, {
      riskScore: 20,
      signals: { paymentDispute: true },
    });
    expect(result.decision).toBe(DecisionEffect.review);
  });

  it("selects the strictest matched effect", () => {
    const result = service.evaluateRules(1, rules, {
      riskScore: 60,
      signals: { paymentDispute: true, fraudKeyword: true },
    });
    expect(result.decision).toBe(DecisionEffect.block);
    expect(result.matchedRules).toEqual([
      "MEDIUM_RISK_REVIEW",
      "PAYMENT_DISPUTE_REVIEW",
      "FRAUD_KEYWORD_BLOCK",
    ]);
  });
});
