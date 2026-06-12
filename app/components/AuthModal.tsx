'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, User, Eye, EyeOff } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (username: string, userUuid: string) => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const anonymousUuid = localStorage.getItem('mc_modding_user_uuid') || '';

    try {
      const endpoint = isSignUp ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, anonymousUuid }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      // Success
      localStorage.setItem('mc_modding_user_uuid', data.user.userUuid);
      onSuccess(data.user.username, data.user.userUuid);
      
      // Trigger update event across components
      window.dispatchEvent(new Event('progressUpdated'));
      window.dispatchEvent(new Event('authChanged'));
      
      onClose();
      // Reset form
      setUsername('');
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-xs"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="relative w-full max-w-sm overflow-hidden rounded-2xl glass-panel border border-white/10 p-6 shadow-2xl z-10"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Title */}
          <div className="text-center mb-6">
            <h3 className="font-syne font-extrabold text-2xl text-white tracking-wide">
              {isSignUp ? 'Create Account' : 'Portal Sign In'}
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              {isSignUp 
                ? 'Save achievements & quiz progress to your profile'
                : 'Log in to resume your modding tutorials'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400"
              >
                {error}
              </motion.div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-gray-400 uppercase">Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Steve_Modder"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0d0e12] border border-white/5 focus:border-primary/50 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-600 outline-none transition-all font-sans"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider text-gray-400 uppercase">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0d0e12] border border-white/5 focus:border-primary/50 rounded-lg py-2.5 pl-10 pr-10 text-sm text-white placeholder-gray-600 outline-none transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 mt-2 bg-gradient-to-r from-primary to-secondary text-dark-bg font-syne font-extrabold text-sm rounded-lg hover:scale-[1.01] active:scale-[0.99] transition-all shadow-[0_0_15px_rgba(0,242,254,0.15)] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-dark-bg/20 border-t-dark-bg rounded-full animate-spin" />
              ) : (
                isSignUp ? 'Create Profile' : 'Access Portal'
              )}
            </button>
          </form>

          {/* Toggle Tab */}
          <div className="text-center mt-5 pt-4 border-t border-white/5">
            <span className="text-xs text-gray-400">
              {isSignUp ? 'Already have an account? ' : "New to the portal? "}
            </span>
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="text-xs text-primary hover:underline font-semibold"
            >
              {isSignUp ? 'Sign In' : 'Register'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
