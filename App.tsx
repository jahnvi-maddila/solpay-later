import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from '@/navigation/AppNavigator';
import { usePlans } from '@/store/plansStore';
import { useWallet } from '@/store/walletStore';

export default function App() {
  const hydrateWallet = useWallet((s) => s.hydrate);
  const hydratePlans = usePlans((s) => s.hydrate);

  useEffect(() => {
    hydrateWallet();
    hydratePlans();
  }, [hydrateWallet, hydratePlans]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
