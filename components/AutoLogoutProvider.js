'use client';

import { useEffect, useRef, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AutoLogoutWarning from './AutoLogoutWarning';

export default function AutoLogoutProvider() {
  const router = useRouter();
  const { status } = useSession();
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(10);
  
  // Timeout IDs
  const logoutTimerRef = useRef(null);
  const warningTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // Konfigurasi (dalam milidetik) - UNTUK TESTING
  const IDLE_TIME = 30 * 60 * 1000; // 30 menit
  const WARNING_TIME = 28 * 60 * 1000; // 2 menit sebelum logout

  // Reset all timers
  const resetTimers = () => {
    console.log('🔄 Resetting timers...');
    
    // Clear existing timers
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    // Hide warning if showing
    if (showWarning) {
      setShowWarning(false);
      console.log('❌ Hiding warning');
    }
    setCountdown(10);

    // Set warning timer (10 detik)
    warningTimerRef.current = setTimeout(() => {
      console.log('⚠️ WARNING: Showing logout warning!');
      setShowWarning(true);
      
      // Start countdown
      let timeLeft = 10; // 10 detik
      countdownIntervalRef.current = setInterval(() => {
        timeLeft -= 1;
        setCountdown(timeLeft);
        console.log(`⏱️ Countdown: ${timeLeft}s`);
        
        if (timeLeft <= 0) {
          clearInterval(countdownIntervalRef.current);
        }
      }, 1000);
    }, WARNING_TIME);

    console.log(`⏰ Warning will show in ${WARNING_TIME / 1000}s`);

    // Set logout timer (20 detik)
    logoutTimerRef.current = setTimeout(() => {
      console.log('🚪 AUTO LOGOUT!');
      handleAutoLogout();
    }, IDLE_TIME);

    console.log(`🔒 Auto logout in ${IDLE_TIME / 1000}s`);

    // Update last activity time
    localStorage.setItem('lastActivity', Date.now().toString());
  };

  // Handle auto logout
  const handleAutoLogout = async () => {
    console.log('👋 Logging out...');
    
    // Clear all timers
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    
    localStorage.removeItem('lastActivity');
    await signOut({ redirect: false });
    router.push('/login?reason=timeout');
  };

  // Extend session (dari warning modal)
  const extendSession = () => {
    console.log('✅ Session extended by user!');
    resetTimers();
  };

  // Events yang reset timer
  const events = ['mousedown', 'keypress', 'touchstart', 'click'];

  useEffect(() => {
    // Only run if authenticated
    if (status !== 'authenticated') {
      console.log('❌ Not authenticated, skipping auto logout');
      return;
    }

    console.log('🚀 Auto Logout Provider Mounted');
    
    // Check if there's previous activity
    const lastActivity = localStorage.getItem('lastActivity');
    if (lastActivity) {
      const timeSinceLastActivity = Date.now() - parseInt(lastActivity);
      console.log(`⏰ Time since last activity: ${Math.round(timeSinceLastActivity / 1000)}s`);
      
      // Jika sudah lebih dari 30 menit, logout langsung
      if (timeSinceLastActivity >= IDLE_TIME) {
        console.log('❌ Session expired, logging out...');
        handleAutoLogout();
        return;
      }
    } else {
      // First time login - set initial activity time
      console.log('🆕 First login detected, setting initial activity time');
      localStorage.setItem('lastActivity', Date.now().toString());
    }

    // Set initial timers
    resetTimers();

    // Add event listeners - DENGAN THROTTLE
    let throttleTimer;
    const throttledReset = () => {
      if (!throttleTimer) {
        console.log('👆 User activity detected');
        throttleTimer = setTimeout(() => {
          throttleTimer = null;
        }, 1000); // Throttle 1 detik
        resetTimers();
      }
    };

    console.log('👂 Adding event listeners:', events);
    events.forEach(event => {
      window.addEventListener(event, throttledReset, { passive: true });
    });

    // Cleanup
    return () => {
      console.log('🧹 Cleaning up auto logout provider...');
      events.forEach(event => {
        window.removeEventListener(event, throttledReset);
      });
      
      if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [status]); // Only re-run if auth status changes

  // Only render modal if authenticated
  if (status !== 'authenticated') {
    return null;
  }

  console.log('🎨 Rendering modal - showWarning:', showWarning, 'countdown:', countdown);

  return (
    <AutoLogoutWarning 
      show={showWarning}
      countdown={countdown}
      onExtend={extendSession}
    />
  );
}