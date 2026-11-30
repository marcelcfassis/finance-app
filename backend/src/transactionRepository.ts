import db from "./db";
import type { TransactionRow } from "./types";

export function listTransactions(userId: number) {
  return db
    .prepare<
      [number],
      TransactionRow
    >("SELECT * FROM transactions WHERE user_id = ?")
    .all(userId);
}

export function createTransaction(
  input: Omit<TransactionRow, "id" | "created_at">,
): number {
  const { user_id, type, amount_cents, description, date } = input;

  const result = db
    .prepare(
      "INSERT INTO transactions (user_id, type, amount_cents, description, date) VALUES (?, ?, ?, ?, ?)",
    )
    .run(user_id, type, amount_cents, description, date);

  return Number(result.lastInsertRowid);
}

export function getSummaryTotals(userId: number): {
  income: number;
  expense: number;
} {
  return db
    .prepare<[number], { income: number; expense: number }>(
      `SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount_cents END), 0) AS income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount_cents END), 0) AS expense
      FROM transactions WHERE user_id = ?`,
    )
    .get(userId)!;
}
