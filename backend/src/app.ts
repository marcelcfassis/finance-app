import express, { type Express, type Request, type Response } from "express";
import { listTransactions, createTransaction } from "./transactionRepository";
import { getSummary } from "./summaryService";
import { register, login } from "./authService";
import { EmailAlreadyExistsError, InvalidCredentialsError } from "./errors";
import { requireAuth } from "./authMiddleware";

const app: Express = express();

app.use(express.json());

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/transactions", requireAuth, (req: Request, res: Response) => {
  const rows = listTransactions(res.locals.userId);
  res.json(rows);
});

app.post("/api/transactions", requireAuth, (req: Request, res: Response) => {
  const { type, amount_cents, description, date } = req.body;

  const id = createTransaction({
    user_id: res.locals.userId,
    type,
    amount_cents,
    description,
    date,
  });

  res.status(201).json({ id });
});

app.post("/api/auth/register", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const id = await register(email, password);
    res.status(201).json({ id });
  } catch (err) {
    if (err instanceof EmailAlreadyExistsError) {
      res
        .status(409)
        .json({ code: "EMAIL_ALREADY_EXISTS", message: err.message });
      return;
    }
    throw err;
  }
});

app.get("/api/summary", requireAuth, (req: Request, res: Response) => {
  res.json(getSummary(res.locals.userId));
});

app.post("/api/auth/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const token = await login(email, password);
    res.status(200).json({ token });
  } catch (err) {
    if (err instanceof InvalidCredentialsError) {
      res
        .status(401)
        .json({ code: "INVALID_CREDENTIALS", message: err.message });
      return;
    }
    throw err;
  }
});

export default app;
