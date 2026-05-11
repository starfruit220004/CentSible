import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashboardScreen } from '../screens/DashboardScreen';
import { AddExpenseScreen } from '../screens/AddExpenseScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { GoalsScreen } from '../screens/GoalsScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { VerifyOTPScreen } from '../screens/VerifyOTPScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';
import { useAuth } from '../context/AuthContext';

import { Home, Plus, ClipboardList, Target } from 'lucide-react-native';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type TabIconProps = { Icon: any; focused: boolean };

const TabIcon = ({ Icon, focused }: TabIconProps) => (
  <View style={[tabStyles.iconWrap, focused && tabStyles.iconWrapActive]}>
    <Icon size={20} color={focused ? '#2E7D32' : '#BDBDBD'} />
  </View>
);

const MainTabs = () => {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#F0F0F0',
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 8,
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -3 },
          elevation: 10,
        },
        tabBarActiveTintColor: '#2E7D32',
        tabBarInactiveTintColor: '#BDBDBD',
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
      }}
    >
      <Tab.Screen
        name="Dashboard" component={DashboardScreen}
        options={{ tabBarLabel: 'Home', tabBarIcon: ({ focused }) => <TabIcon Icon={Home} focused={focused} /> }}
      />
      <Tab.Screen
        name="AddExpense" component={AddExpenseScreen}
        options={{ tabBarLabel: 'Add', tabBarIcon: ({ focused }) => <TabIcon Icon={Plus} focused={focused} /> }}
      />
      <Tab.Screen
        name="History" component={HistoryScreen}
        options={{ tabBarLabel: 'History', tabBarIcon: ({ focused }) => <TabIcon Icon={ClipboardList} focused={focused} /> }}
      />
      <Tab.Screen
        name="Goals" component={GoalsScreen}
        options={{ tabBarLabel: 'Goals', tabBarIcon: ({ focused }) => <TabIcon Icon={Target} focused={focused} /> }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { isAuthenticated, isGuest } = useAuth();
  const showMain = isAuthenticated || isGuest;

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={isAuthenticated ? 'auth' : isGuest ? 'guest' : 'out'}
        screenOptions={{ headerShown: false }}
      >
        {showMain ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            {/* Allow guests to navigate to auth screens */}
            {isGuest && (
              <>
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="Register" component={RegisterScreen} />
                <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
                <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
              </>
            )}
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const tabStyles = StyleSheet.create({
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  iconWrapActive: { backgroundColor: '#E8F5E9' },
  emoji: { fontSize: 20 },
});