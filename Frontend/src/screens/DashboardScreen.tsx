import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useBudget } from '../hooks/useBudget';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { BudgetCard } from '../components/BudgetCard';
import { ExpenseItem } from '../components/ExpenseItem';
import { AuthModal } from '../components/AuthModal';
import { ProfileModal } from '../components/ProfileModal';
import { formatCurrency } from '../utils/formatCurrency';

import { 
  Sparkles, User as UserIcon, AlertTriangle, PlusCircle, 
  Calendar, History, CheckCircle, Banknote, Target 
} from 'lucide-react-native';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DashboardScreen = () => {
  const navigation = useNavigation<any>();
  const { isGuest, user, isAuthenticated } = useAuth();
  const {
    budgetLimit, resetFrequency, resetDay, resetMonth, resetDate, lastRolloverAt, goals, expenses,
    setBudgetLimit, deleteExpense,
    addIncome, getTotalExpenses, getTotalIncome, getRemainingBalance,
    spentPercentage, isOverLimit, performRollover
  } = useBudget();
  const { showAlert } = useAlert();

  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeSource, setIncomeSource] = useState('');
  const [inputLimit, setInputLimit] = useState('');
  
  // Local UI state for reset config
  const [freq, setFreq] = useState(resetFrequency);
  const [day, setDay] = useState(resetDay);
  const [month, setMonth] = useState(resetMonth);
  const [dateStr, setDateStr] = useState(resetDate || '');

  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);

  // Sync local state when context data arrives
  useEffect(() => {
    setFreq(resetFrequency);
    setDay(resetDay);
    setMonth(resetMonth);
    setDateStr(resetDate || '');
  }, [resetFrequency, resetDay, resetMonth, resetDate]);

  // Rollover detection
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const now = new Date();
    const todayDay = now.getDay();
    const todayDate = now.getDate();
    const todayMonth = now.getMonth() + 1;
    const todayFull = now.toISOString().split('T')[0];

    let isResetDay = false;
    if (resetFrequency === 'weekly' && todayDay === resetDay) isResetDay = true;
    else if (resetFrequency === 'monthly' && todayDate === resetDay) isResetDay = true;
    else if (resetFrequency === 'yearly' && todayDate === resetDay && todayMonth === resetMonth) isResetDay = true;
    else if (resetFrequency === 'specific' && todayFull === resetDate) isResetDay = true;

    const balance = getRemainingBalance();
    
    // Check if we already rolled over today to prevent duplicate alerts
    const lastRollover = lastRolloverAt ? new Date(lastRolloverAt) : null;
    const todayStr = now.toDateString();
    const alreadyRolledOver = lastRollover && lastRollover.toDateString() === todayStr;

    if (isResetDay && balance > 0 && goals.length > 0 && !alreadyRolledOver) {
      showAlert(
        'New Allowance Cycle!',
        `Your budget has reset. You have ${formatCurrency(balance)} left from the previous cycle. Move it to your savings?`,
        [
          { text: 'Not now', style: 'cancel' },
          ...goals.slice(0, 2).map(g => ({
            text: `Move to ${g.title}`,
            onPress: () => performRollover(String(g.id))
          }))
        ]
      );
    }
  }, [resetFrequency, resetDay, resetMonth, resetDate, isAuthenticated]);

  const requireAuth = (action: () => void) => {
    if (isGuest) {
      setAuthModalVisible(true);
      return;
    }
    action();
  };

  const handleAvatarPress = () => {
    if (isGuest) setAuthModalVisible(true);
    else if (isAuthenticated) setProfileModalVisible(true);
  };

  const handleAddIncome = () => {
    requireAuth(() => {
      const val = parseFloat(incomeAmount);
      if (isNaN(val) || val <= 0) return showAlert('Invalid', 'Enter a valid amount.');
      if (!incomeSource.trim()) return showAlert('Invalid', 'Enter an income source.');
      addIncome({ amount: val, source: incomeSource.trim() });
      setIncomeAmount('');
      setIncomeSource('');
      showAlert('Added!', `Income of ${formatCurrency(val)} recorded.`);
    });
  };

  const handleSetLimit = () => {
    requireAuth(() => {
      const val = parseFloat(inputLimit);
      if (isNaN(val) || val <= 0) return showAlert('Invalid', 'Enter a valid budget.');
      
      setBudgetLimit(val, {
        frequency: freq,
        day: day,
        month: month,
        date: freq === 'specific' ? dateStr : null
      });
      
      setInputLimit('');
      showAlert('Budget Updated', `Reset frequency set to ${freq}.`);
    });
  };

  const recentExpenses = expenses.slice(0, 5);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView style={styles.safe}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.headerRow}>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.header}>CentSible</Text>
                <Sparkles size={24} color="#4CAF50" />
              </View>
              <Text style={styles.sub}>
                {isGuest ? 'Browsing as Guest' : `Hello, ${user?.username}`}
              </Text>
            </View>
            <TouchableOpacity style={styles.avatarBadge} onPress={handleAvatarPress}>
              {user?.profile_picture ? (
                <Image source={{ uri: user.profile_picture }} style={styles.avatarMiniImage} />
              ) : (
                <UserIcon size={24} color="#4CAF50" />
              )}
            </TouchableOpacity>
          </View>

          {isGuest && (
            <TouchableOpacity style={styles.guestBanner} onPress={() => setAuthModalVisible(true)}>
              <Text style={styles.guestBannerText}>Guest mode. Login to save!</Text>
            </TouchableOpacity>
          )}

          {isOverLimit && (
            <View style={[styles.banner, { backgroundColor: '#FFEBEE', borderColor: '#FFCDD2' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <AlertTriangle size={18} color="#C62828" />
                <Text style={[styles.bannerText, { color: '#C62828' }]}>Budget exceeded!</Text>
              </View>
            </View>
          )}

          <BudgetCard
            allowance={getTotalIncome()}
            totalSpent={getTotalExpenses()}
            budgetLimit={budgetLimit}
            spentPercentage={spentPercentage}
          />

          {/* Income Logger */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Banknote size={20} color="#4CAF50" style={{ marginRight: 8 }} />
              <Text style={styles.cardTitle}>Add Income</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Source (e.g. Allowance)"
              placeholderTextColor="#BDBDBD"
              value={incomeSource}
              onChangeText={setIncomeSource}
            />
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Amount (₱)"
                placeholderTextColor="#BDBDBD"
                keyboardType="numeric"
                value={incomeAmount}
                onChangeText={setIncomeAmount}
              />
              <TouchableOpacity style={styles.btn} onPress={handleAddIncome}>
                <Text style={styles.btnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Dynamic Budget Reset UI */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Target size={20} color="#4CAF50" style={{ marginRight: 8 }} />
              <Text style={styles.cardTitle}>Budget & Reset Plan</Text>
            </View>
            
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="Budget Limit (₱)"
                placeholderTextColor="#BDBDBD"
                keyboardType="numeric"
                value={inputLimit}
                onChangeText={setInputLimit}
              />
              <TouchableOpacity style={styles.btn} onPress={handleSetLimit}>
                <Text style={styles.btnText}>Update</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.smallTitle}>Frequency</Text>
            <View style={styles.freqRow}>
              {['weekly', 'monthly', 'yearly', 'specific'].map(f => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setFreq(f)}
                  style={[styles.freqBtn, freq === f && styles.freqBtnActive]}
                >
                  <Text style={[styles.freqBtnText, freq === f && styles.freqBtnTextActive]}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {freq === 'weekly' && (
              <>
                <Text style={styles.smallTitle}>Reset Day</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                  {DAYS.map((d, idx) => (
                    <TouchableOpacity key={d} onPress={() => setDay(idx)} style={[styles.pickerBtn, day === idx && styles.pickerBtnActive]}>
                      <Text style={[styles.pickerText, day === idx && styles.pickerTextActive]}>{d.substring(0, 3)}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            {freq === 'monthly' && (
              <>
                <Text style={styles.smallTitle}>Day of Month</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map(num => (
                    <TouchableOpacity key={num} onPress={() => setDay(num)} style={[styles.pickerBtn, day === num && styles.pickerBtnActive]}>
                      <Text style={[styles.pickerText, day === num && styles.pickerTextActive]}>{num}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            {freq === 'yearly' && (
              <>
                <Text style={styles.smallTitle}>Month</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                  {MONTHS.map((m, idx) => (
                    <TouchableOpacity key={m} onPress={() => setMonth(idx + 1)} style={[styles.pickerBtn, month === idx + 1 && styles.pickerBtnActive]}>
                      <Text style={[styles.pickerText, month === idx + 1 && styles.pickerTextActive]}>{m.substring(0, 3)}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <Text style={styles.smallTitle}>Day</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map(num => (
                    <TouchableOpacity key={num} onPress={() => setDay(num)} style={[styles.pickerBtn, day === num && styles.pickerBtnActive]}>
                      <Text style={[styles.pickerText, day === num && styles.pickerTextActive]}>{num}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            {freq === 'specific' && (
              <>
                <Text style={styles.smallTitle}>Specific Date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={dateStr}
                  onChangeText={setDateStr}
                  placeholder="e.g. 2025-12-25"
                  placeholderTextColor="#BDBDBD"
                />
              </>
            )}
          </View>

          {recentExpenses.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <History size={20} color="#4CAF50" style={{ marginRight: 8 }} />
                <Text style={styles.cardTitle}>Recent Expenses</Text>
              </View>
              {recentExpenses.map(exp => (
                <ExpenseItem key={exp.id} expense={exp} onDelete={deleteExpense} />
              ))}
            </View>
          )}

        </ScrollView>
      </SafeAreaView>

      <AuthModal visible={authModalVisible} onClose={() => setAuthModalVisible(false)} onLogin={() => { setAuthModalVisible(false); navigation.navigate('Login'); }} onRegister={() => { setAuthModalVisible(false); navigation.navigate('Register'); }} />
      <ProfileModal visible={profileModalVisible} onClose={() => setProfileModalVisible(false)} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F8F1' },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  header: { color: '#1B5E20', fontSize: 26, fontWeight: '900' },
  sub: { color: '#81C784', fontSize: 13, fontWeight: '500' },
  avatarBadge: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#C8E6C9', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarMiniImage: { width: '100%', height: '100%' },
  avatarText: { fontSize: 20 },
  guestBanner: { backgroundColor: '#FFF8E1', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#FFE082' },
  guestBannerText: { color: '#E65100', fontSize: 13, fontWeight: '600', textAlign: 'center' },
  banner: { borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1 },
  bannerText: { fontWeight: '700', textAlign: 'center', fontSize: 13 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 16, elevation: 3 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cardIcon: { fontSize: 18, marginRight: 8 },
  cardTitle: { color: '#1B5E20', fontSize: 15, fontWeight: '800' },
  input: { backgroundColor: '#F5F5F5', borderRadius: 12, padding: 11, color: '#212121', fontSize: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E8E8E8' },
  inputRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 12 },
  btn: { backgroundColor: '#4CAF50', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 11 },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  smallTitle: { color: '#9E9E9E', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginTop: 12, marginBottom: 8, marginLeft: 2 },
  freqRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 4 },
  freqBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F5F5F5', borderWidth: 1, borderColor: '#EEEEEE' },
  freqBtnActive: { backgroundColor: '#E8F5E9', borderColor: '#4CAF50' },
  freqBtnText: { fontSize: 12, fontWeight: '600', color: '#757575' },
  freqBtnTextActive: { color: '#2E7D32' },
  pickerScroll: { flexDirection: 'row', marginBottom: 4 },
  pickerBtn: { width: 44, height: 40, borderRadius: 10, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center', marginRight: 8, borderWidth: 1, borderColor: '#EEEEEE' },
  pickerBtnActive: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  pickerText: { fontSize: 12, fontWeight: '700', color: '#757575' },
  pickerTextActive: { color: '#FFFFFF' },
});