import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Modal, Pressable, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useBudget } from '../hooks/useBudget';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { AuthModal } from '../components/AuthModal';
import { CATEGORIES } from '../constants/categories';
import { formatCurrency } from '../utils/formatCurrency';

import { 
  Banknote, Lock, PenTool, Search, 
  CheckCircle, ChevronDown, Check,
  UtensilsCrossed, Bus, BookOpen, Gamepad2, 
  Activity, Shirt, Package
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
    default:                return <Banknote {...props} />;
  }
};

export const AddExpenseScreen = () => {
  const navigation = useNavigation<any>();
  const { isGuest } = useAuth();
  const { addExpense, getTotalIncome, getTotalExpenses } = useBudget();
  const { showAlert } = useAlert();

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('food');
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [authModalVisible, setAuthModalVisible] = useState(false);

  const filteredOptions = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(c => c.label.toLowerCase().includes(q));
  }, [search]);

  const activeCategory = CATEGORIES.find(c => c.value === selectedCategory);

  const handleSelectCategory = (value: string) => {
    setSelectedCategory(value);
    setModalVisible(false);
    setSearch('');
  };

  const handleAdd = () => {
    // If guest, show auth modal instead
    if (isGuest) {
      setAuthModalVisible(true);
      return;
    }

    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return showAlert('Invalid Amount', 'Please enter a valid amount.');
    if (!description.trim()) return showAlert('Missing Info', 'Please enter a description.');

    const remaining = getTotalIncome() - getTotalExpenses();
    if (val > remaining) {
      showAlert(
        'Insufficient Balance',
        `You only have ${formatCurrency(remaining)} left. Add anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Anyway', onPress: () => submit(val) },
        ]
      );
    } else {
      submit(val);
    }
  };

  const submit = (val: number) => {
    addExpense({ amount: val, description: description.trim(), category: selectedCategory });
    setAmount('');
    setDescription('');
    showAlert('Added!', `${formatCurrency(val)} expense recorded.`);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.header}>Add Expense</Text>
              <Text style={styles.sub}>Log what you spent today</Text>
            </View>
            <View style={styles.illustration}>
              <Banknote size={40} color="#4CAF50" />
            </View>
          </View>

          {/* Guest notice */}
          {isGuest && (
            <TouchableOpacity
              style={styles.guestBanner}
              onPress={() => setAuthModalVisible(true)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Lock size={16} color="#E65100" />
                <Text style={styles.guestBannerText}>Login to record your expenses</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Amount */}
          <View style={styles.field}>
            <Text style={styles.label}>Amount (₱)</Text>
            <View style={styles.amountInputWrapper}>
              <Text style={styles.currencySymbol}>₱</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor="#BDBDBD"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
            </View>
          </View>

          {/* Description */}
          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="e.g. Lunch at canteen"
                placeholderTextColor="#BDBDBD"
                value={description}
                onChangeText={setDescription}
              />
              <PenTool size={18} color="#BDBDBD" />
            </View>
          </View>

          {/* Category Picker */}
          <View style={styles.field}>
            <Text style={styles.label}>Category</Text>
            <TouchableOpacity
              style={styles.dropdownBtn}
              onPress={() => setModalVisible(true)}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <CategoryIcon icon={activeCategory?.icon ?? ''} />
                <Text style={styles.dropdownBtnText} numberOfLines={1}>
                  {activeCategory?.label ?? selectedCategory}
                </Text>
              </View>
              <ChevronDown size={20} color="#BDBDBD" />
            </TouchableOpacity>
          </View>

          {/* Submit */}
          <TouchableOpacity style={styles.submitBtn} onPress={handleAdd} activeOpacity={0.85}>
            <Text style={styles.submitText}>Record Expense</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>

      {/* Category Modal */}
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
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            <View style={styles.handleBar} />
            <Text style={styles.modalTitle}>Select Category</Text>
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
            <FlatList
              data={filteredOptions}
              keyExtractor={item => item.value}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const isActive = selectedCategory === item.value;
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

      {/* Auth Modal */}
      <AuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
        onLogin={() => { setAuthModalVisible(false); navigation.navigate('Login'); }}
        onRegister={() => { setAuthModalVisible(false); navigation.navigate('Register'); }}
      />

    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F8F1' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },

  headerRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 16,
  },
  header: { color: '#1B5E20', fontSize: 26, fontWeight: '900', marginBottom: 4 },
  sub: { color: '#81C784', fontSize: 13, fontWeight: '500' },
  illustration: {
    width: 70, height: 70, borderRadius: 20,
    backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center',
  },

  guestBanner: {
    backgroundColor: '#FFF8E1', borderRadius: 12,
    padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FFE082',
  },
  guestBannerText: { color: '#E65100', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  field: { marginBottom: 22 },
  label: {
    color: '#388E3C', fontSize: 13, fontWeight: '700',
    marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  amountInputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: '#C8E6C9',
    shadowColor: '#4CAF50', shadowOpacity: 0.08, shadowRadius: 8, elevation: 2,
  },
  currencySymbol: { color: '#4CAF50', fontSize: 20, fontWeight: '800', marginRight: 8 },
  amountInput: {
    flex: 1, color: '#212121', fontSize: 22, fontWeight: '700', paddingVertical: 14,
  },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  input: { flex: 1, color: '#212121', fontSize: 15, paddingVertical: 14 },
  inputIcon: { fontSize: 18, marginLeft: 8 },
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 14,
    borderWidth: 1.5, borderColor: '#E8E8E8',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  dropdownBtnText: { flex: 1, color: '#212121', fontSize: 15, fontWeight: '600' },
  dropdownArrow: { color: '#BDBDBD', fontSize: 16, marginLeft: 8 },
  submitBtn: {
    backgroundColor: '#4CAF50', borderRadius: 18,
    paddingVertical: 18, alignItems: 'center', marginTop: 8,
    shadowColor: '#4CAF50', shadowOpacity: 0.4, shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  submitText: { color: '#FFFFFF', fontWeight: '900', fontSize: 17, letterSpacing: 0.3 },

  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingTop: 12, paddingHorizontal: 20, paddingBottom: 32, maxHeight: '75%',
  },
  handleBar: {
    width: 40, height: 4, backgroundColor: '#E0E0E0',
    borderRadius: 2, alignSelf: 'center', marginBottom: 16,
  },
  modalTitle: { color: '#1B5E20', fontSize: 17, fontWeight: '800', marginBottom: 16 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5',
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
    marginBottom: 12, borderWidth: 1, borderColor: '#EEEEEE', gap: 8,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, color: '#212121', fontSize: 14, paddingVertical: 0 },
  searchClear: { color: '#BDBDBD', fontSize: 16, fontWeight: '700', paddingHorizontal: 4 },
  optionList: { flexGrow: 0 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 12, borderRadius: 12, marginBottom: 4,
  },
  optionRowActive: { backgroundColor: '#E8F5E9' },
  optionLabel: { flex: 1, color: '#424242', fontSize: 14, fontWeight: '600' },
  optionLabelActive: { color: '#2E7D32', fontWeight: '800' },
  optionCheck: { color: '#4CAF50', fontSize: 16, fontWeight: '900' },
  noResults: { paddingVertical: 24, alignItems: 'center' },
  noResultsText: { color: '#BDBDBD', fontSize: 13 },
});