import { Module } from "@nestjs/common";
import { AppealModule } from "./appeal/appeal.module";
import { AuditModule } from "./audit/audit.module";
import { DecisionModule } from "./decision/decision.module";
import { HealthModule } from "./health/health.module";
import { PolicyModule } from "./policy/policy.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RuleEngineModule } from "./rule-engine/rule-engine.module";

@Module({
  imports: [
    PrismaModule,
    PolicyModule,
    RuleEngineModule,
    DecisionModule,
    AppealModule,
    AuditModule,
    HealthModule,
  ],
})
export class AppModule {}
