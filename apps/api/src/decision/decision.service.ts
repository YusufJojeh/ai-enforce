import { Injectable, NotFoundException } from "@nestjs/common";
import { DecisionEffect, DecisionState, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { RuleEngineService } from "../rule-engine/rule-engine.service";
import { EvaluateDecisionDto } from "./dto/evaluate-decision.dto";

const stateByEffect: Record<DecisionEffect, DecisionState> = {
  [DecisionEffect.allow]: DecisionState.allowed,
  [DecisionEffect.review]: DecisionState.under_review,
  [DecisionEffect.block]: DecisionState.blocked,
};

@Injectable()
export class DecisionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ruleEngine: RuleEngineService,
  ) {}

  findAll() {
    return this.prisma.decision.findMany({
      include: {
        transitions: { orderBy: { createdAt: "asc" } },
        appeals: { orderBy: { createdAt: "desc" } },
        auditLogs: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const decision = await this.prisma.decision.findUnique({
      where: { id },
      include: {
        transitions: { orderBy: { createdAt: "asc" } },
        appeals: {
          orderBy: { createdAt: "desc" },
          include: { override: true },
        },
        auditLogs: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!decision) throw new NotFoundException(`Decision ${id} was not found.`);
    return decision;
  }

  async evaluate(dto: EvaluateDecisionDto) {
    const evaluation = await this.ruleEngine.evaluate({
      riskScore: dto.riskScore,
      signals: dto.signals,
    });
    const state = stateByEffect[evaluation.decision];
    const explanation = [
      ...evaluation.explanation,
      `Decision state moved from pending to ${state}`,
      "Audit log written",
    ];

    const decision = await this.prisma.$transaction(async (transaction) => {
      const created = await transaction.decision.create({
        data: {
          subjectId: dto.subjectId,
          riskScore: dto.riskScore,
          signals: dto.signals
            ? (dto.signals as Prisma.InputJsonObject)
            : Prisma.DbNull,
          policyVersion: evaluation.policyVersion,
          result: evaluation.decision,
          state,
          matchedRules: evaluation.matchedRules,
          explanation,
        },
      });
      await transaction.decisionTransition.create({
        data: {
          decisionId: created.id,
          fromState: DecisionState.pending,
          toState: state,
          reason: "Rule engine evaluation completed",
        },
      });
      await transaction.auditLog.create({
        data: {
          entityType: "Decision",
          entityId: created.id,
          decisionId: created.id,
          action: "DECISION_EVALUATED",
          metadata: {
            result: evaluation.decision,
            riskScore: dto.riskScore,
            policyVersion: evaluation.policyVersion,
            matchedRules: evaluation.matchedRules,
          },
        },
      });
      return created;
    });

    return {
      decisionId: decision.id,
      subjectId: decision.subjectId,
      decision: decision.result,
      state: decision.state,
      policyVersion: decision.policyVersion,
      riskScore: decision.riskScore,
      matchedRules: evaluation.matchedRules,
      explanation,
    };
  }

  async getStreamSteps(id: string): Promise<string[]> {
    const decision = await this.findOne(id);
    const matchedRules = this.stringArray(decision.matchedRules);
    const originalStrictestEffect =
      this.explanationLine(decision.explanation, "Strictest effect selected:") ??
      `Strictest effect selected: ${decision.result}`;

    return [
      `Loaded active policy v${decision.policyVersion}`,
      "Evaluated submitted risk score",
      `Matched rules: ${matchedRules.length ? matchedRules.join(", ") : "none"}`,
      originalStrictestEffect,
      `Current decision state: ${decision.state}`,
      "Audit trail available",
    ];
  }

  private stringArray(value: Prisma.JsonValue): string[] {
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  }

  private explanationLine(
    value: Prisma.JsonValue,
    prefix: string,
  ): string | undefined {
    return this.stringArray(value).find((line) => line.startsWith(prefix));
  }
}
