import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../constants/config';
import { useAlert } from '../context/AlertContext';

import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react-native';

export const ResetPasswordScreen = ({ navigation, route }: any) => {
  const { email, code } = route.params;
  const { showAlert } = useAlert();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!newPassword.trim() || !confirmPassword.trim())
      return showAlert('Missing Info', 'Please fill in all fields.');
    if (newPassword.length < 6)
      return showAlert('Weak Password', 'Password must be at least 6 characters.');
    if (newPassword !== confirmPassword)
      return showAlert('Mismatch', 'Passwords do not match.');

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/auth/reset-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) return showAlert('Error', data.error || 'Reset failed.');
      showAlert('Success!', 'Your password has been reset. You can now login.', [
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (e: any) {
      showAlert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>

          {/* Back button */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.iconWrap}>
            <Lock size={44} color="#4CAF50" />
          </View>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.sub}>Enter your new password below.</Text>

          {/* New Password */}
          <View style={styles.field}>
            <Text style={styles.label}>New Password</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="At least 6 characters"
                placeholderTextColor="#BDBDBD"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNew}
              />
              <TouchableOpacity onPress={() => setShowNew(!showNew)} style={styles.eyeBtn}>
                {showNew ? <Eye size={20} color="#BDBDBD" /> : <EyeOff size={20} color="#BDBDBD" />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Re-enter your password"
                placeholderTextColor="#BDBDBD"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirm}
              />
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
                {showConfirm ? <Eye size={20} color="#BDBDBD" /> : <EyeOff size={20} color="#BDBDBD" />}
              </TouchableOpacity>
            </View>
          </View>

          {/* Reset Button */}
          <TouchableOpacity
            style={styles.btn}
            onPress={handleReset}
            disabled={loading}
          >
            <Text style={styles.btnText}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F8F1' },
  content: { padding: 24, alignItems: 'center' },
  backBtn: { alignSelf: 'flex-start', marginTop: 8, marginBottom: 16 },
  backText: { color: '#4CAF50', fontSize: 14, fontWeight: '700' },
  iconWrap: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#E8F5E9', alignItems: 'center',
    justifyContent: 'center', marginBottom: 20,
  },
  iconText: { fontSize: 44 },
  title: { color: '#1B5E20', fontSize: 28, fontWeight: '900', marginBottom: 6 },
  sub: {
    color: '#81C784', fontSize: 13, marginBottom: 32,
    textAlign: 'center', lineHeight: 20,
  },
  field: { width: '100%', marginBottom: 18 },
  label: {
    color: '#388E3C', fontSize: 12, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 14,
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  input: {
    flex: 1, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#212121',
  },
  eyeBtn: { paddingHorizontal: 16 },
  eyeText: { fontSize: 18 },
  btn: {
    backgroundColor: '#4CAF50', borderRadius: 16,
    paddingVertical: 16, width: '100%',
    alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  btnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 17 },
});