// src/components/BudgetCard.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { 
  Wallet, Banknote, Receipt, Target, CreditCard 
} from 'lucide-react-native';
import { formatCurrency } from '../utils/formatCurrency';

interface Props {
  allowance: number;
  totalSpent: number;
  budgetLimit: number;
  spentPercentage: number;
}

export const BudgetCard: React.FC<Props> = ({
  allowance, totalSpent, budgetLimit, spentPercentage,
}) => {
  const limitPct   = budgetLimit > 0 ? Math.min((totalSpent / budgetLimit) * 100, 100) : 0;
  const isWarning  = limitPct >= 80;
  const isOver     = limitPct >= 100;
  const arcColor   = isOver ? '#E53935' : isWarning ? '#FF9800' : '#4CAF50';

  const radius          = 46;
  const circumference   = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (limitPct / 100) * circumference;

  const limitRemaining  = budgetLimit > 0 ? budgetLimit - totalSpent : null;
  const cashRemaining   = allowance - totalSpent;

  const statusLabel = isOver ? 'Over limit!' : isWarning ? 'Almost at limit!' : budgetLimit > 0 ? 'On track' : 'No limit set';
  const statusBg    = isOver ? '#FFEBEE' : isWarning ? '#FFF3E0' : '#E8F5E9';
  const statusColor = isOver ? '#C62828' : isWarning ? '#E65100' : '#2E7D32';

  return (
    <View style={styles.card}>
      {/* ── Title ── */}
      <View style={styles.titleRow}>
        <Text style={styles.title}>My Budget</Text>
        <Wallet size={20} color="#1B5E20" />
      </View>

      {/* ── Donut row ── */}
      <View style={styles.donutRow}>

        {/* Left stat */}
        <View style={styles.sideStat}>
          <Banknote size={20} color="#4CAF50" style={{ marginBottom: 4 }} />
          <Text style={styles.sideValue} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(allowance)}
          </Text>
          <Text style={styles.sideLabel}>Total{'\n'}Income</Text>
        </View>

        {/* Donut */}
        <View style={styles.donutContainer}>
          <Svg width={110} height={110} viewBox="0 0 110 110">
            <Circle cx="55" cy="55" r={radius} fill="none" stroke="#F0F0F0" strokeWidth="12" />
            {budgetLimit > 0 && (
              <Circle
                cx="55" cy="55" r={radius}
                fill="none"
                stroke={arcColor}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                rotation="-90"
                origin="55, 55"
              />
            )}
          </Svg>
          <View style={styles.donutInner}>
            {budgetLimit > 0 ? (
              <>
                <Text style={[styles.donutPct, { color: arcColor }]}>
                  {limitPct.toFixed(0)}%
                </Text>
                <Text style={styles.donutSub}>of limit</Text>
              </>
            ) : (
              <Text style={styles.donutNone}>{'Set\nlimit'}</Text>
            )}
          </View>
        </View>

        {/* Right stat */}
        <View style={styles.sideStat}>
          <Receipt size={20} color="#E53935" style={{ marginBottom: 4 }} />
          <Text style={[styles.sideValue, { color: '#E53935' }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(totalSpent)}
          </Text>
          <Text style={styles.sideLabel}>Total{'\n'}Spent</Text>
        </View>

      </View>

      {/* ── Status pill ── */}
      <View style={[styles.statusPill, { backgroundColor: statusBg }]}>
        <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
      </View>

      {/* ── Info rows ── */}
      <View style={styles.infoBlock}>

        <View style={styles.infoRow}>
          <Target size={18} color="#1565C0" style={{ marginRight: 10 }} />
          <View style={styles.infoTextGroup}>
            <Text style={styles.infoTitle}>Budget limit</Text>
            <Text style={styles.infoSubtitle}>your spending cap</Text>
          </View>
          <Text style={[styles.infoValue, { color: '#1565C0' }]} numberOfLines={1}>
            {budgetLimit > 0 ? formatCurrency(budgetLimit) : '—  not set'}
          </Text>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <CreditCard size={18} color="#4CAF50" style={{ marginRight: 10 }} />
          <View style={styles.infoTextGroup}>
            <Text style={styles.infoTitle}>Left to spend</Text>
            <Text style={styles.infoSubtitle}>before hitting limit</Text>
          </View>
          <Text
            style={[
              styles.infoValue,
              { color: limitRemaining !== null && limitRemaining < 0 ? '#E53935' : '#4CAF50' },
            ]}
            numberOfLines={1}
          >
            {limitRemaining !== null ? formatCurrency(Math.max(limitRemaining, 0)) : '—'}
          </Text>
        </View>

        <View style={styles.infoDivider} />

        <View style={styles.infoRow}>
          <Wallet size={18} color="#757575" style={{ marginRight: 10 }} />
          <View style={styles.infoTextGroup}>
            <Text style={styles.infoTitle}>Cash remaining</Text>
            <Text style={styles.infoSubtitle}>income − spent</Text>
          </View>
          <Text
            style={[styles.infoValue, { color: cashRemaining < 0 ? '#E53935' : '#2E7D32' }]}
            numberOfLines={1}
          >
            {formatCurrency(cashRemaining)}
          </Text>
        </View>

      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 4,
    // Web compatible shadow
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.07)',
    // React Native shadows (for mobile)
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1B5E20',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  // ── Donut row ──
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sideStat: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  sideEmoji: {
    fontSize: 20,
    marginBottom: 6,
  },
  sideValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1A1A1A',
    marginBottom: 4,
    textAlign: 'center',
  },
  sideLabel: {
    fontSize: 10,
    color: '#9E9E9E',
    textAlign: 'center',
    lineHeight: 14,
  },
  donutContainer: {
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  donutInner: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutPct: {
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 24,
  },
  donutSub: {
    fontSize: 9,
    color: '#9E9E9E',
    fontWeight: '600',
    textAlign: 'center',
  },
  donutNone: {
    fontSize: 10,
    color: '#BDBDBD',
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14,
  },

  // ── Status pill ──
  statusPill: {
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignSelf: 'center',
    marginBottom: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },

  // ── Info block ──
  infoBlock: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    backgroundColor: '#FAFAFA',
    marginBottom: 10,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginHorizontal: 14,
  },
  infoEmoji: {
    fontSize: 18,
    width: 26,
    textAlign: 'center',
    flexShrink: 0,
  },
  infoTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#424242',
  },
  infoSubtitle: {
    fontSize: 10,
    color: '#BDBDBD',
    marginTop: 1,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '800',
    flexShrink: 0,
    marginLeft: 8,
  },
});