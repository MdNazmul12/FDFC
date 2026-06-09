'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  LayoutDashboard, 
  Receipt, 
  History, 
  Settings, 
  Plus, 
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  Pencil
} from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import AddDueForm from '@/components/AddDueForm';
import SettingsView from '@/components/SettingsView';
import ProfileView from '@/components/ProfileView';
import LoginView from '@/components/LoginView';

// Utility for Tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Due {
  _id: string;
  title: string;
  amount: number;
  dueDate: string;
  category: string;
  status: 'pending' | 'paid' | 'overdue';
  description?: string;
}

interface User {
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

export default function Dashboard() {
  const [dues, setDues] = useState<Due[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDue, setEditingDue] = useState<Due | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'all-dues' | 'payment-history' | 'settings' | 'profile'>('dashboard');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setIsMounted(true);
    const savedUser = localStorage.getItem('dt_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    fetchDues();
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('dt_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('dt_user');
    setCurrentView('dashboard');
  };

  const fetchDues = async () => {
    try {
      console.log('Fetching dues...');
      setIsLoading(true);
      const response = await fetch('/api/dues');
      const data = await response.json();
      
      if (Array.isArray(data)) {
        console.log('Dues fetched successfully:', data.length);
        setDues(data);
      } else {
        console.error('API Error:', data);
        if (data.error) {
          alert(`Database Error: ${data.details || data.error}. Please check your MongoDB connection.`);
        }
        setDues([]);
      }
    } catch (error) {
      console.error('Error fetching dues:', error);
      setDues([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDues();
  }, []);

  const handleNewDueClick = () => {
    console.log('New Due button clicked');
    setShowAddForm(true);
  };

  const toggleStatus = async (due: Due) => {
    console.log('Toggling status for:', due._id);
    const newStatus = due.status === 'paid' ? 'pending' : 'paid';
    try {
      const response = await fetch(`/api/dues/${due._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        fetchDues();
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const deleteDue = async (id: string) => {
    if (!confirm('Are you sure you want to delete this due?')) return;
    try {
      const response = await fetch(`/api/dues/${id}`, { method: 'DELETE' });
      if (response.ok) {
        fetchDues();
      }
    } catch (error) {
      console.error('Error deleting due:', error);
    }
  };

  const filteredDues = React.useMemo(() => {
    let list = dues;
    if (currentView === 'payment-history') {
      list = dues.filter(d => d.status === 'paid');
    }
    
    return list.filter(due => 
      due.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      due.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [dues, searchQuery, currentView]);

  const summary = React.useMemo(() => {
    if (!isMounted) return { totalOutstanding: 0, duesThisWeek: 0, paidThisMonth: 0 };
    
    const totalOutstanding = dues
      .filter(d => d.status !== 'paid')
      .reduce((acc, d) => acc + d.amount, 0);

    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(now.getDate() + 7);

    const duesThisWeekNum = dues.filter(d => {
      const date = new Date(d.dueDate);
      return date >= now && date <= nextWeek && d.status !== 'paid';
    }).length;

    const paidThisMonth = dues
      .filter(d => d.status === 'paid')
      .reduce((acc, d) => acc + d.amount, 0);

    return { totalOutstanding, duesThisWeek: duesThisWeekNum, paidThisMonth };
  }, [dues, isMounted]);

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginView onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col sticky top-0 h-screen">
        <div className="p-8 border-b border-slate-100">
          <div className="flex items-center space-x-3 text-blue-600">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Receipt className="text-white" size={24} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">DueTracker</h1>
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-2">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            onClick={() => setCurrentView('dashboard')}
          />
          <NavItem 
            icon={<Receipt size={20} />} 
            label="All Dues" 
            active={currentView === 'all-dues'} 
            onClick={() => setCurrentView('all-dues')}
          />
          <NavItem 
            icon={<History size={20} />} 
            label="Payment History" 
            active={currentView === 'payment-history'}
            onClick={() => setCurrentView('payment-history')}
          />
          <NavItem 
            icon={<Settings size={20} />} 
            label="Settings" 
            active={currentView === 'settings'}
            onClick={() => setCurrentView('settings')}
          />
        </nav>

        <div className="p-6 mt-auto">
          <button 
            onClick={() => setCurrentView('profile')}
            className={cn(
              "w-full bg-slate-50 p-4 rounded-2xl border transition-all text-left group",
              currentView === 'profile' ? "border-blue-200 bg-blue-50/50" : "border-slate-100 hover:bg-slate-100"
            )}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform overflow-hidden relative">
                {user.avatar ? (
                  <Image src={user.avatar} alt={user.name} fill className="object-cover" unoptimized />
                ) : (
                  user.name.charAt(0).toUpperCase()
                )}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-20">
          <div className="flex items-center flex-1 max-w-xl">
            {currentView !== 'settings' ? (
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search dues, categories..." 
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-slate-600"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            ) : (
              <h2 className="text-xl font-bold text-slate-800">System Preferences</h2>
            )}
          </div>
          
          {currentView !== 'settings' && (
            <button 
              type="button"
              onClick={handleNewDueClick}
              className="ml-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl flex items-center space-x-2 font-bold transition-all hover:shadow-lg hover:shadow-blue-200 active:scale-95 cursor-pointer pointer-events-auto"
            >
              <Plus size={20} />
              <span>New Due</span>
            </button>
          )}
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {currentView === 'settings' ? (
            <SettingsView />
          ) : currentView === 'profile' ? (
            <ProfileView onLogout={handleLogout} />
          ) : (
            <>
              {/* Summary Section - Shown in Dashboard and Payment History with different labels */}
              {currentView !== 'all-dues' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {currentView === 'dashboard' ? (
                <>
                  <SummaryCard 
                    label="Total Outstanding" 
                    value={`$${summary.totalOutstanding.toFixed(2)}`} 
                    icon={<Clock className="text-amber-500" />}
                    subtext="Requires attention"
                    color="amber"
                  />
                  <SummaryCard 
                    label="Due this week" 
                    value={summary.duesThisWeek.toString()} 
                    icon={<AlertCircle className="text-red-500" />}
                    subtext="Priority payments"
                    color="red"
                  />
                  <SummaryCard 
                    label="Paid this month" 
                    value={`$${summary.paidThisMonth.toFixed(2)}`} 
                    icon={<CheckCircle2 className="text-green-500" />}
                    subtext="Good progress!"
                    color="green"
                  />
                </>
              ) : (
                <SummaryCard 
                  label="Lifetime Payments" 
                  value={`$${dues.filter(d => d.status === 'paid').reduce((acc, d) => acc + d.amount, 0).toFixed(2)}`} 
                  icon={<CheckCircle2 className="text-green-500" />}
                  subtext="Total amount paid to date"
                  color="green"
                />
              )}
            </div>
          )}

          {/* Dues List Section */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {currentView === 'dashboard' ? 'Recent Dues' : 
                   currentView === 'payment-history' ? 'Payment History' : 'Complete Dues List'}
                </h3>
                <p className="text-sm text-slate-500">
                  {currentView === 'dashboard' ? 'Your most recent and upcoming payments' :
                   currentView === 'payment-history' ? `Reviewing ${filteredDues.length} completed payments` :
                   `Managing ${filteredDues.length} total entries in your record`}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors">
                  <Filter size={20} />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="p-20 text-center text-slate-500">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p>Loading your dues...</p>
                </div>
              ) : filteredDues.length === 0 ? (
                <div className="p-20 text-center">
                  <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Receipt className="text-slate-300" size={40} />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-2">No dues found</h4>
                  <p className="text-slate-500 max-w-xs mx-auto">Get started by creating your first due tracking entry.</p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                    <tr>
                      <th className="px-6 py-4">Title & Category</th>
                      <th className="px-6 py-4">Due Date</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDues.map((due) => (
                      <tr key={due._id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-4">
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center",
                              due.status === 'paid' ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                            )}>
                              <Receipt size={20} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{due.title}</p>
                              <p className="text-xs text-slate-500">{due.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-slate-700">
                              {format(new Date(due.dueDate), 'MMM dd, yyyy')}
                            </span>
                            {isPast(new Date(due.dueDate)) && !isToday(new Date(due.dueDate)) && due.status !== 'paid' && (
                              <span className="text-[10px] font-bold text-red-500 uppercase">Overdue</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-900">${due.amount.toFixed(2)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => toggleStatus(due)}
                            className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95",
                              due.status === 'paid' 
                                ? "bg-green-100 text-green-700 hover:bg-green-200" 
                                : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                            )}
                          >
                            {due.status}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button 
                              onClick={() => setEditingDue(due)}
                              className="p-2 text-slate-400 hover:text-blue-500 transition-colors opacity-0 group-hover:opacity-100"
                              title="Edit Due"
                            >
                              <Pencil size={18} />
                            </button>
                            <button 
                              onClick={() => deleteDue(due._id)}
                              className="p-2 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                              title="Delete Due"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
            </>
          )}
        </div>
      </main>

      {/* Add/Edit Due Modal */}
      {(showAddForm || editingDue) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <AddDueForm 
            initialData={editingDue || undefined}
            onSuccess={() => {
              setShowAddForm(false);
              setEditingDue(null);
              fetchDues();
            }}
            onCancel={() => {
              setShowAddForm(false);
              setEditingDue(null);
            }}
          />
        </div>
      )}
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { 
  icon: React.ReactNode, 
  label: string, 
  active?: boolean,
  onClick?: () => void 
}) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center space-x-3 p-3 rounded-xl transition-all group cursor-pointer",
        active 
          ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      {icon}
      <span className="font-bold text-sm">{label}</span>
    </button>
  );
}

function SummaryCard({ label, value, icon, subtext, color }: { 
  label: string, 
  value: string, 
  icon: React.ReactNode,
  subtext: string,
  color: 'blue' | 'amber' | 'red' | 'green'
}) {
  const colors = {
    blue: "bg-blue-50 border-blue-100",
    amber: "bg-amber-50 border-amber-100",
    red: "bg-red-50 border-red-100",
    green: "bg-green-50 border-green-100"
  };

  return (
    <div className={cn("p-6 rounded-3xl border shadow-sm transition-all hover:shadow-md", colors[color])}>
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white rounded-2xl shadow-sm">
          {icon}
        </div>
      </div>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{label}</p>
      <h3 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">{value}</h3>
      <p className="text-xs text-slate-400 font-medium">{subtext}</p>
    </div>
  );
}
