import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AppealStatus, DecisionState, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateAppealDto } from "./dto/create-appeal.dto";
import { OverrideAppealDto } from "./dto/override-appeal.dto";

@Injectable()
export class AppealService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.appeal.findMany({
      include: { override: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(dto: CreateAppealDto) {
    return this.prisma.$transaction(async (transaction) => {
      const decision = await transaction.decision.findUnique({
        where: { id: dto.decisionId },
      });
      if (!decision) {
        throw new NotFoundException(
          `Decision ${dto.decisionId} was not found.`,
        );
      }

      const appeal = await transaction.appeal.create({
        data: dto,
      });
      await transaction.decision.update({
        where: { id: decision.id },
        data: { state: DecisionState.appealed },
      });
      await transaction.decisionTransition.create({
        data: {
          decisionId: decision.id,
          fromState: decision.state,
          toState: DecisionState.appealed,
          reason: dto.reason,
          actor: dto.createdBy,
        },
      });
      await transaction.auditLog.create({
        data: {
          entityType: "Appeal",
          entityId: appeal.id,
          decisionId: decision.id,
          action: "APPEAL_CREATED",
          actor: dto.createdBy,
          metadata: {
            decisionId: decision.id,
            previousState: decision.state,
          },
        },
      });
      return appeal;
    });
  }

  async override(appealId: string, dto: OverrideAppealDto) {
    return this.prisma.$transaction(
      async (transaction) => {
        const appeal = await transaction.appeal.findUnique({
          where: { id: appealId },
          include: { decision: true },
        });
        if (!appeal) {
          throw new NotFoundException(`Appeal ${appealId} was not found.`);
        }

        const claimed = await transaction.appeal.updateMany({
          where: { id: appealId, status: AppealStatus.open },
          data: { status: AppealStatus.accepted },
        });
        if (claimed.count !== 1) {
          throw new ConflictException("Only open appeals can be overridden.");
        }

        const override = await transaction.override.create({
          data: {
            appealId,
            decisionId: appeal.decisionId,
            newResult: dto.newResult,
            reason: dto.reason,
            actor: dto.actor,
          },
        });
        await transaction.decision.update({
          where: { id: appeal.decisionId },
          data: {
            result: dto.newResult,
            state: DecisionState.overridden,
          },
        });
        await transaction.decisionTransition.create({
          data: {
            decisionId: appeal.decisionId,
            fromState: appeal.decision.state,
            toState: DecisionState.overridden,
            reason: dto.reason,
            actor: dto.actor,
          },
        });
        await transaction.auditLog.create({
          data: {
            entityType: "Decision",
            entityId: appeal.decisionId,
            decisionId: appeal.decisionId,
            action: "OVERRIDE_APPLIED",
            actor: dto.actor,
            metadata: {
              appealId,
              previousResult: appeal.decision.result,
              newResult: dto.newResult,
              reason: dto.reason,
            },
          },
        });
        return {
          ...appeal,
          status: AppealStatus.accepted,
          override,
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }
}
