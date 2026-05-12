import React from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, Pressable,
} from 'react-native';

import { Lock } from 'lucide-react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  onLogin: () => void;
  onRegister: () => void;
}

export const AuthModal = ({ visible, onClose, onLogin, onRegister }: Props) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>

          {/* Icon */}
          <View style={styles.iconWrap}>
            <Lock size={36} color="#4CAF50" />
          </View>
          {/* Title */}
          <Text style={styles.title}>Login Required</Text>
          <Text style={styles.subtitle}>
            Save your budget data and access it anywhere. Sign up — it's free!
          </Text>

          {/* Buttons */}
          <TouchableOpacity style={styles.loginBtn} onPress={onLogin}>
            <Text style={styles.loginText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerBtn} onPress={onRegister}>
            <Text style={styles.registerText}>Sign Up</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={styles.laterBtn}>
            <Text style={styles.laterText}>Maybe Later</Text>
          </TouchableOpacity>

        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 28,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  iconWrap: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  icon: { fontSize: 36 },
  title: {
    color: '#1B5E20', fontSize: 22, fontWeight: '900',
    marginBottom: 10, textAlign: 'center',
  },
  subtitle: {
    color: '#616161',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 26,
    maxWidth: 310,
  },
  loginBtn: {
    backgroundColor: '#4CAF50', borderRadius: 14,
    paddingVertical: 14, width: '100%',
    alignItems: 'center', marginBottom: 10,
  },
  loginText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16 },
  registerBtn: {
    backgroundColor: '#EEF7EE',
    borderRadius: 16,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  registerText: { color: '#2E7D32', fontWeight: '800', fontSize: 16 },
  laterBtn: { paddingVertical: 10 },
  laterText: { color: '#757575', fontSize: 14, fontWeight: '700' },
});