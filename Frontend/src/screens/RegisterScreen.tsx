import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';

import { Sprout, Eye, EyeOff } from 'lucide-react-native';

export const RegisterScreen = ({ navigation }: any) => {
  const { register, continueAsGuest, isGuest } = useAuth();
  const { showAlert } = useAlert();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validatePassword = (pass: string) => {
    const hasUpper = /[A-Z]/.test(pass);
    const hasLower = /[a-z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    const hasLength = pass.length >= 8;

    if (!hasLength) return 'Password must be at least 8 characters.';
    if (!hasUpper) return 'Password must have at least 1 uppercase letter.';
    if (!hasLower) return 'Password must have at least 1 lowercase letter.';
    if (!hasNumber) return 'Password must have at least 1 number.';
    if (!hasSpecial) return 'Password must have at least 1 special character.';
    return null;
  };

  const handleRegister = async () => {
    if (!username.trim() || !password.trim())
      return showAlert('Missing Info', 'Please enter username and password.');
    
    const passError = validatePassword(password);
    if (passError) return showAlert('Weak Password', passError);

    try {
      setLoading(true);
      await register(username.trim(), email.trim(), password);
      // No navigation.replace needed — AppNavigator switches automatically
    } catch (e: any) {
      showAlert('Registration Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleContinueAsGuest = () => {
    if (isGuest) {
      navigation.navigate('Main');
    } else {
      continueAsGuest();
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.iconWrap}>
            <Sprout size={44} color="#4CAF50" />
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.sub}>Start tracking your budget today</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              placeholder="Choose a username"
              placeholderTextColor="#BDBDBD"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#BDBDBD"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, { flex: 1, borderWidth: 0 }]}
                placeholder="At least 8 characters"
                placeholderTextColor="#BDBDBD"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                {showPassword ? <Eye size={20} color="#BDBDBD" /> : <EyeOff size={20} color="#BDBDBD" />}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
            <Text style={styles.btnText}>{loading ? 'Creating account...' : 'Sign Up'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkBtn}>
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkBold}>Login</Text>
            </Text>
          </TouchableOpacity>

          {/* Continue as Guest — calls continueAsGuest(), navigator switches automatically */}
          <TouchableOpacity onPress={handleContinueAsGuest} style={styles.guestBtn}>
            <Text style={styles.guestText}>Continue as Guest</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F8F1' },
  content: { padding: 24, alignItems: 'center' },
  iconWrap: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#E8F5E9', alignItems: 'center',
    justifyContent: 'center', marginTop: 40, marginBottom: 20,
  },
  iconText: { fontSize: 44 },
  title: { color: '#1B5E20', fontSize: 28, fontWeight: '900', marginBottom: 6 },
  sub: { color: '#81C784', fontSize: 13, marginBottom: 32 },
  field: { width: '100%', marginBottom: 18 },
  label: {
    color: '#388E3C', fontSize: 12, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: '#212121',
    borderWidth: 1.5, borderColor: '#E0E0E0',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  eyeBtn: { paddingHorizontal: 16 },
  eyeText: { fontSize: 18 },
  btn: {
    backgroundColor: '#4CAF50', borderRadius: 16,
    paddingVertical: 16, width: '100%',
    alignItems: 'center', marginTop: 8, marginBottom: 16,
  },
  btnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 17 },
  linkBtn: { marginBottom: 16 },
  linkText: { color: '#9E9E9E', fontSize: 13 },
  linkBold: { color: '#4CAF50', fontWeight: '800' },
  guestBtn: { paddingVertical: 8 },
  guestText: { color: '#BDBDBD', fontSize: 13, fontWeight: '600' },
});