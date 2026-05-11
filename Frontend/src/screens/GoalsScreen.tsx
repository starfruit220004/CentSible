import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useBudget } from '../hooks/useBudget';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { AuthModal } from '../components/AuthModal';
import { ProgressBar } from '../components/ProgressBar';
import { formatCurrency } from '../utils/formatCurrency';

import { 
  Target, Lock, Wallet, Sprout, Trophy, PartyPopper, CheckCircle 
} from 'lucide-react-native';

export const GoalsScreen = () => {
  const navigation = useNavigation<any>();
  const { isGuest } = useAuth();
  const { goals, addGoal, updateGoalSavings } = useBudget();
  const { showAlert } = useAlert();

  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [addAmount, setAddAmount] = useState<Record<string, string>>({});
  const [authModalVisible, setAuthModalVisible] = useState(false);

  const handleAddGoal = () => {
    // If guest, show auth modal
    if (isGuest) {
      setAuthModalVisible(true);
      return;
    }
    if (!title.trim()) return showAlert('Missing', 'Enter a goal title.');
    const val = parseFloat(target);
    if (isNaN(val) || val <= 0) return showAlert('Invalid', 'Enter a valid target amount.');
    addGoal({ title: title.trim(), targetAmount: val, savedAmount: 0 });
    setTitle('');
    setTarget('');
    showAlert('Goal Added', `"${title}" goal created.`);
  };

  const handleAddSavings = (id: string) => {
    // If guest, show auth modal
    if (isGuest) {
      setAuthModalVisible(true);
      return;
    }
    const val = parseFloat(addAmount[id] || '0');
    if (isNaN(val) || val <= 0) return showAlert('Invalid', 'Enter a valid amount to add.');
    updateGoalSavings(id, val);
    setAddAmount(prev => ({ ...prev, [id]: '' }));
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <Text style={styles.header}>Savings Goals</Text>
            <Target size={26} color="#1B5E20" />
          </View>
          <Text style={styles.sub}>Save towards what matters</Text>

          {/* Guest Banner */}
          {isGuest && (
            <TouchableOpacity
              style={styles.guestBanner}
              onPress={() => setAuthModalVisible(true)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Lock size={16} color="#E65100" />
                <Text style={styles.guestBannerText}>
                  Login to create and track your savings goals
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Create Goal Form */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Target size={20} color="#1B5E20" style={{ marginRight: 8 }} />
              <Text style={styles.cardTitle}>New Goal</Text>
            </View>
            <View style={styles.inputWrapper}>
              <Target size={18} color="#BDBDBD" style={{ marginRight: 10 }} />
              <TextInput
                style={styles.input}
                placeholder="Goal title (e.g. New Phone)"
                placeholderTextColor="#BDBDBD"
                value={title}
                onChangeText={setTitle}
              />
            </View>
            <View style={styles.inputWrapper}>
              <Wallet size={18} color="#BDBDBD" style={{ marginRight: 10 }} />
              <TextInput
                style={styles.input}
                placeholder="Target amount (₱)"
                placeholderTextColor="#BDBDBD"
                keyboardType="numeric"
                value={target}
                onChangeText={setTarget}
              />
            </View>
            <TouchableOpacity style={styles.btn} onPress={handleAddGoal} activeOpacity={0.85}>
              <Text style={styles.btnText}>Create Goal</Text>
            </TouchableOpacity>
          </View>

          {/* Goals List or Empty State */}
          {goals.length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIllustration}>
                <Sprout size={60} color="#4CAF50" />
              </View>
              <Text style={styles.emptyText}>No goals yet</Text>
              <Text style={styles.emptyHint}>
                {isGuest ? 'Login to create savings goals!' : 'Create a savings goal above!'}
              </Text>
            </View>
          ) : (
            goals.map(goal => {
              const pct = goal.targetAmount > 0
                ? (goal.savedAmount / goal.targetAmount) * 100
                : 0;
              const remaining = goal.targetAmount - goal.savedAmount;
              const isAchieved = remaining <= 0;

              return (
                <View key={goal.id} style={[styles.goalCard, isAchieved && styles.goalCardAchieved]}>
                  {isAchieved && (
                    <View style={styles.achievedBadge}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Trophy size={14} color="#2E7D32" />
                        <Text style={styles.achievedBadgeText}>Achieved!</Text>
                      </View>
                    </View>
                  )}
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                  <View style={styles.goalStats}>
                    <Text style={styles.savedText}>{formatCurrency(goal.savedAmount)}</Text>
                    <Text style={styles.goalSep}> / </Text>
                    <Text style={styles.targetText}>{formatCurrency(goal.targetAmount)}</Text>
                  </View>
                  <ProgressBar percentage={pct} color="#4CAF50" />
                  {!isAchieved ? (
                    <Text style={styles.remaining}>{formatCurrency(remaining)} more to go</Text>
                  ) : null}
                  {!isAchieved ? (
                    <View style={styles.addRow}>
                      <TextInput
                        style={styles.smallInput}
                        placeholder="Add ₱"
                        placeholderTextColor="#BDBDBD"
                        keyboardType="numeric"
                        value={addAmount[goal.id] || ''}
                        onChangeText={val =>
                          setAddAmount(prev => ({ ...prev, [goal.id]: val }))
                        }
                      />
                      <TouchableOpacity
                        style={styles.smallBtn}
                        onPress={() => handleAddSavings(goal.id)}
                      >
                        <Text style={styles.smallBtnText}>Save</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>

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

  header: { color: '#1B5E20', fontSize: 26, fontWeight: '900', marginBottom: 4 },
  sub: { color: '#81C784', fontSize: 13, fontWeight: '500', marginBottom: 16 },

  guestBanner: {
    backgroundColor: '#FFF8E1', borderRadius: 12,
    padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FFE082',
  },
  guestBannerText: { color: '#E65100', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 20,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cardIcon: { fontSize: 18, marginRight: 8 },
  cardTitle: { color: '#1B5E20', fontSize: 15, fontWeight: '800' },

  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F5F5F5', borderRadius: 14,
    paddingHorizontal: 14, marginBottom: 10,
    borderWidth: 1, borderColor: '#EEEEEE',
  },
  inputIcon: { fontSize: 16, marginRight: 10 },
  input: { flex: 1, color: '#212121', fontSize: 14, paddingVertical: 12 },
  btn: {
    backgroundColor: '#4CAF50', borderRadius: 14,
    paddingVertical: 15, alignItems: 'center', marginTop: 4,
    shadowColor: '#4CAF50', shadowOpacity: 0.35,
    shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5,
  },
  btnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16 },

  empty: { alignItems: 'center', paddingVertical: 30, gap: 10 },
  emptyIllustration: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  emptyText: { color: '#424242', fontSize: 18, fontWeight: '700' },
  emptyHint: { color: '#BDBDBD', fontSize: 13 },

  goalCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  goalCardAchieved: { borderWidth: 2, borderColor: '#4CAF50' },
  achievedBadge: {
    backgroundColor: '#E8F5E9', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
    alignSelf: 'flex-start', marginBottom: 8,
  },
  achievedBadgeText: { color: '#2E7D32', fontSize: 12, fontWeight: '800' },
  goalTitle: { color: '#1A1A1A', fontSize: 16, fontWeight: '800', marginBottom: 8 },
  goalStats: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 },
  savedText: { color: '#4CAF50', fontSize: 20, fontWeight: '900' },
  goalSep: { color: '#BDBDBD', fontSize: 14 },
  targetText: { color: '#9E9E9E', fontSize: 14, fontWeight: '600' },
  remaining: { color: '#BDBDBD', fontSize: 12, marginTop: 8 },

  addRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  smallInput: {
    flex: 1, backgroundColor: '#F5F5F5', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10,
    color: '#212121', fontSize: 14, borderWidth: 1, borderColor: '#EEEEEE',
  },
  smallBtn: {
    backgroundColor: '#4CAF50', borderRadius: 10,
    paddingHorizontal: 20, justifyContent: 'center',
  },
  smallBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});