// src/screens/HistoryScreen.tsx

import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Modal, TextInput, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBudget } from '../hooks/useBudget';
import { ExpenseItem } from '../components/ExpenseItem';
import { CATEGORIES } from '../constants/categories';
import { Expense } from '../types';

const DATE_OPTIONS = [
  { label: 'All time', value: 'all' },
  { label: 'Today',    value: 'today' },
  { label: 'This week', value: 'week' },
  { label: 'This month', value: 'month' },
] as const;

import { 
  ClipboardList, Search, ShoppingBag, ChevronDown, Check, 
  Layers, UtensilsCrossed, Bus, BookOpen, Gamepad2, 
  Activity, Shirt, Package, Banknote 
} from 'lucide-react-native';

const CategoryIcon = ({ icon, color, size = 18 }: { icon: string; color?: string; size?: number }) => {
  const props = { color: color || '#2E7D32', size };
  switch (icon) {
    case 'UtensilsCrossed': return <UtensilsCrossed {...props} />;
    case 'Bus':             return <Bus {...props} />;
    case 'BookOpen':        return <BookOpen {...props} />;
    case 'Gamepad2':        return <Gamepad2 {...props} />;
    case 'Activity':        return <Activity {...props} />;
    case 'Shirt':           return <Shirt {...props} />;
    case 'Package':         return <Package {...props} />;
    case 'Layers':          return <Layers {...props} />;
    default:                return <Banknote {...props} />;
  }
};

