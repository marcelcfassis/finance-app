import { getSummaryTotals } from "./transactionRepository";

export function getSummary() {
  const { income, expense } = getSummaryTotals();
  return { income, expense, balance: income - expense };
}
