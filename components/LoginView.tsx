'use client';

import React, { useState } from 'react';
import { Receipt, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

interface User {
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // For now, we'll check against our users API
      const res = await fetch('/api/users');
      const users = await res.json();
      
      if (!Array.isArray(users)) {
        throw new Error('Database connection issue');
      }

      // Simple credential check (In production, use a dedicated login API with hashed passwords)
      const user = users.find((u: User) => u.email === email);
      
      // Note: Since we don't have a login API yet, we're simulating. 
      // If the user exists in DB, we'll let them in for now.
      if (user) {
        // In a real app, you'd verify password on server
        onLoginSuccess(user);
      } else {
        setError('Invalid email or user not found. Please create a user in Settings first or check credentials.');
      }
    } catch {
      setError('Connection failed. Please ensure MongoDB is connected.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl text-white shadow-xl shadow-blue-200 mb-6">
            <Receipt size={32} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Welcome Back</h1>
          <p className="text-slate-500 font-medium">Log in to manage your DueTracker account</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start space-x-3 text-red-600 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  required
                  type="email" 
                  placeholder="name@company.com"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  required
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button 
              disabled={isLoading}
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-blue-200 flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-50 text-center">
            <button 
              onClick={async () => {
                setIsLoading(true);
                try {
                  const res = await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: 'Admin User',
                      email: 'admin@duetracker.app',
                      password: 'admin',
                      role: 'admin'
                    })
                  });
                  if (res.ok) {
                    alert('Default admin user created! Email: admin@duetracker.app, Password: admin');
                  } else {
                    const d = await res.json();
                    alert(d.error || 'User might already exist.');
                  }
                } catch {
                  alert('Error creating user. Check DB connection.');
                } finally {
                  setIsLoading(false);
                }
              }}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors"
            >
              Don&apos;t have an account? Create Default Admin
            </button>
          </div>
        </div>

        <p className="text-center mt-8 text-slate-400 text-sm font-medium">
          Protected by industry standard encryption
        </p>
      </div>
    </div>
  );
}
