import { Injectable } from "@nestjs/common";
import { DecisionEffect, Prisma, Rule } from "@prisma/client";
import { PolicyService } from "../policy/policy.service";
import { Condition } from "./condition.types";
import { ConditionEvaluator } from "./condition-evaluator.service";

export interface RuleEvaluationInput {
  riskScore: number;
  signals?: Record<string, unknown>;
}

export interface RuleEvaluationResult {
  decision: DecisionEffect;
  policyVersion: number;
  matchedRules: string[];
  explanation: string[];
}

const effectWeight: Record<DecisionEffect, number> = {
  [DecisionEffect.allow]: 1,
  [DecisionEffect.review]: 2,
  [DecisionEffect.block]: 3,
};

@Injectable()
export class RuleEngineService {
  constructor(
    private readonly policies: PolicyService,
    private readonly evaluator: ConditionEvaluator,
  ) {}

  async evaluate(input: RuleEvaluationInput): Promise<RuleEvaluationResult> {
    const policy = await this.policies.findActive();
    return this.evaluateRules(policy.version, policy.rules, input);
  }

  evaluateRules(
    policyVersion: number,
    rules: Array<Pick<Rule, "code" | "condition" | "effect" | "priority">>,
    input: RuleEvaluationInput,
  ): RuleEvaluationResult {
    const context: Record<string, unknown> = {
      riskScore: input.riskScore,
      signals: input.signals ?? {},
    };
    const matched = [...rules]
      .sort((a, b) => a.priority - b.priority)
      .filter((rule) =>
        this.evaluator.evaluate(
          rule.condition as Prisma.JsonObject as unknown as Condition,
          context,
        ),
      );
    const decision = matched.reduce<DecisionEffect>(
      (strictest, rule) =>
        effectWeight[rule.effect] > effectWeight[strictest]
          ? rule.effect
          : strictest,
      DecisionEffect.allow,
    );

    return {
      decision,
      policyVersion,
      matchedRules: matched.map((rule) => rule.code),
      explanation: [
        `Loaded active policy v${policyVersion}`,
        "Evaluated submitted risk score",
        ...matched.map((rule) => `Matched rule ${rule.code}`),
        `Strictest effect selected: ${decision}`,
      ],
    };
  }
}
