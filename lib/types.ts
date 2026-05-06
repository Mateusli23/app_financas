import type { Category } from "./constants";

export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  occurred_at: string; // YYYY-MM-DD
  created_at: string;
}

export interface TransactionInput {
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
  occurred_at: string;
}
