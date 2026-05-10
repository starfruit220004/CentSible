// src/components/ExpenseItem.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Expense } from '../types';
import { CATEGORIES, CATEGORY_COLORS } from '../constants/categories';
import { formatCurrency, formatDate } from '../utils/formatCurrency';

interface Props {
  expense: Expense;
  onDelete: (id: string) => void;
}

export const ExpenseItem: React.FC<Props> = ({ expense, onDelete }) => {
  const cat = CATEGORIES.find(c => c.value === expense.category);
  const color = CATEGORY_COLORS[expense.category] || '#9E9E9E';

  const handleDelete = () => {
    Alert.alert('Delete Expense', 'Remove this expense?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(expense.id) },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Category icon pill */}
      <View style={[styles.iconPill, { backgroundColor: color + '20' }]}>
        <Text style={styles.iconText}>{cat?.label?.split(' ')[0] ?? '💸'}</Text>
      </View>

      {/* Details */}
      <View style={styles.info}>
        <Text style={styles.description}>{expense.description}</Text>
        <Text style={styles.meta}>
          {cat?.label?.split(' ').slice(1).join(' ') ?? expense.category} · {formatDate(expense.date)}
        </Text>
      </View>

      {/* Amount + delete */}
      <View style={styles.right}>
        <Text style={styles.amount}>-{formatCurrency(expense.amount)}</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
          <Text style={styles.delete}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  iconPill: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: { fontSize: 20 },
  info: { flex: 1 },
  description: { color: '#1A1A1A', fontSize: 14, fontWeight: '600' },
  meta: { color: '#9E9E9E', fontSize: 11, marginTop: 2 },
  right: { alignItems: 'flex-end', gap: 4 },
  amount: { color: '#E53935', fontWeight: '700', fontSize: 14 },
  deleteBtn: { padding: 2 },
  delete: { color: '#BDBDBD', fontSize: 12, fontWeight: '700' },
});