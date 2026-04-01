import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import useAuthStore from '../store/authStore';

export default function Index() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isLoading = useAuthStore(state => state.isLoading);

  if (isLoading) return null;

  if (isAuthenticated) {
    return <Redirect href="/(customer)/home" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}