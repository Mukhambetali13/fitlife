import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { colors } from '../theme';

// Screens
import LoginScreen       from '../screens/auth/LoginScreen';
import RegisterScreen    from '../screens/auth/RegisterScreen';
import OnboardingScreen  from '../screens/onboarding/OnboardingScreen';
import DashboardScreen   from '../screens/main/DashboardScreen';
import ScheduleScreen    from '../screens/main/ScheduleScreen';
import WorkoutsScreen    from '../screens/main/WorkoutsScreen';
import ProgressScreen    from '../screens/main/ProgressScreen';
import ProfileScreen     from '../screens/main/ProfileScreen';

export type RootStackParamList = {
  Auth:       undefined;
  Onboarding: undefined;
  Main:       undefined;
};

export type AuthStackParamList = {
  Login:    undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Schedule:  undefined;
  Workouts:  undefined;
  Progress:  undefined;
  Profile:   undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab   = createBottomTabNavigator<MainTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login"    component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Dashboard: '⊙',
    Schedule:  '◷',
    Workouts:  '◈',
    Progress:  '◉',
    Profile:   '◎',
  };
  return (
    <View style={styles.tabIcon}>
      <Text style={[styles.tabIconText, focused && styles.tabIconActive]}>
        {icons[name]}
      </Text>
    </View>
  );
}

function MainNavigator() {
  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarLabel: ({ focused }) => (
          <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
            {{ Dashboard: 'Главная', Schedule: 'График', Workouts: 'Тренировки', Progress: 'Прогресс', Profile: 'Профиль' }[route.name]}
          </Text>
        ),
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      })}
    >
      <MainTab.Screen name="Dashboard" component={DashboardScreen} />
      <MainTab.Screen name="Schedule"  component={ScheduleScreen} />
      <MainTab.Screen name="Workouts"  component={WorkoutsScreen} />
      <MainTab.Screen name="Progress"  component={ProgressScreen} />
      <MainTab.Screen name="Profile"   component={ProfileScreen} />
    </MainTab.Navigator>
  );
}

export default function AppNavigator() {
  const user = useSelector((s: RootState) => s.auth.user);
  const isOnboarded = user?.is_onboarded ?? false;

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : !isOnboarded ? (
          <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <RootStack.Screen name="Main" component={MainNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.bg,
    borderTopColor:  colors.border,
    borderTopWidth:  0.5,
    paddingTop:      6,
    paddingBottom:   Platform.OS === 'ios' ? 24 : 10,
    height:          Platform.OS === 'ios' ? 84 : 64,
  },
  tabIcon:       { alignItems: 'center', justifyContent: 'center' },
  tabIconText:   { fontSize: 18, color: colors.textMuted },
  tabIconActive: { color: colors.primary },
  tabLabel:      { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  tabLabelActive:{ color: colors.primary, fontWeight: '600' },
});
