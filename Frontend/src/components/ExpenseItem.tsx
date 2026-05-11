// src/components/ExpenseItem.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { 
  UtensilsCrossed, Bus, BookOpen, Gamepad2, 
  Activity, Shirt, Package, Banknote 
} from 'lucide-react-native';
import { Expense } from '../types';
import { CATEGORIES, CATEGORY_COLORS } from '../constants/categories';
import { formatCurrency, formatDate } from '../utils/formatCurrency';
import { useAlert } from '../context/AlertContext';

interface Props {
  expense: Expense;
  onDelete: (id: string) => void | Promise<void>;
}

const CategoryIcon = ({ icon, color }: { icon: string; color: string }) => {
  const props = { color, size: 20 };
  switch (icon) {
    case 'UtensilsCrossed': return <UtensilsCrossed {...props} />;
    case 'Bus':             return <Bus {...props} />;
    case 'BookOpen':        return <BookOpen {...props} />;
    case 'Gamepad2':        return <Gamepad2 {...props} />;
    case 'Activity':        return <Activity {...props} />;
    case 'Shirt':           return <Shirt {...props} />;
    case 'Package':         return <Package {...props} />;
    default:                return <Banknote {...props} />;
  }
};

export const ExpenseItem: React.FC<Props> = ({ expense, onDelete }) => {
  const cat = CATEGORIES.find(c => c.value === expense.category);
  const color = CATEGORY_COLORS[expense.category] || '#9E9E9E';
  const { showAlert } = useAlert();

  const handleDelete = () => {
    showAlert('Delete Expense', 'Remove this expense?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(expense.id) },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Category icon pill */}
      <View style={[styles.iconPill, { backgroundColor: color + '20' }]}>
        <CategoryIcon icon={cat?.icon ?? ''} color={color} />
      </View>

      {/* Details */}
      <View style={styles.info}>
        <Text style={styles.description}>{expense.description}</Text>
        <Text style={styles.meta}>
          {cat?.label ?? expense.category} · {formatDate(expense.date)}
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