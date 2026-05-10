// src/components/ProgressBar.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  percentage: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<Props> = ({
  percentage,
  color = '#4CAF50',
  height = 10,
  showLabel = true,
}) => {
  const clamped = Math.min(Math.max(percentage, 0), 100);
  const isWarning = clamped >= 80;
  const barColor = isWarning ? '#E53935' : color;

  return (
    <View>
      {showLabel && (
        <Text style={[styles.label, { color: barColor }]}>
          {clamped.toFixed(0)}% used
        </Text>
      )}
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            { width: `${clamped}%` as any, backgroundColor: barColor, height },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    backgroundColor: '#E8F5E9',
    borderRadius: 999,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    borderRadius: 999,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
});