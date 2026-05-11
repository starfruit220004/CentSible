// src/context/BudgetContext.tsx

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { BudgetState, Expense, SavingsGoal, Income } from '../types';
import { useAuth } from './AuthContext';
import { useAlert } from './AlertContext';

// 1. Define what actions the context exposes
interface BudgetContextType extends BudgetState {
  resetFrequency: string;
  resetDay: number;
  resetMonth: number;
  resetDate: string | null;
  lastRolloverAt: string | null;
  addIncome: (income: Omit<Income, 'id' | 'date'>) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;
  setBudgetLimit: (limit: number, params?: { frequency?: string, day?: number, month?: number, date?: string | null }) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'date'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => Promise<void>;
  updateGoalSavings: (id: string, amount: number) => Promise<void>;
  performRollover: (goalId: string) => Promise<void>;
  getTotalIncome: () => number;
  getTotalExpenses: () => number;
  getRemainingBalance: () => number;
  refreshData: () => Promise<void>;
}

// 2. Create the context
const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

// 3. The Provider
export const BudgetProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, apiFetch } = useAuth();
  const { showAlert } = useAlert();
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [budgetLimit, setBudgetLimitState] = useState<number>(0);
  
  const [resetFrequency, setResetFrequency] = useState<string>('weekly');
  const [resetDay, setResetDay] = useState<number>(0);
  const [resetMonth, setResetMonth] = useState<number>(1);
  const [resetDate, setResetDate] = useState<string | null>(null);

  const [lastRolloverAt, setLastRolloverAt] = useState<string | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);

  const refreshData = async () => {
    if (!isAuthenticated) return;
    try {
      const [incRes, expRes, goalRes, limitRes] = await Promise.all([
        apiFetch('/incomes/'),
        apiFetch('/expenses/'),
        apiFetch('/goals/'),
        apiFetch('/budget-limit/'),
      ]);

      if (incRes.ok) setIncomes(await incRes.json());
      if (expRes.ok) setExpenses(await expRes.json());
      if (goalRes.ok) {
        const data = await goalRes.json();
        setGoals(data.map((g: any) => ({
          id: g.id,
          title: g.title,
          targetAmount: parseFloat(g.target_amount) || 0,
          savedAmount: parseFloat(g.saved_amount) || 0,
        })));
      }
      if (limitRes.ok) {
        const data = await limitRes.json();
        setBudgetLimitState(parseFloat(data.limit) || 0);
        setResetFrequency(data.reset_frequency || 'weekly');
        setResetDay(data.reset_day || 0);
        setResetMonth(data.reset_month || 1);
        setResetDate(data.reset_date);
        setLastRolloverAt(data.last_rollover_at);
      }
    } catch (e) {
      console.error('Failed to fetch budget data', e);
    }
  };

  useEffect(() => {
    refreshData();
  }, [isAuthenticated]);

  const getTotalIncome = () => incomes.reduce((sum, i) => sum + Number(i.amount), 0);
  const getTotalExpenses = () => expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const getRemainingBalance = () => getTotalIncome() - getTotalExpenses();

  const addIncome = async (income: Omit<Income, 'id' | 'date'>) => {
    const res = await apiFetch('/incomes/', {
      method: 'POST',
      body: JSON.stringify(income),
    });
    if (res.ok) {
      const newInc = await res.json();
      setIncomes(prev => [newInc, ...prev]);
    }
  };

  const deleteIncome = async (id: string) => {
    const res = await apiFetch(`/incomes/${id}/`, { method: 'DELETE' });
    if (res.ok) setIncomes(prev => prev.filter(i => String(i.id) !== String(id)));
  };

  const setBudgetLimit = async (limit: number, params?: { frequency?: string, day?: number, month?: number, date?: string | null }) => {
    const body = {
      limit,
      reset_frequency: params?.frequency ?? resetFrequency,
      reset_day: params?.day ?? resetDay,
      reset_month: params?.month ?? resetMonth,
      reset_date: params?.date ?? resetDate,
    };

    const res = await apiFetch('/budget-limit/', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    
    if (res.ok) {
      const data = await res.json();
      setBudgetLimitState(limit);
      setResetFrequency(data.reset_frequency);
      setResetDay(data.reset_day);
      setResetMonth(data.reset_month);
      setResetDate(data.reset_date);
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id' | 'date'>) => {
    const res = await apiFetch('/expenses/', {
      method: 'POST',
      body: JSON.stringify(expense),
    });
    
    if (res.ok) {
      const newExp = await res.json();
      const currentTotal = getTotalExpenses();
      const newTotal = currentTotal + Number(expense.amount);
      
      if (budgetLimit > 0) {
        if (newTotal > budgetLimit) {
          showAlert('⚠️ Budget Exceeded', `You have gone over your budget of ₱${budgetLimit}!`);
        } else if (newTotal >= budgetLimit * 0.8) {
          showAlert('⚡ Near Limit', 'You have used 80% of your budget.');
        }
      }
      setExpenses(prev => [newExp, ...prev]);
    }
  };

  const deleteExpense = async (id: string) => {
    const res = await apiFetch(`/expenses/${id}/`, { method: 'DELETE' });
    if (res.ok) setExpenses(prev => prev.filter(e => String(e.id) !== String(id)));
  };

  const addGoal = async (goal: Omit<SavingsGoal, 'id'>) => {
    const payload = {
      title: goal.title,
      target_amount: goal.targetAmount,
      saved_amount: goal.savedAmount,
    };
    const res = await apiFetch('/goals/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const g = await res.json();
      const newGoal: SavingsGoal = {
        id: g.id,
        title: g.title,
        targetAmount: parseFloat(g.target_amount) || 0,
        savedAmount: parseFloat(g.saved_amount) || 0,
      };
      setGoals(prev => [...prev, newGoal]);
    }
  };

  const updateGoalSavings = async (id: string, amount: number) => {
    const goal = goals.find(g => String(g.id) === String(id));
    if (!goal) return;
    const newSaved = Number(goal.savedAmount) + amount;
    const res = await apiFetch(`/goals/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ saved_amount: newSaved }),
    });
    if (res.ok) {
      setGoals(prev =>
        prev.map(g => (String(g.id) === String(id) ? { ...g, savedAmount: newSaved } : g))
      );
    }
  };

  const performRollover = async (goalId: string) => {
    const res = await apiFetch('/budget/rollover/', {
      method: 'POST',
      body: JSON.stringify({ goal_id: goalId }),
    });
    if (res.ok) {
      const data = await res.json();
      showAlert('🎉 Saved!', data.message);
      refreshData();
    } else {
      const err = await res.json();
      showAlert('Error', err.error || 'Failed to rollover');
    }
  };

  return (
    <BudgetContext.Provider value={{
      incomes, budgetLimit, resetFrequency, resetDay, resetMonth, resetDate, lastRolloverAt, expenses, goals,
      addIncome, deleteIncome, setBudgetLimit,
      addExpense, deleteExpense,
      addGoal, updateGoalSavings, performRollover,
      getTotalIncome, getTotalExpenses, getRemainingBalance,
      refreshData,
    }}>
      {children}
    </BudgetContext.Provider>
  );
};

// 4. Custom hook so any screen can easily access the context
export const useBudgetContext = (): BudgetContextType => {
  const context = useContext(BudgetContext);
  if (!context) throw new Error('useBudgetContext must be used within BudgetProvider');
  return context;
};
