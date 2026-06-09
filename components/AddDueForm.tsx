'use client';

import React, { useState, useEffect } from 'react';
import { Plus, X, Save, Trash2, Edit2, Check, Settings } from 'lucide-react';

interface AddDueFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialData?: {
    _id: string;
    title: string;
    amount: number;
    dueDate: string;
    category: string;
    description?: string;
  };
}

const DEFAULT_CATEGORIES = ['Utilities', 'Rent', 'Food', 'Personal', 'Subscription', 'Debt', 'Other'];

export default function AddDueForm({ onSuccess, onCancel, initialData }: AddDueFormProps) {
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    amount: initialData?.amount?.toString() || '',
    dueDate: initialData?.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '',
    category: initialData?.category || 'Utilities',
    description: initialData?.description || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [isManaging, setIsManaging] = useState(false);
  const [editingCatIndex, setEditingCatIndex] = useState<number | null>(null);
  const [editCatValue, setEditCatValue] = useState('');

  const saveCategories = (cats: string[]) => {
    const customOnly = cats.filter(c => !DEFAULT_CATEGORIES.includes(c));
    localStorage.setItem('dt_categories', JSON.stringify(customOnly));
    setCategories(Array.from(new Set([...DEFAULT_CATEGORIES, ...customOnly])));
    window.dispatchEvent(new Event('categoriesUpdated'));
  };

  const deleteCategory = (catToDelete: string) => {
    if (confirm(`Delete category "${catToDelete}"?`)) {
      const newCats = categories.filter(c => c !== catToDelete);
      saveCategories(newCats);
      if (formData.category === catToDelete) {
        setFormData({ ...formData, category: 'Utilities' });
      }
    }
  };

  const startEditing = (index: number) => {
    setEditingCatIndex(index);
    setEditCatValue(categories[index]);
  };

  const saveEdit = () => {
    if (editingCatIndex !== null && editCatValue.trim()) {
      const oldName = categories[editingCatIndex];
      const newCats = [...categories];
      newCats[editingCatIndex] = editCatValue.trim();
      saveCategories(newCats);
      if (formData.category === oldName) {
        setFormData({ ...formData, category: editCatValue.trim() });
      }
      setEditingCatIndex(null);
    }
  };

  useEffect(() => {
    const loadCategories = () => {
      const savedCategories = localStorage.getItem('dt_categories');
      if (savedCategories) {
        const parsed = JSON.parse(savedCategories);
        setCategories(Array.from(new Set([...DEFAULT_CATEGORIES, ...parsed])));
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }
    };

    loadCategories();
    window.addEventListener('categoriesUpdated', loadCategories);
    return () => window.removeEventListener('categoriesUpdated', loadCategories);
  }, []);

  const handleAddCustomCategory = () => {
    if (customCategory && !categories.includes(customCategory)) {
      saveCategories([...categories, customCategory]);
      setFormData({ ...formData, category: customCategory });
      setCustomCategory('');
      setShowCustomCategory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const url = initialData ? `/api/dues/${initialData._id}` : '/api/dues';
      const method = initialData ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
        }),
      });

      if (response.ok) {
        onSuccess();
      } else {
        console.error(`Failed to ${initialData ? 'update' : 'add'} due`);
      }
    } catch (error) {
      console.error(`Error ${initialData ? 'updating' : 'adding'} due:`, error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 w-full max-w-md animate-in fade-in zoom-in duration-200">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-900">{initialData ? 'Edit Due' : 'Add New Due'}</h3>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition-colors">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
          <input
            required
            type="text"
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="e.g. Internet Bill"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
            <input
              required
              type="number"
              step="0.01"
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
            <input
              required
              type="date"
              className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <button 
              type="button" 
              onClick={() => {
                setIsManaging(!isManaging);
                setShowCustomCategory(false);
              }}
              className="text-[10px] font-bold uppercase tracking-wider text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <Settings size={12} />
              <span>{isManaging ? 'Back to select' : 'Manage List'}</span>
            </button>
          </div>
          
          <div className="space-y-2">
            {!isManaging ? (
              <div className="flex space-x-2">
                {!showCustomCategory ? (
                  <>
                    <select
                      className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowCustomCategory(true)}
                      className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                      title="Add New Category"
                    >
                      <Plus size={20} />
                    </button>
                  </>
                ) : (
                  <div className="flex-1 flex space-x-2">
                    <input
                      type="text"
                      autoFocus
                      className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      placeholder="New category name"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomCategory();
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomCategory}
                      className="px-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-bold"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCustomCategory(false)}
                      className="px-3 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="max-h-40 overflow-y-auto border border-slate-100 rounded-xl p-2 bg-slate-50 space-y-1">
                {categories.map((cat, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-100 group">
                    {editingCatIndex === index ? (
                      <div className="flex-1 flex items-center space-x-1">
                        <input 
                          autoFocus
                          type="text"
                          className="flex-1 px-2 py-1 text-sm border border-blue-200 rounded outline-none"
                          value={editCatValue}
                          onChange={e => setEditCatValue(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && saveEdit()}
                        />
                        <button type="button" onClick={saveEdit} className="text-green-600 p-1"><Check size={16} /></button>
                        <button type="button" onClick={() => setEditingCatIndex(null)} className="text-slate-400 p-1"><X size={16} /></button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm font-medium text-slate-700">{cat}</span>
                        {!DEFAULT_CATEGORIES.includes(cat) && (
                          <div className="flex items-center space-x-1 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button 
                              type="button" 
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                console.log('Edit clicked for:', cat);
                                startEditing(index);
                              }} 
                              className="text-slate-400 hover:text-blue-600 p-1 pointer-events-auto"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button 
                              type="button" 
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                console.log('Delete clicked for:', cat);
                                deleteCategory(cat);
                              }} 
                              className="text-slate-400 hover:text-red-600 p-1 pointer-events-auto"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                        {DEFAULT_CATEGORIES.includes(cat) && (
                          <span className="text-[9px] text-slate-300 font-bold uppercase">System</span>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
          <textarea
            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
            rows={3}
            placeholder="Add some details..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <button
          disabled={isSubmitting}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              {initialData ? <Save size={20} /> : <Plus size={20} />}
              <span>{initialData ? 'Update Due' : 'Save Due'}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
