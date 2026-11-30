import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "./app";

process.env.JWT_SECRET = "test-secret";

async function tokenFor(email: string): Promise<string> {
  await request(app)
    .post("/api/auth/register")
    .send({ email, password: "senha-forte-123" });
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "senha-forte-123" });
  return res.body.token;
}

describe("GET /api/health", () => {
  it("respond 200 and status ok", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("GET /api/transactions", () => {
  it("it should list transactions", async () => {
    const token = await tokenFor("lista@teste.com");
    const res = await request(app)
      .get("/api/transactions")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("responds 401 when there is no token", async () => {
    const res = await request(app).get("/api/transactions");

    expect(res.status).toBe(401);
  });
});

describe("GET /api/summary", () => {
  it("it should show zero balance when there is no tx", async () => {
    const token = await tokenFor("zero@teste.com");
    const res = await request(app)
      .get("/api/summary")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ income: 0, expense: 0, balance: 0 });
  });

  it("it should show finance balance", async () => {
    const token = await tokenFor("saldo@teste.com");
    const auth = { Authorization: `Bearer ${token}` };

    const before = await request(app).get("/api/summary").set(auth);
    await request(app).post("/api/transactions").set(auth).send({
      type: "income",
      amount_cents: 30000,
      description: "Salario",
      date: "2026-11-16",
    });
    await request(app).post("/api/transactions").set(auth).send({
      type: "expense",
      amount_cents: 3000,
      description: "Mercado",
      date: "2026-11-16",
    });
    const after = await request(app).get("/api/summary").set(auth);

    expect(after.body.income - before.body.income).toBe(30000);
    expect(after.body.expense - before.body.expense).toBe(3000);
    expect(after.body.balance).toBe(27000);
  });
});

describe("POST /api/transactions", () => {
  it("it create a item in transactions", async () => {
    const token = await tokenFor("criar@teste.com");
    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "expense",
        amount_cents: 3000,
        description: "Mercado",
        date: "2026-11-15",
      });

    expect(res.status).toBe(201);
    expect(typeof res.body.id).toBe("number");
  });
});

describe("POST /api/auth/register", () => {
  it("respond 409 when the email is already registered", async () => {
    const body = { email: "duplicado@teste.com", password: "senha-forte-123" };

    await request(app).post("/api/auth/register").send(body);
    const res = await request(app).post("/api/auth/register").send(body);

    expect(res.status).toBe(409);
  });
});

describe("POST /api/auth/login", () => {
  it("returns a token when email and password match", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ email: "login@teste.com", password: "senha-forte-123" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "login@teste.com", password: "senha-forte-123" });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
  });

  it("responds 401 when the password is wrong", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ email: "senha-errada@teste.com", password: "senha-forte-123" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "senha-errada@teste.com", password: "outra-senha" });

    expect(res.status).toBe(401);
  });
});

describe("POST /api/transactions validation", () => {
  it("responds 400 with details when amount is invalid", async () => {
    const token = await tokenFor("validacao@teste.com");
    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "expense",
        amount_cents: -10,
        description: "Mercado",
        date: "2026-11-15",
      });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe("VALIDATION_ERROR");
    expect(res.body.details.amount_cents).toBeDefined();
  });
});
