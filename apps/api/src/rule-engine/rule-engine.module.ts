import { Module } from "@nestjs/common";
import { PolicyModule } from "../policy/policy.module";
import { ConditionEvaluator } from "./condition-evaluator.service";
import { RuleEngineService } from "./rule-engine.service";

@Module({
  imports: [PolicyModule],
  providers: [ConditionEvaluator, RuleEngineService],
  exports: [ConditionEvaluator, RuleEngineService],
})
export class RuleEngineModule {}
