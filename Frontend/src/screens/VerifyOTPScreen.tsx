import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../constants/config';
import { useAlert } from '../context/AlertContext';

import { Mail } from 'lucide-react-native';

export const VerifyOTPScreen = ({ navigation, route }: any) => {
  const { email } = route.params;
  const { showAlert } = useAlert();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!otp.trim() || otp.length < 6)
      return showAlert('Invalid OTP', 'Please enter the 6-digit OTP sent to your email.');

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/auth/verify-otp/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) return showAlert('Error', data.error || 'Invalid OTP.');
      // Go to reset password screen, pass email and otp
      navigation.navigate('ResetPassword', { email, code: otp.trim() });
    } catch (e: any) {
      showAlert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await fetch(`${API_URL}/auth/forgot-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      showAlert('OTP Resent', 'A new OTP has been sent to your email.');
    } catch {
      showAlert('Error', 'Could not resend OTP. Please try again.');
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
            <Mail size={44} color="#4CAF50" />
          </View>
          <Text style={styles.title}>Check Your Email</Text>
          <Text style={styles.sub}>
            We sent a 6-digit OTP to{'\n'}
            <Text style={styles.emailHighlight}>{email}</Text>
          </Text>

          {/* OTP Input */}
          <View style={styles.field}>
            <Text style={styles.label}>OTP Code</Text>
            <TextInput
              style={styles.otpInput}
              placeholder="Enter 6-digit OTP"
              placeholderTextColor="#BDBDBD"
              value={otp}
              onChangeText={setOtp}
              keyboardType="numeric"
              maxLength={6}
            />
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            style={styles.btn}
            onPress={handleVerify}
            disabled={loading}
          >
            <Text style={styles.btnText}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </Text>
          </TouchableOpacity>

          {/* Resend OTP */}
          <TouchableOpacity onPress={handleResend} style={styles.linkBtn}>
            <Text style={styles.linkText}>
              Didn't receive it? <Text style={styles.linkBold}>Resend OTP</Text>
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
  emailHighlight: { color: '#2E7D32', fontWeight: '800' },
  field: { width: '100%', marginBottom: 18 },
  label: {
    color: '#388E3C', fontSize: 12, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8,
  },
  otpInput: {
    backgroundColor: '#FFFFFF', borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 18,
    fontSize: 24, color: '#212121', fontWeight: '800',
    borderWidth: 1.5, borderColor: '#C8E6C9',
    width: '100%', textAlign: 'center', letterSpacing: 8,
  },
  btn: {
    backgroundColor: '#4CAF50', borderRadius: 16,
    paddingVertical: 16, width: '100%',
    alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  btnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 17 },
  linkBtn: { marginBottom: 16 },
  linkText: { color: '#9E9E9E', fontSize: 13 },
  linkBold: { color: '#4CAF50', fontWeight: '800' },
});