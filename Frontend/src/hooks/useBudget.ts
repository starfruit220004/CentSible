// src/hooks/useBudget.ts

import { useBudgetContext } from '../context/BudgetContext';
import { CATEGORY_COLORS } from '../constants/categories';

export const useBudget = () => {
  const ctx = useBudgetContext();

  const totalIncome = ctx.getTotalIncome();

  // What % of the budget limit has been spent?
  const spentPercentage =
    ctx.budgetLimit > 0
      ? Math.min((ctx.getTotalExpenses() / ctx.budgetLimit) * 100, 100)
      : 0;

  // Is the user near or over their budget?
  const isNearLimit = spentPercentage >= 80;
  const isOverLimit = ctx.getTotalExpenses() > ctx.budgetLimit && ctx.budgetLimit > 0;

  // Group expenses by category for the pie/bar chart
  const expensesByCategory = ctx.expenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});

  const categoryBreakdown = Object.entries(expensesByCategory).map(([category, total]) => ({
    category,
    total,
    color: CATEGORY_COLORS[category] || '#B0B0B0',
    percentage: ctx.getTotalExpenses() > 0 ? (total / ctx.getTotalExpenses()) * 100 : 0,
  }));

  return {
    ...ctx,
    spentPercentage,
    isNearLimit,
    isOverLimit,
    categoryBreakdown,
  };
};