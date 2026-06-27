import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request = require("supertest");
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";
import { InMemoryPrisma } from "./in-memory-prisma";

describe("AI Integrity Rule Engine API", () => {
  let app: INestApplication;
  let database: InMemoryPrisma;
  let decisionId: string;
  let appealId: string;

  beforeAll(async () => {
    database = new InMemoryPrisma();
    const module = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(database)
      .compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("POST /decisions/evaluate creates a decision, transition, and audit log", async () => {
    const response = await request(app.getHttpServer())
      .post("/decisions/evaluate")
      .send({
        subjectId: "merchant_1024",
        riskScore: 92,
        signals: { fraudKeyword: true },
      })
      .expect(201);

    decisionId = response.body.decisionId;
    expect(response.body.decision).toBe("block");
    expect(database.decisions).toHaveLength(1);
    expect(database.transitions).toHaveLength(1);
    expect(database.auditLogs[0].action).toBe("DECISION_EVALUATED");
  });

  it("POST /appeals creates an appeal, changes state, and audits it", async () => {
    const response = await request(app.getHttpServer())
      .post("/appeals")
      .send({
        decisionId,
        reason: "The decision was too strict",
        createdBy: "merchant_1024",
      })
      .expect(201);

    appealId = response.body.id;
    expect(database.decisions[0].state).toBe("appealed");
    expect(database.auditLogs.at(-1).action).toBe("APPEAL_CREATED");
  });

  it("POST /appeals/:id/override updates result and state and audits it", async () => {
    await request(app.getHttpServer())
      .post(`/appeals/${appealId}/override`)
      .send({
        newResult: "allow",
        reason: "Manual review confirmed false positive",
        actor: "risk_admin",
      })
      .expect(201);

    expect(database.decisions[0]).toMatchObject({
      result: "allow",
      state: "overridden",
    });
    expect(database.auditLogs.at(-1).action).toBe("OVERRIDE_APPLIED");
  });

  it("GET /decisions/:id/explanation/stream returns EventSource-compatible SSE", async () => {
    const response = await request(app.getHttpServer())
      .get(`/decisions/${decisionId}/explanation/stream`)
      .expect(200)
      .expect("Content-Type", /text\/event-stream/);

    expect(response.text).toContain("event: step");
    expect(response.text).toContain("Strictest effect selected: block");
    expect(response.text).toContain("Audit trail available");
    expect(response.text).toContain("event: complete");
  });
});
