import db from "./db";
import type { TransactionRow } from "./types";

export function listTransactions() {
  return db.prepare<[], TransactionRow>("SELECT * FROM transactions").all();
}
