'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { User, Mail, Camera, CheckCircle2, AlertCircle, Save } from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
}

interface ProfileViewProps {
  onLogout: () => void;
}

export default function ProfileView({ onLogout }: ProfileViewProps) {
  const [profile, setProfile] = useState<UserProfile>({
    name: 'User',
    email: '',
    avatar: '',
    bio: 'Managing my dues efficiently with DueTracker.'
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('dt_user');
    if (savedUser) {
      const u = JSON.parse(savedUser);
      // Fetch full profile from API to get bio/avatar
      fetch(`/api/users`)
        .then(res => res.json())
        .then((users: UserProfile[]) => {
          const fullUser = users.find((user: UserProfile) => user.email === u.email);
          if (fullUser) {
            setProfile({
              name: fullUser.name,
              email: fullUser.email,
              avatar: fullUser.avatar || '',
              bio: fullUser.bio || 'Managing my dues efficiently with DueTracker.'
            });
          } else {
            setProfile(prev => ({ ...prev, name: u.name, email: u.email }));
          }
        })
        .catch(() => {
          setProfile(prev => ({ ...prev, name: u.name, email: u.email }));
        });
    }
  }, []);

  const [isUpdating, setIsUpdating] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for Base64 storage
        setMsg({ type: 'error', text: 'Image size should be less than 1MB' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setMsg({ type: '', text: '' });
    
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: profile.email,
          name: profile.name,
          avatar: profile.avatar,
          bio: profile.bio
        }),
      });
      
      if (res.ok) {
        const updatedUser = await res.json();
        // Update local storage too
        const savedUser = localStorage.getItem('dt_user');
        if (savedUser) {
          const u = JSON.parse(savedUser);
          localStorage.setItem('dt_user', JSON.stringify({ ...u, name: updatedUser.name, avatar: updatedUser.avatar }));
        }
        setMsg({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        const data = await res.json();
        setMsg({ type: 'error', text: data.error || 'Failed to update profile' });
      }
    } catch {
      setMsg({ type: 'error', text: 'Server error' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">Your Profile</h2>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-8 flex items-end space-x-6">
            <div className="relative">
              <div className="w-32 h-32 rounded-3xl bg-white p-1 shadow-xl">
                <div className="w-full h-full rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 overflow-hidden relative">
                  {profile.avatar ? (
                    <Image src={profile.avatar} alt="Avatar" fill className="object-cover" unoptimized />
                  ) : (
                    <User size={64} />
                  )}
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageChange}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-2 right-2 p-2 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-95"
              >
                <Camera size={18} />
              </button>
            </div>
            <div className="pb-2">
              <h3 className="text-2xl font-bold text-slate-900">{profile.name}</h3>
              <p className="text-slate-500 font-medium">{profile.email}</p>
            </div>
          </div>

          {msg.text && (
            <div className={`p-4 rounded-xl mb-6 flex items-center space-x-3 ${msg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {msg.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
              <p className="text-sm font-bold">{msg.text}</p>
            </div>
          )}

          <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Display Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    required
                    type="text" 
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                    placeholder="Enter your name"
                    value={profile.name}
                    onChange={e => setProfile({...profile, name: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    required
                    type="email" 
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                    placeholder="your@email.com"
                    value={profile.email}
                    onChange={e => setProfile({...profile, email: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Short Bio</label>
                <textarea 
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 resize-none"
                  placeholder="Tell us something about yourself..."
                  value={profile.bio}
                  onChange={e => setProfile({...profile, bio: e.target.value})}
                />
              </div>
              <button 
                disabled={isUpdating}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-200 active:scale-95 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {isUpdating ? 'Saving...' : (
                  <>
                    <Save size={20} />
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Logout Section */}
          <div className="mt-12 pt-8 border-t border-slate-100">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Account Actions</h4>
            <button 
              onClick={() => {
                if(confirm('Are you sure you want to log out?')) {
                  onLogout();
                }
              }}
              className="flex items-center space-x-3 text-red-500 hover:text-red-700 font-bold transition-colors"
            >
              <div className="bg-red-50 p-2 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              </div>
              <span>Log out of DueTracker</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
