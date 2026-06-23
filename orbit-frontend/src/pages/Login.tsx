import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/config/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import apiClient from '@/api/client';
import { Orbit, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type LoginStep = 'PHONE_INPUT' | 'PASSWORD_INPUT' | 'OTP_INPUT' | 'SETUP_PASSWORD_INPUT';

export default function Login() {
  const [step, setStep] = useState<LoginStep>('PHONE_INPUT');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  
  const { login, orbitUser } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect
  useEffect(() => {
    if (orbitUser) navigate('/');
  }, [orbitUser, navigate]);

  // Setup Recaptcha once
  useEffect(() => {
    if (!window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible'
        });
      } catch (e) {
        console.error("Recaptcha error", e);
      }
    }
  }, []);

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Normalize phone (ensure + prefix, simple for MVP)
    const formattedPhone = phone.startsWith('+') ? phone : `+1${phone.replace(/\D/g, '')}`;

    try {
      const res = await apiClient.get('/auth/check', { params: { phone: formattedPhone } });
      if (res.data.exists) {
        // User exists -> Ask for Password
        setStep('PASSWORD_INPUT');
      } else {
        // User doesn't exist -> Trigger OTP
        await triggerOTP(formattedPhone);
        setStep('OTP_INPUT');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to verify phone');
    } finally {
      setLoading(false);
    }
  };

  const triggerOTP = async (phoneNumber: string) => {
    if (import.meta.env.DEV) {
      console.log("DEV MODE: Bypassing Firebase OTP");
      setConfirmationResult({ confirm: async () => ({}) });
      return;
    }
    const appVerifier = window.recaptchaVerifier;
    const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
    setConfirmationResult(confirmation);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formattedPhone = phone.startsWith('+') ? phone : `+1${phone.replace(/\D/g, '')}`;

    try {
      const res = await apiClient.post('/auth/login', { phone: formattedPhone, password });
      login(res.data.token, res.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoading(true);
    setError('');
    const formattedPhone = phone.startsWith('+') ? phone : `+1${phone.replace(/\D/g, '')}`;
    try {
      await triggerOTP(formattedPhone);
      setStep('OTP_INPUT');
    } catch (e) {
      setError('Failed to send OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Verify OTP with Firebase
      const result = await confirmationResult.confirm(otp);
      
      // 2. We now have Firebase Token. Move to Setup Password step
      setStep('SETUP_PASSWORD_INPUT');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      let firebaseToken = "mock_dev_token";
      
      if (!import.meta.env.DEV) {
        const user = auth.currentUser;
        if (!user) throw new Error("Firebase session lost");
        firebaseToken = await user.getIdToken(true);
      }

      // 2. Call backend setup-password (or reset-password)
      // They use the same logic under the hood:
      const res = await apiClient.post('/auth/setup-password', 
        { password },
        { headers: { Authorization: `Bearer ${firebaseToken}` } }
      );
      
      // 3. Login with custom JWT
      login(res.data.token, res.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to setup password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orbit-dark flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="glass-panel w-full max-w-md p-8 relative z-10 animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mb-4 backdrop-blur-sm border border-white/20">
            <Orbit className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-white mb-2 tracking-tight">Orbit</h1>
          <p className="text-orbit-textMuted text-sm text-center">
            {step === 'PHONE_INPUT' && "Enter your comms frequency."}
            {step === 'PASSWORD_INPUT' && "Welcome back. Authenticate."}
            {step === 'OTP_INPUT' && "Verify transmission code."}
            {step === 'SETUP_PASSWORD_INPUT' && "Establish secure link password."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center animate-shake">
            {error}
          </div>
        )}

        {/* STEP 1: PHONE */}
        {step === 'PHONE_INPUT' && (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <Input
              type="tel"
              placeholder="Mobile Number (e.g. +1...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Button type="submit" fullWidth isLoading={loading} rightIcon={<ArrowRight className="w-4 h-4" />}>
              Continue
            </Button>
          </form>
        )}

        {/* STEP 2A: PASSWORD (Existing) */}
        {step === 'PASSWORD_INPUT' && (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div className="text-sm text-orbit-textMuted mb-2">Connecting as: {phone}</div>
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" fullWidth isLoading={loading} rightIcon={<ArrowRight className="w-4 h-4" />}>
              Connect
            </Button>
            <div className="text-center mt-4">
              <button 
                type="button" 
                onClick={handleForgotPassword}
                className="text-xs text-orbit-textMuted hover:text-white transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          </form>
        )}

        {/* STEP 2B: OTP (New or Forgot) */}
        {step === 'OTP_INPUT' && (
          <form onSubmit={handleOtpVerify} className="space-y-4">
            <div className="text-sm text-orbit-textMuted mb-2">Code sent to: {phone}</div>
            <Input
              type="text"
              placeholder="6-Digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              maxLength={6}
            />
            <Button type="submit" fullWidth isLoading={loading} rightIcon={<ArrowRight className="w-4 h-4" />}>
              Verify
            </Button>
          </form>
        )}

        {/* STEP 3: SETUP PASSWORD */}
        {step === 'SETUP_PASSWORD_INPUT' && (
          <form onSubmit={handleSetupPassword} className="space-y-4">
            <Input
              type="password"
              placeholder="New Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            <Button type="submit" fullWidth isLoading={loading} rightIcon={<ArrowRight className="w-4 h-4" />}>
              Secure Link & Enter
            </Button>
          </form>
        )}

        <div id="recaptcha-container"></div>

        {/* DEV MODE BYPASS */}
        {import.meta.env.DEV && step === 'OTP_INPUT' && (
          <button 
            onClick={async () => {
              setLoading(true);
              try {
                const mockToken = `MOCK_TOKEN_${phone.startsWith('+') ? phone : `+1${phone.replace(/\D/g, '')}`}`;
                // We fake the confirm and jump to setup password
                // But wait, setup password needs the firebase token.
                // We can't fake auth.currentUser easily.
                // Instead, let's just directly call setup password with our mock token!
                const res = await apiClient.post('/auth/setup-password', 
                  { password: 'password123' },
                  { headers: { Authorization: `Bearer ${mockToken}` } }
                );
                login(res.data.token, res.data.user);
              } catch(e: any) {
                setError("Dev Mock failed: " + e.message);
                setLoading(false);
              }
            }}
            className="mt-6 w-full py-2 bg-red-500/20 text-red-300 text-xs rounded border border-red-500/30 hover:bg-red-500/30 transition-colors"
          >
            [DEV] Bypass OTP & Setup Password ("password123")
          </button>
        )}
      </div>
    </div>
  );
}
