import { Injectable } from "@nestjs/common";
import { Condition, isLogicalCondition } from "./condition.types";

@Injectable()
export class ConditionEvaluator {
  evaluate(condition: Condition, context: Record<string, unknown>): boolean {
    if (isLogicalCondition(condition)) {
      if (!Array.isArray(condition.conditions)) return false;
      return condition.operator === "and"
        ? condition.conditions.every((child) => this.evaluate(child, context))
        : condition.conditions.some((child) => this.evaluate(child, context));
    }

    const actual = this.getNestedValue(context, condition.field);
    switch (condition.operator) {
      case "lt":
        return this.asNumber(actual) < this.asNumber(condition.value);
      case "lte":
        return this.asNumber(actual) <= this.asNumber(condition.value);
      case "gt":
        return this.asNumber(actual) > this.asNumber(condition.value);
      case "gte":
        return this.asNumber(actual) >= this.asNumber(condition.value);
      case "eq":
        return actual === condition.value;
      default:
        return false;
    }
  }

  private getNestedValue(
    context: Record<string, unknown>,
    path: string,
  ): unknown {
    return path.split(".").reduce<unknown>((current, segment) => {
      if (
        current === null ||
        typeof current !== "object" ||
        !(segment in current)
      ) {
        return undefined;
      }
      return (current as Record<string, unknown>)[segment];
    }, context);
  }

  private asNumber(value: unknown): number {
    return typeof value === "number" ? value : Number.NaN;
  }
}
