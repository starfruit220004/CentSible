// src/types/index.ts

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string; // ISO string e.g. "2025-05-01"
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
}

export interface Income {
  id: string;
  amount: number;
  source: string;
  date: string;
}

export interface BudgetState {
  incomes: Income[];         // Multiple income sources
  budgetLimit: number;       // Max spending limit set by user
  expenses: Expense[];       // All logged expenses
  goals: SavingsGoal[];      // All savings goals
}