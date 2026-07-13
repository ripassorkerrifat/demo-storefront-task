import { useEffect, useState, useCallback } from 'react';

interface DeviceOrderProtection {
  enabled: boolean;
  limit_hour: number;
  device_order_limit: number;
}

export const useDeviceOrderProtection = (protectionData?: DeviceOrderProtection) => {
  const [canOrder, setCanOrder] = useState(true);
  const [remainingTime, setRemainingTime] = useState<number | null>(null);
  const [lastOrderTime, setLastOrderTime] = useState<number | null>(null);

  const getCookieData = useCallback(() => {
    if (typeof window === 'undefined') return null;

    const cookie = document.cookie
      .split('; ')
      .find(row => row.startsWith('order_protection='));

    if (!cookie) return null;

    try {
      const value = cookie.split('=')[1];
      return JSON.parse(decodeURIComponent(value));
    } catch (error) {
      console.error('Cookie parse error:', error);
      return null;
    }
  }, []);

  const setCookieData = useCallback((orderId: string) => {
    if (typeof window === 'undefined') return;

    const data = {
      orderId: orderId,
      timestamp: Date.now(),
      expiresInHours: protectionData?.limit_hour
    };

    const cookieValue = encodeURIComponent(JSON.stringify(data));
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + (protectionData?.limit_hour || 1));

    document.cookie = `order_protection=${cookieValue}; expires=${expiryDate.toUTCString()}; path=/; SameSite=Lax`;
  }, [protectionData]);

  const clearCookie = useCallback(() => {
    if (typeof window === 'undefined') return;
    document.cookie = 'order_protection=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    setCanOrder(true);
    setRemainingTime(null);
    setLastOrderTime(null);
  }, []);

  const checkIfCanOrder = useCallback(() => {
    if (!protectionData?.enabled) {
      setCanOrder(true);
      return true;
    }

    const cookieData = getCookieData();

    if (!cookieData) {
      setCanOrder(true);
      setRemainingTime(null);
      setLastOrderTime(null);
      return true;
    }

    const now = Date.now();
    const elapsedMs = now - cookieData.timestamp;
    const limitMs = (protectionData.limit_hour || 1) * 60 * 60 * 1000;

    setLastOrderTime(cookieData.timestamp);

    if (elapsedMs >= limitMs) {
      clearCookie();
      return true;
    } else {
      const remainingMs = limitMs - elapsedMs;
      setRemainingTime(remainingMs);
      setCanOrder(false);
      return false;
    }
  }, [protectionData, getCookieData, clearCookie]);

  const recordOrder = useCallback((orderId: string) => {
    if (!protectionData?.enabled) return true;

    setCookieData(orderId);

    const canOrderNow = checkIfCanOrder();
    return canOrderNow;
  }, [protectionData, setCookieData, checkIfCanOrder]);

  const getFormattedRemainingTime = useCallback(() => {
    if (!remainingTime || remainingTime <= 0) return null;

    const totalHours = remainingTime / (1000 * 60 * 60);
    const hours = Math.floor(totalHours);
    const minutes = Math.floor((totalHours % 1) * 60);

    if (hours > 0) {
      if (minutes > 0) {
        return `${hours} hour${hours !== 1 ? 's' : ''} and ${minutes} minute${minutes !== 1 ? 's' : ''}`;
      }
      return `${hours} hour${hours !== 1 ? 's' : ''}`;
    }

    if (minutes > 0) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }

    return "less than a minute";
  }, [remainingTime]);

  useEffect(() => {
    if (!protectionData?.enabled || !remainingTime || remainingTime <= 0) return;

    const interval = setInterval(() => {
      setRemainingTime(prev => {
        if (!prev || prev <= 1000) {
          checkIfCanOrder();
          return null;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [protectionData?.enabled, remainingTime, checkIfCanOrder]);

  useEffect(() => {
    if (protectionData) {
      checkIfCanOrder();
    }
  }, [protectionData, checkIfCanOrder]);

  return {
    canOrder,
    remainingTime,
    lastOrderTime,
    recordOrder,
    checkIfCanOrder,
    getFormattedRemainingTime,
    clearCookie
  };
};