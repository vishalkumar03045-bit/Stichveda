import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { ArrowLeft, Plus, Trash2, Package, Search, Tag, Layers, Loader2, Sparkles } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { InventoryItem } from '../types';
import { handleFirestoreError } from '../lib/error-handler';
import { Button } from './ui/Button';
import { motion, AnimatePresence } from 'motion/react';

interface InventoryProps {
  user: User;
  onBack: () => void;
}

export function Inventory({ user, onBack }: InventoryProps) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState('');
  
  // New Item State
  const [newName, setNewName] = useState('');
  const [newQuantity, setNewQuantity] = useState(0);
  const [newUnit, setNewUnit] = useState<InventoryItem['unit']>('meters');
  const [newCategory, setNewCategory] = useState<InventoryItem['category']>('Fabric');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'inventory'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const inventoryData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as InventoryItem[];
      setItems(inventoryData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', 'inventory');
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    setIsSubmitting(true);

    try {
      await addDoc(collection(db, 'inventory'), {
        name: newName,
        quantity: newQuantity,
        unit: newUnit,
        category: newCategory,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewName('');
      setNewQuantity(0);
      setShowAddForm(false);
    } catch (error) {
      handleFirestoreError(error, 'create', 'inventory');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Discard this item from inventory?')) return;
    try {
      await deleteDoc(doc(db, 'inventory', id));
    } catch (error) {
      handleFirestoreError(error, 'delete', 'inventory');
    }
  };

  const updateQuantity = async (id: string, current: number, delta: number) => {
    try {
      await updateDoc(doc(db, 'inventory', id), {
        quantity: Math.max(0, current + delta)
      });
    } catch (error) {
      handleFirestoreError(error, 'update', 'inventory');
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  const categories = ['Fabric', 'Accessory', 'Thread', 'Other'] as const;

  return (
    <div className="bg-bg min-h-screen font-sans selection:bg-brand/20">
      <header className="p-8 border-b border-brand/10 flex flex-col md:flex-row items-center justify-between bg-white sticky top-0 z-30 gap-6 shadow-[0_4px_20px_rgba(216,27,96,0.05)]">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-3 hover:bg-brand/5 rounded-2xl text-brand transition-all border border-transparent hover:border-brand/10 shadow-sm hover:shadow-md bg-white">
            <ArrowLeft size={22} />
          </button>
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-brand/10 flex items-center justify-center text-brand shadow-sm border border-brand/5">
                  <Sparkles size={18} />
                </div>
                <span className="text-[9px] uppercase tracking-[0.4em] text-brand font-black opacity-80">StitchVeda Management</span>
              </div>
              <h1 className="font-serif text-3xl font-black italic text-dark">Studio Inventory</h1>
            </div>
          </div>
        </div>
        <Button onClick={() => setShowAddForm(true)} variant="primary" className="rounded-2xl px-8 py-6 shadow-lg shadow-brand/20 hover:scale-105 transition-all font-black text-[10px] tracking-widest">
          <Plus size={18} className="mr-2" /> New Stock
        </Button>
      </header>

      <main className="p-8 max-w-6xl mx-auto space-y-8">
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-brand/30 transition-colors group-focus-within:text-brand" size={18} />
          <input 
            type="text" 
            placeholder="Search fabrics, threads, or accessories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-16 pr-8 py-5 bg-white rounded-[25px] border border-brand/10 focus:border-brand focus:outline-none shadow-[0_10px_30px_rgba(216,27,96,0.04)] focus:ring-4 ring-brand/5 transition-all text-sm font-medium text-dark placeholder-brand/20"
          />
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 text-gray-400 gap-4">
            <Package className="animate-pulse" size={48} />
            <p className="font-serif italic">Counting stock...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-card p-8 rounded-[25px] border border-brand/10 shadow-[0_10px_30px_rgba(216,27,96,0.06)] hover:shadow-[0_15px_40px_rgba(216,27,96,0.12)] hover:border-brand/30 transition-all group"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-widest font-black text-accent bg-accent/10 px-3 py-1.5 rounded-full inline-block w-fit mb-3 border border-accent/10">
                        {item.category}
                      </span>
                      <h3 className="text-2xl font-serif font-black italic text-dark">{item.name}</h3>
                    </div>
                    <button 
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-3 text-dark/20 hover:text-red-400 hover:bg-red-50 rounded-2xl transition-all border border-transparent hover:border-red-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-8 bg-brand-light/60 p-5 rounded-[22px] border border-brand/5">
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase tracking-[0.2em] font-black text-dark/40">Current Stock</span>
                      <span className="text-3xl font-serif font-black italic text-brand">
                        {item.quantity} <span className="text-[10px] font-sans not-italic font-black uppercase tracking-widest text-dark/30 ml-2">{item.unit}</span>
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity, -1)}
                        className="w-12 h-12 rounded-2xl bg-white border border-brand/10 flex items-center justify-center text-brand hover:bg-brand hover:text-white transition-all shadow-sm font-black text-xl"
                      >
                        -
                      </button>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity, 1)}
                        className="w-12 h-12 rounded-2xl bg-white border border-brand/10 flex items-center justify-center text-brand hover:bg-brand hover:text-white transition-all shadow-sm font-black text-xl"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && filteredItems.length === 0 && (
          <div className="text-center p-20 bg-card rounded-[40px] border border-dashed border-brand/20">
            <Layers className="mx-auto text-brand/20 mb-4" size={48} />
            <p className="text-gray-400 font-serif italic">Your inventory is currently empty.</p>
          </div>
        )}
      </main>

      {/* Add Item Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowAddForm(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-card rounded-[32px] p-10 shadow-[0_30px_70px_rgba(216,27,96,0.2)] overflow-hidden border border-brand/10"
            >
              <h2 className="text-2xl font-serif font-black italic mb-8 flex items-center gap-3 text-dark">
                <Tag className="text-brand" /> Log New Material
              </h2>
              <form onSubmit={handleAddItem} className="space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.3em] font-black text-dark/40">Item Description</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Mulberry Silk - Charcoal"
                    autoFocus
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full py-4 text-xl font-serif font-black italic border-b-2 border-brand/5 focus:border-brand focus:outline-none transition-all placeholder-brand/10 text-dark"
                  />
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-[0.3em] font-black text-dark/40">Quantity</label>
                    <input 
                      type="number" 
                      value={newQuantity}
                      onChange={(e) => setNewQuantity(parseFloat(e.target.value))}
                      className="w-full py-4 text-2xl font-serif font-black border-b-2 border-brand/5 focus:border-brand focus:outline-none transition-all text-brand"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-[0.3em] font-black text-dark/40">Unit</label>
                    <select 
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value as InventoryItem['unit'])}
                      className="w-full py-4 text-[10px] font-black uppercase tracking-widest border-b-2 border-brand/5 focus:border-brand focus:outline-none bg-transparent text-dark cursor-pointer"
                    >
                      <option value="meters">Meters (m)</option>
                      <option value="yards">Yards (yd)</option>
                      <option value="pieces">Pieces (pcs)</option>
                      <option value="rolls">Rolls</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-5">
                  <label className="text-[10px] uppercase tracking-[0.3em] font-black text-dark/40">Stock Category</label>
                  <div className="flex flex-wrap gap-2.5">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setNewCategory(cat)}
                        className={`px-5 py-2.5 rounded-full border transition-all text-[9px] uppercase tracking-widest font-black shadow-sm ${
                          newCategory === cat 
                            ? 'bg-accent text-white border-accent shadow-lg shadow-accent/20 scale-105' 
                            : 'bg-white text-dark/40 border-brand/10 hover:border-brand/40'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={!newName || isSubmitting}
                  className="w-full py-7 mt-6 shadow-2xl shadow-brand/30 rounded-2xl font-serif font-black italic text-lg" 
                  variant="primary"
                >
                  {isSubmitting ? <Loader2 className="animate-spin mx-auto" /> : 'Register in Stock'}
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
