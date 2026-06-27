import { ConditionEvaluator } from "./condition-evaluator.service";

describe("ConditionEvaluator", () => {
  const evaluator = new ConditionEvaluator();
  const context = {
    riskScore: 70,
    signals: { paymentDispute: true, fraudKeyword: false },
  };

  it("supports lt", () => {
    expect(
      evaluator.evaluate(
        { field: "riskScore", operator: "lt", value: 80 },
        context,
      ),
    ).toBe(true);
  });

  it("supports gte", () => {
    expect(
      evaluator.evaluate(
        { field: "riskScore", operator: "gte", value: 70 },
        context,
      ),
    ).toBe(true);
  });

  it("supports eq and nested paths", () => {
    expect(
      evaluator.evaluate(
        {
          field: "signals.paymentDispute",
          operator: "eq",
          value: true,
        },
        context,
      ),
    ).toBe(true);
  });

  it("supports and", () => {
    expect(
      evaluator.evaluate(
        {
          operator: "and",
          conditions: [
            { field: "riskScore", operator: "gte", value: 50 },
            { field: "riskScore", operator: "lt", value: 80 },
          ],
        },
        context,
      ),
    ).toBe(true);
  });

  it("supports or", () => {
    expect(
      evaluator.evaluate(
        {
          operator: "or",
          conditions: [
            { field: "signals.fraudKeyword", operator: "eq", value: true },
            {
              field: "signals.paymentDispute",
              operator: "eq",
              value: true,
            },
          ],
        },
        context,
      ),
    ).toBe(true);
  });
});
