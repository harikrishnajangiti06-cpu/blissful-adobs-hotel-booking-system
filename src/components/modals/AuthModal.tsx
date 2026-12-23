import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { UserAccount } from '../../types';
import { DEMO_USERS } from '../../data/hotels';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: (user: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('elena.vance@example.com');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    const matched = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (mode === 'login' && matched) {
      onLogin(matched);
      onClose();
      return;
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      name: mode === 'register' ? name.trim() : email.split('@')[0].replace(/[._-]/g, ' '),
      email: email.trim(),
      role: email.toLowerCase().includes('admin') ? 'admin' : 'guest',
      memberSince: String(new Date().getFullYear()),
      membershipTier: 'Atelier Member',
    };
    onLogin(newUser);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0D1B2A]/65"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-xl bg-[#FDFCFA] border border-[#E2DACB] p-8 shadow-2xl"
          >
            <button
              onClick={onClose}
              aria-label="Close sign in dialog"
              className="absolute top-5 right-5 p-2 rounded-lg text-[#243B53] hover:bg-[#EFEAE0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-xs font-medium text-[#9F7D41] mb-1">Member Access · Demo</p>
            <h2 className="font-display text-3xl text-[#0D1B2A] mb-2">
              {mode === 'login' ? 'Welcome back' : 'Create guest profile'}
            </h2>
            <p className="text-sm text-[#243B53]/80 mb-6">
              Sign in to manage demo bookings, cancellations, and saved residences locally.
            </p>

            {/* Quick demo buttons */}
            <div className="grid grid-cols-2 gap-2.5 mb-6">
              <button
                type="button"
                onClick={() => {
                  onLogin(DEMO_USERS[0]);
                  onClose();
                }}
                className="py-2.5 px-3 rounded-lg bg-[#EFEAE0] hover:bg-[#E2DACB] text-xs font-semibold text-[#0D1B2A] transition-colors cursor-pointer whitespace-nowrap"
              >
                Demo Guest (Elena)
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogin(DEMO_USERS[1]);
                  onClose();
                }}
                className="py-2.5 px-3 rounded-lg bg-[#0D1B2A] hover:bg-[#16293D] text-xs font-semibold text-[#E5D5B5] transition-colors cursor-pointer whitespace-nowrap"
              >
                Demo Admin
              </button>
            </div>

            <div className="flex items-center gap-3 mb-5 text-xs text-[#243B53]/60">
              <span className="h-px flex-1 bg-[#E2DACB]" />
              <span>or continue with email</span>
              <span className="h-px flex-1 bg-[#E2DACB]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-[#0D1B2A] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Beaumont"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2DACB] text-sm text-[#0D1B2A] focus:border-[#C5A265]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#0D1B2A] mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2DACB] text-sm text-[#0D1B2A] focus:border-[#C5A265]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0D1B2A] mb-1.5">Password (Demo)</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E2DACB] text-sm text-[#0D1B2A] focus:border-[#C5A265]"
                />
              </div>

              {error && <p className="text-xs text-red-700 font-medium">{error}</p>}

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#C5A265] hover:bg-[#9F7D41] text-[#0D1B2A] hover:text-[#F8F6F1] text-sm font-semibold transition-colors cursor-pointer"
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setError('');
                }}
                className="text-xs font-medium text-[#243B53] hover:text-[#0D1B2A] underline underline-offset-4 cursor-pointer"
              >
                {mode === 'login' ? 'New guest? Create a demo account' : 'Already registered? Sign in'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
