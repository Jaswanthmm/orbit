import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '@/config/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import apiClient from '@/api/client';
import { ShieldCheck, Loader2, Check, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Unified step combining Setup Password, Age, and Hometown
type LoginStep = 'PHONE_INPUT' | 'PASSWORD_INPUT' | 'OTP_INPUT' | 'LOCATION_ACCESS' | 'IDENTITY_SETUP' | 'INTERESTS_INPUT';

export default function Login() {
  const [step, setStep] = useState<LoginStep>('LOCATION_ACCESS');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [hometown, setHometown] = useState('');
  const [age, setAge] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [pendingAuth, setPendingAuth] = useState<{token: string, user: any} | null>(null);

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    },
    exit: { opacity: 0, y: -20, transition: { duration: 0.2 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const AVAILABLE_INTERESTS = [
    'GAMES', 'DANCE', 'MUSIC', 'POETRY', 'NATURE', 
    'TREKKING', 'OUTING', 'TECHNOLOGY', 'SCIENCE', 'ASTRONOMY'
  ];
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  
  const { login, orbitUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (orbitUser) navigate('/');
  }, [orbitUser, navigate]);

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

  const getFormattedPhone = () => {
    const cleanPhone = phone.replace(/\D/g, '');
    return `+91${cleanPhone}`;
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);
    setError('');
    
    const formattedPhone = getFormattedPhone();

    try {
      const res = await apiClient.get('/auth/check', { params: { phone: formattedPhone } });
      if (res.data.exists) {
        setStep('PASSWORD_INPUT');
      } else {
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
    try {
      const res = await apiClient.post('/auth/login', { phone: getFormattedPhone(), password });
      login(res.data.token, res.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await confirmationResult.confirm(otp);
      setStep('IDENTITY_SETUP');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationAccess = () => {
    setLoading(true);
    setError('');
    
    if (!navigator.geolocation) {
      setError("GEOLOCATION NOT SUPPORTED");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Location obtained successfully
        console.log("Location obtained:", position.coords.latitude, position.coords.longitude);
        setLoading(false);
        setStep('PHONE_INPUT');
      },
      (err) => {
        setError(err.message.toUpperCase() || "LOCATION ACCESS DENIED");
        setLoading(false);
      }
    );
  };

  const handleIdentitySetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("PASSWORD MUST BE AT LEAST 6 CHARACTERS");
      return;
    }
    if (password !== confirmPassword) {
      setError("PASSWORDS DO NOT MATCH");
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

      const res = await apiClient.post('/auth/setup-password', 
        { password },
        { headers: { Authorization: `Bearer ${firebaseToken}` } }
      );
      
      setPendingAuth({ token: res.data.token, user: res.data.user });
      setStep('INTERESTS_INPUT');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to setup identity');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-black flex flex-col items-center justify-center p-4 relative font-mono overflow-hidden">
      <style>
        {`
          @keyframes starDrift {
            from { background-position: 0px 0px, 0px 0px, 0px 0px, 0px 0px, 0px 0px, 0px 0px; }
            to { background-position: -200px -400px, -150px -300px, -200px -200px, -100px -100px, -300px -200px, -200px -300px; }
          }
          .animate-stars {
            animation: starDrift 100s linear infinite;
          }
          /* Remove number input arrows */
          input::-webkit-outer-spin-button,
          input::-webkit-inner-spin-button {
            -webkit-appearance: none;
            margin: 0;
          }
          input[type=number] {
            -moz-appearance: textfield;
          }
        `}
      </style>
      
      {/* Starry Background Effect */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-50 animate-stars"
        style={{
          backgroundImage: `radial-gradient(1px 1px at 20px 30px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 40px 70px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 50px 160px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 90px 40px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 130px 80px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 160px 120px, #ffffff, rgba(0,0,0,0))`,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px 200px'
        }}
      />

      <div className="w-full max-w-sm flex flex-col h-full min-h-[600px] justify-between relative z-10 py-8">
        
        {/* Top Spacer / Header Area */}
        <div className="flex-1 flex flex-col items-center justify-center">
          
          <AnimatePresence mode="wait">
            {step === 'PHONE_INPUT' && (
              <motion.div 
                key="phone-icon"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="mb-16 flex justify-center"
              >
                <div className="w-12 h-12 flex items-center justify-center rounded-full border border-white/10 bg-white/5">
                  <ShieldCheck className="w-6 h-6 text-white/70" />
                </div>
              </motion.div>
            )}

            {step !== 'PHONE_INPUT' && (
              <motion.div
                key="other-header"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-12 text-center"
              >
                <h1 className="text-3xl font-bold tracking-widest text-white mb-8">ORBIT</h1>
                {step === 'IDENTITY_SETUP' && (
                  <div className="text-[10px] text-white/50 tracking-[0.2em] font-semibold text-left mb-4">SECURITY LAYER</div>
                )}
                {step === 'INTERESTS_INPUT' && (
                  <div className="text-[10px] text-white/50 tracking-[0.2em] font-semibold text-left mb-4">PREFERENCE LAYER</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Area */}
          <div className="w-full">
            {error && (
              <div className="mb-4 text-center text-[11px] text-red-500 uppercase tracking-widest">
                {error}
              </div>
            )}

            <AnimatePresence mode="wait">
              
              {/* STEP 1: PHONE INPUT */}
              {step === 'PHONE_INPUT' && (
                <motion.form 
                  key="phone"
                  onSubmit={handlePhoneSubmit}
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="space-y-6"
                >
                  <motion.div variants={itemVariants} className="relative flex items-center bg-[#111111] rounded-2xl p-4 border border-white/5 focus-within:border-white/30 focus-within:shadow-[0_0_20px_rgba(255,255,255,0.05)] transition-all duration-500">
                    <div className="flex items-center gap-2 border-r border-white/10 pr-4 mr-4 text-white/60 text-sm font-bold tracking-widest">
                      <span>IN</span>
                      <span>+91</span>
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="000 000 0000"
                      className="bg-transparent text-white placeholder:text-white/20 outline-none w-full text-sm tracking-widest"
                      required
                    />
                  </motion.div>

                  <motion.div variants={itemVariants} className="text-center">
                    <p className="text-[#666666] text-[10px] leading-relaxed max-w-[250px] mx-auto">
                      Secure 2FA verification. Your data remains encrypted in transit and at rest.
                    </p>
                  </motion.div>

                  <motion.div variants={itemVariants} className="absolute bottom-8 left-0 w-full px-4">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-white text-black py-4 rounded-full text-sm font-bold tracking-widest uppercase flex items-center justify-center transition-transform active:scale-95 hover:bg-white/90"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify Identity →'}
                    </button>
                    <p className="text-center text-white/40 text-[10px] mt-6 tracking-widest hover:text-white transition-colors cursor-pointer">
                      Help & Security Center
                    </p>
                  </motion.div>
                </motion.form>
              )}

              {/* STEP 2A: PASSWORD LOGIN */}
              {step === 'PASSWORD_INPUT' && (
                <motion.form 
                  key="password"
                  onSubmit={handlePasswordLogin}
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="space-y-4"
                >
                  <motion.div variants={itemVariants} className="bg-[#111111] rounded-2xl p-4 border border-white/5 focus-within:border-white/30 transition-all duration-500">
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="ENTER PASSWORD"
                      className="bg-transparent text-white placeholder:text-white/20 outline-none w-full text-xs tracking-widest uppercase"
                      required
                    />
                  </motion.div>

                  <motion.div variants={itemVariants} className="absolute bottom-8 left-0 w-full px-4">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-white text-black py-4 rounded-full text-sm font-bold tracking-widest uppercase flex items-center justify-center transition-transform active:scale-95 hover:bg-white/90"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'AUTHENTICATE →'}
                    </button>
                  </motion.div>
                </motion.form>
              )}

              {/* STEP 2B: OTP INPUT */}
              {step === 'OTP_INPUT' && (
                <motion.form 
                  key="otp"
                  onSubmit={handleOtpVerify}
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="space-y-4"
                >
                  <motion.div variants={itemVariants} className="bg-[#111111] rounded-2xl p-4 border border-white/5 focus-within:border-white/30 transition-all duration-500">
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="ENTER 6-DIGIT CODE"
                      maxLength={6}
                      className="bg-transparent text-white placeholder:text-white/20 outline-none w-full text-xs tracking-widest uppercase text-center"
                      required
                    />
                  </motion.div>
                  <motion.div variants={itemVariants} className="text-center text-[10px] text-white/40 tracking-widest">
                    CODE SENT TO +91 {phone}
                  </motion.div>

                  <motion.div variants={itemVariants} className="absolute bottom-8 left-0 w-full px-4">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-white text-black py-4 rounded-full text-sm font-bold tracking-widest uppercase flex items-center justify-center transition-transform active:scale-95 hover:bg-white/90"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'VERIFY CODE →'}
                    </button>
                  </motion.div>
                </motion.form>
              )}

              {/* STEP 2C: LOCATION ACCESS */}
              {step === 'LOCATION_ACCESS' && (
                <motion.div 
                  key="location"
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="space-y-6 flex flex-col items-center text-center mt-12"
                >
                  <motion.div variants={itemVariants} className="w-16 h-16 rounded-full border border-white/20 bg-white/5 flex items-center justify-center mb-4">
                    <MapPin className="w-8 h-8 text-white/80" />
                  </motion.div>
                  <motion.h2 variants={itemVariants} className="text-xl font-bold tracking-widest text-white">LOCATION PROTOCOL</motion.h2>
                  <motion.p variants={itemVariants} className="text-[#666666] text-[10px] leading-relaxed max-w-[250px] mx-auto tracking-widest">
                    ORBIT REQUIRES YOUR LOCATION TO CALIBRATE YOUR FEED. 
                  </motion.p>
                  
                  <motion.div variants={itemVariants} className="absolute bottom-8 left-0 w-full px-4">
                    <button 
                      onClick={handleLocationAccess}
                      disabled={loading}
                      className="w-full bg-white text-black py-4 rounded-full text-sm font-bold tracking-widest uppercase flex items-center justify-center transition-transform active:scale-95 hover:bg-white/90"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'AUTHORIZE LOCATION'}
                    </button>
                  </motion.div>
                </motion.div>
              )}

              {/* STEP 3: IDENTITY SETUP (Password, Age, Hometown) */}
              {step === 'IDENTITY_SETUP' && (
                <motion.form 
                  key="identity"
                  onSubmit={handleIdentitySetup}
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="space-y-4"
                >
                  <div className="space-y-3">
                    <motion.div variants={itemVariants} className="bg-[#111111] rounded-2xl p-4 border border-white/5 focus-within:border-white/30 transition-all duration-500">
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="SET SECURE PASSWORD"
                        className="bg-transparent text-white placeholder:text-white/20 outline-none w-full text-xs tracking-widest uppercase"
                        required
                        minLength={6}
                      />
                    </motion.div>
                    <motion.div variants={itemVariants} className="bg-[#111111] rounded-2xl p-4 border border-white/5 focus-within:border-white/30 transition-all duration-500">
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="CONFIRM PASSWORD"
                        className="bg-transparent text-white placeholder:text-white/20 outline-none w-full text-xs tracking-widest uppercase"
                        required
                        minLength={6}
                      />
                    </motion.div>
                  </div>

                  <motion.div variants={itemVariants} className="flex gap-4 mt-8">
                    <div className="w-1/3 space-y-2">
                      <div className="text-[10px] text-white/50 tracking-widest uppercase ml-1">AGE</div>
                      <div className="bg-[#111111] rounded-2xl p-4 border border-white/5 focus-within:border-white/30 transition-all duration-500">
                        <input
                          type="number"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          placeholder="00"
                          className="bg-transparent text-white placeholder:text-white/20 outline-none w-full text-xs tracking-widest text-center"
                          required
                          min={13}
                        />
                      </div>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="text-[10px] text-white/50 tracking-widest uppercase ml-1">HOME TOWN</div>
                      <div className="bg-[#111111] rounded-2xl p-4 border border-white/5 focus-within:border-white/30 transition-all duration-500">
                        <input
                          type="text"
                          value={hometown}
                          onChange={(e) => setHometown(e.target.value)}
                          placeholder="ENTER LOCATION"
                          className="bg-transparent text-white placeholder:text-white/20 outline-none w-full text-xs tracking-widest uppercase"
                          required
                        />
                      </div>
                    </div>
                  </motion.div>

                  <motion.div variants={itemVariants} className="flex justify-center gap-2 my-8 opacity-40">
                    <div className="h-0.5 w-6 bg-white/30 rounded-full"></div>
                    <div className="h-0.5 w-6 bg-white rounded-full"></div>
                    <div className="h-0.5 w-6 bg-white/30 rounded-full"></div>
                  </motion.div>

                  <motion.div variants={itemVariants} className="absolute bottom-8 left-0 w-full px-4">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-white text-black py-4 rounded-full text-sm font-bold tracking-widest uppercase flex items-center justify-center transition-transform active:scale-95 hover:bg-white/90"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'CONTINUE'}
                    </button>
                    <p className="text-center text-white/30 text-[9px] mt-6 tracking-widest uppercase">
                      STRICTLY ANONYMOUS PROTOCOL
                    </p>
                  </motion.div>
                </motion.form>
              )}

              {/* STEP 4: INTERESTS */}
              {step === 'INTERESTS_INPUT' && (
                <motion.div 
                  key="interests"
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="space-y-6"
                >
                  <motion.div variants={itemVariants} className="flex flex-wrap gap-3 justify-start max-h-[300px] overflow-y-auto pb-4 custom-scrollbar">
                    {AVAILABLE_INTERESTS.map((interest) => {
                      const isSelected = selectedInterests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedInterests(selectedInterests.filter(i => i !== interest));
                            } else {
                              setSelectedInterests([...selectedInterests, interest]);
                            }
                          }}
                          className={`flex items-center px-4 py-3 rounded-2xl text-[10px] tracking-widest font-bold transition-all duration-300 border ${
                            isSelected 
                              ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)] scale-105' 
                              : 'bg-[#111111] text-white/60 border-white/5 hover:border-white/20 hover:scale-[1.02]'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 mr-2" strokeWidth={3} />}
                          {interest}
                        </button>
                      );
                    })}
                  </motion.div>

                  <motion.div variants={itemVariants} className="flex justify-center gap-2 my-8 opacity-40">
                    <div className="h-0.5 w-6 bg-white/30 rounded-full"></div>
                    <div className="h-0.5 w-6 bg-white/30 rounded-full"></div>
                    <div className="h-0.5 w-6 bg-white rounded-full"></div>
                  </motion.div>
                  
                  <motion.div variants={itemVariants} className="absolute bottom-8 left-0 w-full px-4">
                    <button 
                      onClick={() => {
                        if (pendingAuth) {
                          login(pendingAuth.token, pendingAuth.user);
                        }
                      }} 
                      disabled={selectedInterests.length === 0}
                      className="w-full bg-white text-black py-4 rounded-full text-sm font-bold tracking-widest uppercase flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50 hover:bg-white/90"
                    >
                      INITIALIZE SEQUENCE
                    </button>
                    <p className="text-center text-white/30 text-[9px] mt-6 tracking-widest uppercase">
                      SYSTEM READY
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div id="recaptcha-container"></div>

        {/* DEV MODE BYPASS */}
        {import.meta.env.DEV && step === 'OTP_INPUT' && (
          <div className="absolute top-4 right-4 z-50">
            <button 
              onClick={async () => {
                setLoading(true);
                try {
                  const mockToken = `MOCK_TOKEN_${getFormattedPhone()}`;
                  setPendingAuth({ token: mockToken, user: { id: 1 } });
                  setStep('IDENTITY_SETUP');
                } catch(e: any) {
                  setError("Dev Mock failed");
                } finally {
                  setLoading(false);
                }
              }}
              className="px-3 py-1 bg-white/10 text-white/50 text-[10px] uppercase tracking-widest rounded-full border border-white/10 hover:bg-white/20 hover:text-white transition-all font-bold"
            >
              [DEV] Bypass
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
