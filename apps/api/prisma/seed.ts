import { DecisionEffect, PolicyStatus, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const rules = [
  {
    code: "LOW_RISK_ALLOW",
    description: "Allow subjects with a risk score below 50.",
    priority: 10,
    condition: { field: "riskScore", operator: "lt", value: 50 },
    effect: DecisionEffect.allow,
  },
  {
    code: "MEDIUM_RISK_REVIEW",
    description: "Review subjects with a risk score from 50 to 79.",
    priority: 20,
    condition: {
      operator: "and",
      conditions: [
        { field: "riskScore", operator: "gte", value: 50 },
        { field: "riskScore", operator: "lt", value: 80 },
      ],
    },
    effect: DecisionEffect.review,
  },
  {
    code: "HIGH_RISK_BLOCK",
    description: "Block subjects with a risk score of 80 or higher.",
    priority: 30,
    condition: { field: "riskScore", operator: "gte", value: 80 },
    effect: DecisionEffect.block,
  },
  {
    code: "PAYMENT_DISPUTE_REVIEW",
    description: "Review subjects with an active payment dispute signal.",
    priority: 40,
    condition: {
      field: "signals.paymentDispute",
      operator: "eq",
      value: true,
    },
    effect: DecisionEffect.review,
  },
  {
    code: "FRAUD_KEYWORD_BLOCK",
    description: "Block subjects with a fraud keyword signal.",
    priority: 50,
    condition: {
      field: "signals.fraudKeyword",
      operator: "eq",
      value: true,
    },
    effect: DecisionEffect.block,
  },
];

async function main() {
  await prisma.$transaction(async (transaction) => {
    await transaction.policy.updateMany({
      where: { status: PolicyStatus.active, version: { not: 1 } },
      data: { status: PolicyStatus.archived },
    });

    const policy = await transaction.policy.upsert({
      where: { version: 1 },
      update: {
        name: "Core Integrity Policy",
        status: PolicyStatus.active,
      },
      create: {
        version: 1,
        name: "Core Integrity Policy",
        status: PolicyStatus.active,
      },
    });

    for (const rule of rules) {
      await transaction.rule.upsert({
        where: { code: rule.code },
        update: { ...rule, policyId: policy.id },
        create: { ...rule, policyId: policy.id },
      });
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
