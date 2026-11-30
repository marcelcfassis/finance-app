import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { listTransactions, createTransaction } from "./transactionRepository";
import { getSummary } from "./summaryService";
import { register, login } from "./authService";
import {
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  ValidationError,
} from "./errors";
import { requireAuth } from "./authMiddleware";
import {
  validateTransaction,
  validateRegister,
  validateLogin,
} from "./validation";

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
  const input = validateTransaction(req.body);

  const id = createTransaction({ user_id: res.locals.userId, ...input });

  res.status(201).json({ id });
});

app.post("/api/auth/register", async (req: Request, res: Response) => {
  const { email, password } = validateRegister(req.body);

  const id = await register(email, password);
  res.status(201).json({ id });
});

app.get("/api/summary", requireAuth, (req: Request, res: Response) => {
  res.json(getSummary(res.locals.userId));
});

app.post("/api/auth/login", async (req: Request, res: Response) => {
  const { email, password } = validateLogin(req.body);

  const token = await login(email, password);
  res.status(200).json({ token });
});

// Handler central de erros: precisa vir depois das rotas.
// Qualquer erro lançado nas rotas (inclusive em funções async) chega aqui.
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ValidationError) {
    res.status(400).json({
      code: "VALIDATION_ERROR",
      message: err.message,
      details: err.details,
    });
    return;
  }

  if (err instanceof EmailAlreadyExistsError) {
    res
      .status(409)
      .json({ code: "EMAIL_ALREADY_EXISTS", message: err.message });
    return;
  }

  if (err instanceof InvalidCredentialsError) {
    res
      .status(401)
      .json({ code: "INVALID_CREDENTIALS", message: err.message });
    return;
  }

  // Erro inesperado: registra no log (sem dados sensíveis) e responde genérico.
  console.error(err);
  res.status(500).json({ code: "INTERNAL_ERROR", message: "unexpected error" });
});

export default app;
