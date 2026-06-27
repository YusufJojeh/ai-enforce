import {
  Controller,
  Get,
  MessageEvent,
  Param,
  ParseUUIDPipe,
  Post,
  Body,
  Sse,
} from "@nestjs/common";
import { concatMap, delay, from, Observable, of, switchMap } from "rxjs";
import { DecisionService } from "./decision.service";
import { EvaluateDecisionDto } from "./dto/evaluate-decision.dto";

@Controller("decisions")
export class DecisionController {
  constructor(private readonly decisions: DecisionService) {}

  @Get()
  findAll() {
    return this.decisions.findAll();
  }

  @Post("evaluate")
  evaluate(@Body() dto: EvaluateDecisionDto) {
    return this.decisions.evaluate(dto);
  }

  @Sse(":id/explanation/stream")
  streamExplanation(
    @Param("id", new ParseUUIDPipe()) id: string,
  ): Observable<MessageEvent> {
    return from(this.decisions.getStreamSteps(id)).pipe(
      switchMap((steps) => {
        const events: MessageEvent[] = [
          ...steps.map((step) => ({
            type: "step",
            data: { text: step, at: new Date().toISOString() },
          })),
          { type: "complete", data: { at: new Date().toISOString() } },
        ];
        return from(events);
      }),
      concatMap((event, index) =>
        of(event).pipe(delay(index === 0 ? 0 : 250)),
      ),
    );
  }

  @Get(":id")
  findOne(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.decisions.findOne(id);
  }
}
