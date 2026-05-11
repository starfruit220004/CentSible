import React from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, Pressable, Animated,
} from 'react-native';
import { useAlert } from '../context/AlertContext';
import { AlertCircle, CheckCircle, Info, TriangleAlert } from 'lucide-react-native';

export const CustomAlert = () => {
  const { alertConfig, hideAlert } = useAlert();

  if (!alertConfig) return null;

  const { title, message, buttons } = alertConfig;

  // Determine icon based on title/message keywords
  const getIcon = () => {
    const t = title.toLowerCase();
    const m = message.toLowerCase();
    if (t.includes('success') || t.includes('saved') || t.includes('added') || m.includes('success')) {
      return <CheckCircle size={40} color="#4CAF50" />;
    }
    if (t.includes('error') || t.includes('failed') || t.includes('invalid')) {
      return <TriangleAlert size={40} color="#E53935" />;
    }
    if (t.includes('warning') || t.includes('exceeded') || t.includes('limit')) {
      return <AlertCircle size={40} color="#FF9800" />;
    }
    return <Info size={40} color="#4CAF50" />;
  };

  const handleButtonPress = (onPress?: () => void) => {
    hideAlert();
    if (onPress) {
      // Delay slightly to allow modal to close smoothly
      setTimeout(onPress, 100);
    }
  };

  const defaultButtons = [{ text: 'OK', onPress: () => {} }];
  const displayButtons = buttons && buttons.length > 0 ? buttons : defaultButtons;

  return (
    <Modal visible={!!alertConfig} transparent animationType="fade">
      <View style={styles.backdrop}>
        <Animated.View style={styles.container}>
          <View style={styles.iconContainer}>
            {getIcon()}
          </View>
          
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonContainer}>
            {displayButtons.map((btn, index) => {
              const isDestructive = btn.style === 'destructive';
              const isCancel = btn.style === 'cancel';
              
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.button,
                    isDestructive && styles.buttonDestructive,
                    isCancel && styles.buttonCancel,
                    displayButtons.length > 2 && styles.buttonFullWidth
                  ]}
                  onPress={() => handleButtonPress(btn.onPress)}
                >
                  <Text style={[
                    styles.buttonText,
                    isDestructive && styles.buttonTextDestructive,
                    isCancel && styles.buttonTextCancel
                  ]}>
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  iconContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1B5E20',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: '#616161',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
  },
  button: {
    flex: 1,
    minWidth: 100,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonFullWidth: {
    width: '100%',
    flex: 0,
  },
  buttonDestructive: {
    backgroundColor: '#FFEBEE',
  },
  buttonCancel: {
    backgroundColor: '#F5F5F5',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonTextDestructive: {
    color: '#C62828',
  },
  buttonTextCancel: {
    color: '#757575',
  },
});
