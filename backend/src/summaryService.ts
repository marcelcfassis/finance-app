import { getSummaryTotals } from "./transactionRepository";

export function getSummary(userId: number) {
  const { income, expense } = getSummaryTotals(userId);
  return { income, expense, balance: income - expense };
}
