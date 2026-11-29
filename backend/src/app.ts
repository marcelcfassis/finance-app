import express, { type Express, type Request, type Response } from "express";
import { listTransactions, createTransaction } from "./transactionRepository";
import { getSummary } from "./summaryService";

const app: Express = express();

app.use(express.json());

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/transactions", (req: Request, res: Response) => {
  const rows = listTransactions();
  res.json(rows);
});

app.post("/api/transactions", (req: Request, res: Response) => {
  const { type, amount_cents, description, date } = req.body;

  const id = createTransaction({
    user_id: 1,
    type,
    amount_cents,
    description,
    date,
  });

  res.status(201).json({ id });
});

app.get("/api/summary", (req: Request, res: Response) => {
  res.json(getSummary());
});

export default app;
