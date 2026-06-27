import { Module } from "@nestjs/common";
import { RuleEngineModule } from "../rule-engine/rule-engine.module";
import { DecisionController } from "./decision.controller";
import { DecisionService } from "./decision.service";

@Module({
  imports: [RuleEngineModule],
  controllers: [DecisionController],
  providers: [DecisionService],
  exports: [DecisionService],
})
export class DecisionModule {}
