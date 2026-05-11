import React from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/Button';
import { Loader2, Sparkles } from 'lucide-react';
 
interface LoginPageProps {
  onLogin: () => void;
  isLoggingIn: boolean;
}

export function LoginPage({ onLogin, isLoggingIn }: LoginPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-bg text-dark font-sans selection:bg-brand/20">
      <div className="w-full max-w-md text-center">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col items-center mb-16"
        >
          <div className="w-24 h-24 rounded-[32px] bg-white flex items-center justify-center text-brand mb-8 shadow-[0_20px_50px_rgba(216,27,96,0.15)] border border-brand/10">
            <Sparkles size={48} />
          </div>
          <span className="text-[10px] uppercase tracking-[0.5em] text-brand font-black mb-4 opacity-80">
            Boutique Management
          </span>
          <h1 className="font-serif font-black italic text-7xl text-brand tracking-tighter mb-2">
            StitchVeda
          </h1>
          <div className="w-12 h-1 bg-accent/30 rounded-full mt-4" />
        </motion.div>
        
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-16"
        >
          <div className="flex flex-col items-center space-y-2">
             <p className="font-serif italic text-3xl text-dark/40">Portal Access</p>
             <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" />
          </div>
          
          <Button 
            onClick={onLogin}
            disabled={isLoggingIn}
            variant="primary"
            className="w-full shadow-[0_20px_60px_rgba(216,27,96,0.3)] py-9 rounded-[28px] text-xl font-serif font-black italic tracking-widest hover:scale-[1.03] transition-all"
          >
            {isLoggingIn ? <Loader2 className="animate-spin mx-auto" /> : "Enter Studio"}
          </Button>
          
          <div className="flex flex-col gap-6">
            <div className="h-px bg-brand/20 w-32 mx-auto" />
            <p className="text-[10px] text-dark/50 uppercase tracking-[0.4em] font-black italic">
              Exclusive Measurement Profiles
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
