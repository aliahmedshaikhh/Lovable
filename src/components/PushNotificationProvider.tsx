import { useEffect } from 'react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export function PushNotificationProvider({ children }: { children: React.ReactNode }) {
  const { token, isRegistered } = usePushNotifications();
  const { user } = useAuth();

  useEffect(() => {
    // Store the push token in user's profile when available
    if (token && user && isRegistered) {
      storePushToken(token, user.id);
    }
  }, [token, user, isRegistered]);

  return <>{children}</>;
}

async function storePushToken(token: string, userId: string) {
  try {
    // Store token in profiles table (you may want to add a push_token column)
    // For now, we'll just log it - in production you'd store this server-side
    console.log('Push token for user', userId, ':', token);
    
    // Optional: Store in localStorage as backup
    localStorage.setItem('push_token', token);
  } catch (error) {
    console.error('Error storing push token:', error);
  }
}
