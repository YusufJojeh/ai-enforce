export type ComparisonOperator = "lt" | "lte" | "gt" | "gte" | "eq";
export type LogicalOperator = "and" | "or";

export interface ComparisonCondition {
  field: string;
  operator: ComparisonOperator;
  value: unknown;
}

export interface LogicalCondition {
  operator: LogicalOperator;
  conditions: Condition[];
}

export type Condition = ComparisonCondition | LogicalCondition;

export function isLogicalCondition(
  condition: Condition,
): condition is LogicalCondition {
  return condition.operator === "and" || condition.operator === "or";
}
