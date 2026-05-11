import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { BudgetProvider } from './src/context/BudgetContext';
import { AlertProvider } from './src/context/AlertContext';
import { CustomAlert } from './src/components/CustomAlert';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AlertProvider>
        <AuthProvider>
          <BudgetProvider>
            <StatusBar style="light" />
            <AppNavigator />
            <CustomAlert />
          </BudgetProvider>
        </AuthProvider>
      </AlertProvider>
    </SafeAreaProvider>
  );
}