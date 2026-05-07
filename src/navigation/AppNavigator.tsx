import {
  BottomTabBarButtonProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import {
  NavigationContainer,
  DefaultTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList, TabsParamList } from '@/types';
import HomeScreen from '@/screens/HomeScreen';
import PlansScreen from '@/screens/PlansScreen';
import ScanScreen from '@/screens/ScanScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import ProductScreen from '@/screens/ProductScreen';
import CheckoutScreen from '@/screens/CheckoutScreen';
import PlanDetailScreen from '@/screens/PlanDetailScreen';
import PayInstallmentScreen from '@/screens/PayInstallmentScreen';
import ConnectScreen from '@/screens/ConnectScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabsParamList>();

const TABS: {
  name: keyof TabsParamList;
  label: string;
  icon: string;
  component: React.ComponentType<any>;
}[] = [
  { name: 'Home', label: 'Shop', icon: '⌂', component: HomeScreen },
  { name: 'Plans', label: 'Plans', icon: '◷', component: PlansScreen },
  { name: 'Pay', label: 'Pay', icon: '⊡', component: ScanScreen },
  { name: 'Profile', label: 'Profile', icon: '◉', component: ProfileScreen },
];

function TabButton(
  props: BottomTabBarButtonProps & {
    icon: string;
    label: string;
    focused: boolean;
  },
) {
  const { icon, label, focused, onPress } = props;
  return (
    <Pressable onPress={onPress} style={styles.tabBtn}>
      <View
        style={[styles.indicator, focused && styles.indicatorActive]}
      />
      <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>
        {icon}
      </Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function TabsNavigator() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarButton: (props) => (
              <TabButton
                {...props}
                icon={tab.icon}
                label={tab.label}
                focused={props.accessibilityState?.selected ?? false}
              />
            ),
          }}
        />
      ))}
    </Tabs.Navigator>
  );
}

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    primary: colors.accent,
    text: colors.ink,
    border: colors.border,
  },
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerTitleStyle: { ...typography.h3, color: colors.ink } as any,
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.ink,
          headerBackTitle: '',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen
          name="Tabs"
          component={TabsNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ProductDetail"
          component={ProductScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Checkout"
          component={CheckoutScreen}
          options={{ title: '' }}
        />
        <Stack.Screen
          name="PlanDetail"
          component={PlanDetailScreen}
          options={{ title: '' }}
        />
        <Stack.Screen
          name="PayInstallment"
          component={PayInstallmentScreen}
          options={{ title: '' }}
        />
        <Stack.Screen
          name="Connect"
          component={ConnectScreen}
          options={{ title: '', presentation: 'modal' }}
        />
        <Stack.Screen
          name="Scan"
          component={ScanScreen}
          options={{ headerShown: false, presentation: 'fullScreenModal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 80,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingBottom: 14,
    paddingHorizontal: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    height: 3,
    width: 32,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: colors.ink,
  },
  tabIcon: {
    fontSize: 22,
    color: colors.inkSubtle,
    marginBottom: 2,
  },
  tabIconActive: { color: colors.ink },
  tabLabel: {
    ...typography.eyebrow,
    fontSize: 10,
    color: colors.inkSubtle,
  },
  tabLabelActive: { color: colors.ink },
});
