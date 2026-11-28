export type TransactionRow = {
  id: number;
  user_id: number;
  type: "income" | "expense";
  amount_cents: number;
  description: string;
  date: string;
  created_at: string;
};
