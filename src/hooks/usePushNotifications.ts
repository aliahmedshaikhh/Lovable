import { useEffect, useCallback, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications, Token, PushNotificationSchema, ActionPerformed } from '@capacitor/push-notifications';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface PushNotificationState {
  token: string | null;
  isSupported: boolean;
  isRegistered: boolean;
}

export function usePushNotifications() {
  const navigate = useNavigate();
  const [state, setState] = useState<PushNotificationState>({
    token: null,
    isSupported: Capacitor.isNativePlatform(),
    isRegistered: false,
  });

  const registerNotifications = useCallback(async () => {
    if (!Capacitor.isNativePlatform()) {
      console.log('Push notifications only work on native platforms');
      return null;
    }

    try {
      // Check current permission status
      let permStatus = await PushNotifications.checkPermissions();

      if (permStatus.receive === 'prompt') {
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== 'granted') {
        console.log('Push notification permission not granted');
        return null;
      }

      // Register with Apple / Google
      await PushNotifications.register();

      return true;
    } catch (error) {
      console.error('Error registering push notifications:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    // Handle registration success
    const registrationListener = PushNotifications.addListener('registration', (token: Token) => {
      console.log('Push registration success, token:', token.value);
      setState(prev => ({ ...prev, token: token.value, isRegistered: true }));
    });

    // Handle registration errors
    const registrationErrorListener = PushNotifications.addListener('registrationError', (error) => {
      console.error('Push registration failed:', error);
    });

    // Handle received notifications when app is in foreground
    const notificationReceivedListener = PushNotifications.addListener(
      'pushNotificationReceived',
      (notification: PushNotificationSchema) => {
        console.log('Push notification received:', notification);
        
        // Show toast for foreground notifications
        toast.info(notification.title || 'New Notification', {
          description: notification.body,
          action: notification.data?.action ? {
            label: 'View',
            onClick: () => {
              if (notification.data?.route) {
                navigate(notification.data.route);
              }
            },
          } : undefined,
        });
      }
    );

    // Handle notification tap (when user opens app via notification)
    const notificationActionListener = PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (notification: ActionPerformed) => {
        console.log('Push notification action performed:', notification);
        
        const data = notification.notification.data;
        if (data?.route) {
          navigate(data.route);
        } else if (data?.type === 'share_request') {
          navigate('/dashboard');
        } else if (data?.type === 'access_granted') {
          navigate('/dashboard/sharing');
        }
      }
    );

    // Auto-register on mount
    registerNotifications();

    return () => {
      registrationListener.then(l => l.remove());
      registrationErrorListener.then(l => l.remove());
      notificationReceivedListener.then(l => l.remove());
      notificationActionListener.then(l => l.remove());
    };
  }, [navigate, registerNotifications]);

  return {
    ...state,
    registerNotifications,
  };
}

// Helper to check if we should show in-app notification UI
export function shouldShowInAppNotifications(): boolean {
  return !Capacitor.isNativePlatform();
}