export const HistoryScreen = () => {
  const { expenses, deleteExpense } = useBudget();

  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Category modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');

  // All options including "All"
  const allCategoryOptions = [
    { value: 'all', label: 'All Categories', icon: 'Layers' },
    ...CATEGORIES,
  ];

  // Filtered options based on search
  const filteredOptions = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return allCategoryOptions;
    return allCategoryOptions.filter(c => c.label.toLowerCase().includes(q));
  }, [search]);

  // Active category
  const activeCategory = allCategoryOptions.find(c => c.value === categoryFilter);

  // Filter expenses
  const filtered = useMemo(() => {
    return expenses
      .filter(e => {
        if (dateFilter === 'all') return true;
        const date = new Date(e.date);
        const now  = new Date();
        if (dateFilter === 'today') return date.toDateString() === now.toDateString();
        if (dateFilter === 'week') {
          const weekAgo = new Date();
          weekAgo.setDate(now.getDate() - 7);
          return date >= weekAgo;
        }
        if (dateFilter === 'month')
          return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        return true;
      })
      .filter(e => categoryFilter === 'all' ? true : e.category === categoryFilter);
  }, [expenses, dateFilter, categoryFilter]);

  const handleSelectCategory = (value: string) => {
    setCategoryFilter(value);
    setModalVisible(false);
    setSearch('');
  };

  const ListHeader = () => (
    <View>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}>
        <Text style={styles.header}>Expense History</Text>
        <ClipboardList size={26} color="#1B5E20" />
      </View>
      <Text style={styles.sub}>{expenses.length} total transactions</Text>

      {/* ── Date filter chips (only 4, stays clean) ── */}
      <Text style={styles.sectionLabel}>Time Period</Text>
      <View style={styles.chipRow}>
        {DATE_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.chip, dateFilter === opt.value && styles.chipActive]}
            onPress={() => setDateFilter(opt.value)}
          >
            <Text style={[styles.chipText, dateFilter === opt.value && styles.chipTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Category dropdown button ── */}
      <Text style={styles.sectionLabel}>Category</Text>
      <TouchableOpacity
        style={[
          styles.dropdownBtn,
          categoryFilter !== 'all' && styles.dropdownBtnActive,
        ]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <CategoryIcon 
            icon={activeCategory?.icon ?? ''} 
            color={categoryFilter !== 'all' ? '#FFFFFF' : '#9E9E9E'} 
          />
          <Text
            style={[
              styles.dropdownBtnText,
              categoryFilter !== 'all' && styles.dropdownBtnTextActive,
            ]}
            numberOfLines={1}
          >
            {activeCategory?.label ?? categoryFilter}
          </Text>
        </View>
        <ChevronDown size={20} color={categoryFilter !== 'all' ? '#FFFFFF' : '#BDBDBD'} />
      </TouchableOpacity>

      {/* Active filter summary */}
      <View style={styles.summaryRow}>
        <Text style={styles.resultCount}>
          {filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'} found
        </Text>
        {(dateFilter !== 'all' || categoryFilter !== 'all') && (
          <TouchableOpacity
            onPress={() => { setDateFilter('all'); setCategoryFilter('all'); }}
          >
            <Text style={styles.clearAll}>Clear filters</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const ListEmpty = () => (
    <View style={styles.empty}>
      <View style={styles.emptyIllustration}>
        <ShoppingBag size={56} color="#4CAF50" />
      </View>
      <Text style={styles.emptyText}>No expenses found.</Text>
      <Text style={styles.emptyHint}>
        {expenses.length === 0
          ? 'Tap Add to record your first expense.'
          : 'Try changing the filters above.'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ExpenseItem expense={item} onDelete={deleteExpense} />
        )}
        ListHeaderComponent={<ListHeader />}
        ListEmptyComponent={<ListEmpty />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
      />

      {/* ── Category search modal ── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => { setModalVisible(false); setSearch(''); }}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => { setModalVisible(false); setSearch(''); }}
        >
          {/* Stop tap-through on the sheet itself */}
          <Pressable style={styles.modalSheet} onPress={() => {}}>

            {/* Handle bar */}
            <View style={styles.handleBar} />

            <Text style={styles.modalTitle}>Filter by Category</Text>

            {/* Search box */}
            <View style={styles.searchBox}>
              <Search size={18} color="#BDBDBD" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search category…"
                placeholderTextColor="#BDBDBD"
                value={search}
                onChangeText={setSearch}
                autoFocus
                returnKeyType="done"
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Text style={styles.searchClear}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Category list */}
            <FlatList
              data={filteredOptions}
              keyExtractor={item => item.value}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isActive = categoryFilter === item.value;
                return (
                  <TouchableOpacity
                    style={[styles.optionRow, isActive && styles.optionRowActive]}
                    onPress={() => handleSelectCategory(item.value)}
                    activeOpacity={0.7}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                      <CategoryIcon icon={item.icon} color={isActive ? '#2E7D32' : '#757575'} />
                      <Text style={[styles.optionLabel, isActive && styles.optionLabelActive]}>
                        {item.label}
                      </Text>
                    </View>
                    {isActive && <Check size={20} color="#4CAF50" />}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.noResults}>
                  <Text style={styles.noResultsText}>No category matched "{search}"</Text>
                </View>
              }
              style={styles.optionList}
            />

          </Pressable>
        </Pressable>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F8F1' },

  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
    flexGrow: 1,
  },

  header: { color: '#1B5E20', fontSize: 26, fontWeight: '900', marginBottom: 4 },
  sub: { color: '#81C784', fontSize: 13, fontWeight: '500', marginBottom: 20 },

  sectionLabel: {
    color: '#BDBDBD',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 10,
  },

  // Date chips (still compact — only 4)
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
  },
  chipActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
    elevation: 3,
    shadowColor: '#4CAF50',
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  chipText: { color: '#9E9E9E', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '800' },

  // Category dropdown button
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  dropdownBtnActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
    elevation: 3,
    shadowColor: '#4CAF50',
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  dropdownBtnText: {
    flex: 1,
    color: '#9E9E9E',
    fontSize: 14,
    fontWeight: '600',
  },
  dropdownBtnTextActive: { color: '#FFFFFF', fontWeight: '800' },
  dropdownArrow: { color: '#BDBDBD', fontSize: 16, marginLeft: 8 },

  // Summary row
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultCount: { color: '#BDBDBD', fontSize: 11, fontWeight: '600' },
  clearAll: { color: '#E53935', fontSize: 11, fontWeight: '700' },

  // Empty state
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingTop: 60,
  },
  emptyIllustration: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#E8F5E9',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  emptyEmoji: { fontSize: 56 },
  emptyText: { color: '#424242', fontSize: 18, fontWeight: '700' },
  emptyHint: { color: '#BDBDBD', fontSize: 13, textAlign: 'center' },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 32,
    maxHeight: '75%',
  },
  handleBar: {
    width: 40, height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    color: '#1B5E20',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 16,
  },

  // Search box
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    gap: 8,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    color: '#212121',
    fontSize: 14,
    paddingVertical: 0,
  },
  searchClear: { color: '#BDBDBD', fontSize: 16, fontWeight: '700', paddingHorizontal: 4 },

  // Options list
  optionList: { flexGrow: 0 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  optionRowActive: { backgroundColor: '#E8F5E9' },
  optionLabel: { flex: 1, color: '#424242', fontSize: 14, fontWeight: '600' },
  optionLabelActive: { color: '#2E7D32', fontWeight: '800' },
  optionCheck: { color: '#4CAF50', fontSize: 16, fontWeight: '900' },

  noResults: { paddingVertical: 24, alignItems: 'center' },
  noResultsText: { color: '#BDBDBD', fontSize: 13 },
});