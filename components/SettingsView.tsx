'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, Lock, CheckCircle2, AlertCircle, Tags, Trash2, Edit2, Check, X, Plus } from 'lucide-react';

const DEFAULT_CATEGORIES = ['Utilities', 'Rent', 'Food', 'Personal', 'Subscription', 'Debt', 'Other'];

export default function SettingsView() {
  const [activeTab, setActiveTab] = useState<'create-user' | 'change-password' | 'categories'>('create-user');
  
  // Categories State
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newCatValue, setNewCatValue] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('dt_categories');
    if (saved) {
      setCustomCategories(JSON.parse(saved));
    }
  }, []);

  const saveCategories = (cats: string[]) => {
    setCustomCategories(cats);
    localStorage.setItem('dt_categories', JSON.stringify(cats));
    // Trigger a custom event to notify other components (like AddDueForm)
    window.dispatchEvent(new Event('categoriesUpdated'));
  };

  const deleteCategory = (index: number) => {
    if (confirm('Are you sure you want to delete this category?')) {
      const newCats = customCategories.filter((_, i) => i !== index);
      saveCategories(newCats);
    }
  };

  const startEditing = (index: number) => {
    setEditingIndex(index);
    setEditValue(customCategories[index]);
  };

  const saveEdit = () => {
    if (editingIndex !== null && editValue.trim()) {
      const newCats = [...customCategories];
      newCats[editingIndex] = editValue.trim();
      saveCategories(newCats);
      setEditingIndex(null);
    }
  };

  const addNewCategory = () => {
    if (newCatValue.trim() && !customCategories.includes(newCatValue.trim()) && !DEFAULT_CATEGORIES.includes(newCatValue.trim())) {
      saveCategories([...customCategories, newCatValue.trim()]);
      setNewCatValue('');
    }
  };
  
  // Create User State
  const [userData, setUserData] = useState({ name: '', email: '', password: '', role: 'user' });
  const [isCreating, setIsCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState({ type: '', text: '' });

  // Change Password State
  const [passData, setPassData] = useState({ email: '', newPassword: '', confirmPassword: '' });
  const [isUpdating, setIsUpdating] = useState(false);
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setCreateMsg({ type: '', text: '' });
    
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      const data = await res.json();
      
      if (res.ok) {
        setCreateMsg({ type: 'success', text: 'User created successfully!' });
        setUserData({ name: '', email: '', password: '', role: 'user' });
      } else {
        setCreateMsg({ type: 'error', text: data.error || 'Failed to create user' });
      }
    } catch {
      setCreateMsg({ type: 'error', text: 'Server error' });
    } finally {
      setIsCreating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
      setPassMsg({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    setIsUpdating(true);
    setPassMsg({ type: '', text: '' });
    
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: passData.email, newPassword: passData.newPassword }),
      });
      const data = await res.json();
      
      if (res.ok) {
        setPassMsg({ type: 'success', text: 'Password updated successfully!' });
        setPassData({ email: '', newPassword: '', confirmPassword: '' });
      } else {
        setPassMsg({ type: 'error', text: data.error || 'Failed to update password' });
      }
    } catch {
      setPassMsg({ type: 'error', text: 'Server error' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">App Settings</h2>

      <div className="flex space-x-4 mb-8">
        <button 
          onClick={() => setActiveTab('create-user')}
          className={`px-6 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'create-user' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
        >
          Manage Users
        </button>
        <button 
          onClick={() => setActiveTab('change-password')}
          className={`px-6 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'change-password' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
        >
          Security
        </button>
        <button 
          onClick={() => setActiveTab('categories')}
          className={`px-6 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'categories' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
        >
          Categories
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
        {activeTab === 'create-user' ? (
          // ... (existing create user code)
          <div className="max-w-md">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                <UserPlus size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Create New User</h3>
                <p className="text-sm text-slate-500">Add a new person to manage dues</p>
              </div>
            </div>

            {createMsg.text && (
              <div className={`p-4 rounded-xl mb-6 flex items-center space-x-3 ${createMsg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {createMsg.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                <p className="text-sm font-bold">{createMsg.text}</p>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <input 
                required
                type="text" 
                placeholder="Full Name" 
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                value={userData.name}
                onChange={e => setUserData({...userData, name: e.target.value})}
              />
              <input 
                required
                type="email" 
                placeholder="Email Address" 
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                value={userData.email}
                onChange={e => setUserData({...userData, email: e.target.value})}
              />
              <input 
                required
                type="password" 
                placeholder="Initial Password" 
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                value={userData.password}
                onChange={e => setUserData({...userData, password: e.target.value})}
              />
              <select 
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900 appearance-none"
                value={userData.role}
                onChange={e => setUserData({...userData, role: e.target.value})}
              >
                <option value="user">Standard User</option>
                <option value="admin">Administrator</option>
              </select>
              <button 
                disabled={isCreating}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-200 active:scale-95 disabled:opacity-50"
              >
                {isCreating ? 'Creating...' : 'Create Account'}
              </button>
            </form>
          </div>
        ) : activeTab === 'change-password' ? (
          <div className="max-w-md">
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-amber-50 p-3 rounded-2xl text-amber-600">
                <Lock size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Change Password</h3>
                <p className="text-sm text-slate-500">Security check and update</p>
              </div>
            </div>

            {passMsg.text && (
              <div className={`p-4 rounded-xl mb-6 flex items-center space-x-3 ${passMsg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {passMsg.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                <p className="text-sm font-bold">{passMsg.text}</p>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <input 
                required
                type="email" 
                placeholder="Confirm Email" 
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                value={passData.email}
                onChange={e => setPassData({...passData, email: e.target.value})}
              />
              <input 
                required
                type="password" 
                placeholder="New Password" 
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                value={passData.newPassword}
                onChange={e => setPassData({...passData, newPassword: e.target.value})}
              />
              <input 
                required
                type="password" 
                placeholder="Confirm New Password" 
                className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                value={passData.confirmPassword}
                onChange={e => setPassData({...passData, confirmPassword: e.target.value})}
              />
              <button 
                disabled={isUpdating}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-200 active:scale-95 disabled:opacity-50"
              >
                {isUpdating ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        ) : (
          <div className="max-w-xl">
            <div className="flex items-center space-x-3 mb-8">
              <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
                <Tags size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Manage Categories</h3>
                <p className="text-sm text-slate-500">Edit or delete your custom categories</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Add New Category */}
              <div className="flex space-x-2">
                <input 
                  type="text" 
                  placeholder="New category name..." 
                  className="flex-1 px-4 py-2.5 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-900"
                  value={newCatValue}
                  onChange={e => setNewCatValue(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addNewCategory()}
                />
                <button 
                  onClick={addNewCategory}
                  className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center space-x-2 hover:bg-blue-700 transition-all"
                >
                  <Plus size={18} />
                  <span>Add</span>
                </button>
              </div>

              {/* Custom Categories List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Custom Categories</h4>
                {customCategories.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">No custom categories added yet.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    {customCategories.map((cat, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group hover:bg-slate-100/80 transition-all">
                        {editingIndex === index ? (
                          <div className="flex-1 flex items-center space-x-2">
                            <input 
                              autoFocus
                              type="text" 
                              className="flex-1 px-2 py-1 bg-white border border-blue-200 rounded-lg outline-none text-sm"
                              value={editValue}
                              onChange={e => setEditValue(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && saveEdit()}
                            />
                            <button onClick={saveEdit} className="text-green-600 hover:bg-green-50 p-1 rounded-md"><Check size={18} /></button>
                            <button onClick={() => setEditingIndex(null)} className="text-slate-400 hover:bg-slate-200 p-1 rounded-md"><X size={18} /></button>
                          </div>
                        ) : (
                          <>
                            <span className="text-sm font-bold text-slate-700">{cat}</span>
                            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => startEditing(index)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button 
                                onClick={() => deleteCategory(index)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Default Categories (Read-only) */}
              <div className="pt-4 mt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">System Defaults (Immutable)</h4>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_CATEGORIES.map(cat => (
                    <span key={cat} className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
