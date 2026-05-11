import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Bell, Phone, Check, Sparkles } from 'lucide-react';
import { Order } from '../types';
import { cn } from '../lib/utils';

interface DashboardProps {
  orders: Order[];
  onLogout: () => void;
  onInventory: () => void;
  onAdd: () => void;
  onEdit: (order: Order) => void;
}

export function Dashboard({ orders, onLogout, onInventory, onAdd, onEdit }: DashboardProps) {
  const [showNotifications, setShowNotifications] = React.useState(false);

  const stats = {
    ready: orders.filter(o => o.status === 'Finished').length,
    stitching: orders.filter(o => o.status === 'Stitching').length,
    cutting: orders.filter(o => o.status === 'Cutting').length
  };

  const notifications = [
    stats.ready > 0 && {
      id: 'ready',
      title: 'Ready for Pickup',
      desc: `${stats.ready} orders are awaiting pickup.`,
      icon: '🎁',
      color: 'text-brand'
    },
    stats.stitching > 0 && {
      id: 'stitching',
      title: 'Stitching in Progress',
      desc: `${stats.stitching} orders currently at the needle.`,
      icon: '🪡',
      color: 'text-accent'
    },
    {
      id: 'welcome',
      title: 'Studio Pulse',
      desc: 'Namaste! Your atelier is running smoothly today.',
      icon: '✨',
      color: 'text-brand'
    }
  ].filter(Boolean) as { id: string, title: string, desc: string, icon: string, color: string }[];

  return (
    <div className="bg-bg min-h-screen text-dark font-sans selection:bg-brand/20">
      <header className="w-full py-8 px-8 md:px-12 border-b border-brand/10 flex flex-col md:flex-row justify-between items-center bg-white sticky top-0 z-30 shadow-[0_4px_20px_rgba(216,27,96,0.05)]">
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <span className="text-[9px] uppercase tracking-[0.4em] text-brand font-black mb-1.5 opacity-80">
              StitchVeda Management
            </span>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-brand/10 flex items-center justify-center text-brand shadow-sm border border-brand/5">
                <Sparkles size={22} />
              </div>
              <h1 className="text-4xl md:text-5xl font-serif font-black italic text-brand tracking-tighter">
                StitchVeda
              </h1>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-8 mt-8 md:mt-0">
          <button 
            onClick={onInventory}
            className="text-[10px] uppercase tracking-[0.2em] font-black text-dark/70 hover:text-accent transition-all flex items-center gap-2 group"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-accent opacity-0 group-hover:opacity-100 transition-all" />
            Inventory
          </button>
          <button 
            onClick={onLogout}
            className="text-[10px] uppercase tracking-[0.2em] font-black text-brand hover:scale-105 transition-all"
          >
            Sign Out
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm border",
                showNotifications 
                  ? "bg-brand text-white border-brand" 
                  : "bg-white text-brand border-brand/5 hover:border-accent/20"
              )}
            >
              <Bell size={20} />
              {notifications.length > 0 && !showNotifications && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-white animate-bounce" />
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowNotifications(false)}
                    className="fixed inset-0 z-40 bg-dark/5"
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-80 bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-brand/10 p-6 z-50 overflow-hidden"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-serif font-black italic text-xl">Atelier Pulse</h3>
                      <span className="text-[9px] uppercase tracking-widest font-black text-brand/40">{notifications.length} Alerts</span>
                    </div>
                    <div className="space-y-4">
                      {notifications.map((n) => (
                        <div key={n.id} className="flex gap-4 p-4 rounded-2xl bg-bg/50 border border-brand/5 hover:border-brand/20 transition-colors">
                          <span className="text-2xl">{n.icon}</span>
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-wider text-dark">{n.title}</p>
                            <p className="text-xs text-dark/60 font-medium">{n.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <main className="p-8 md:p-12 max-w-4xl mx-auto">
        <section>
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-[10px] uppercase tracking-[0.4em] text-accent font-black mb-2 block tracking-[0.2em]">Studio Atelier</span>
              <h2 className="text-4xl font-serif font-black italic text-dark">Active Muses</h2>
            </div>
            <motion.button 
              whileHover={{ scale: 1.08, rotate: 90 }}
              whileTap={{ scale: 0.92 }}
              onClick={onAdd}
              className="w-16 h-16 rounded-[24px] bg-brand text-white flex items-center justify-center shadow-[0_15px_35px_rgba(216,27,96,0.35)] hover:bg-accent transition-all duration-500"
            >
              <Plus size={32} strokeWidth={3} />
            </motion.button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {orders.length === 0 ? (
              <div className="col-span-full text-center py-24 bg-card rounded-[32px] border border-brand/5 shadow-sm">
                <p className="font-serif italic text-2xl text-gray-400">No muses in the atelier yet.</p>
                <button onClick={onAdd} className="text-brand font-bold mt-4 uppercase tracking-widest text-xs">
                  Create First Profile
                </button>
              </div>
            ) : (
              orders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => onEdit(order)}
                  className="p-8 border border-brand/10 rounded-[25px] bg-card shadow-[0_10px_30px_rgba(216,27,96,0.08)] hover:shadow-[0_15px_40px_rgba(216,27,96,0.15)] hover:border-brand/30 transition-all cursor-pointer group flex flex-col"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-brand/5 flex items-center justify-center text-brand border border-brand/10 font-serif italic text-2xl shadow-inner">
                      {order.customerName.charAt(0)}
                    </div>
                    <span className={cn(
                      "text-[9px] px-5 py-2 rounded-full font-black uppercase tracking-[0.15em] shadow-[0_4px_12px_rgba(0,0,0,0.03)] border",
                      order.status === 'Cutting' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                      order.status === 'Stitching' ? 'bg-cyan-100 text-cyan-700 border-cyan-200' :
                      'bg-green-100 text-green-700 border-green-200'
                    )}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-serif font-black italic text-2xl mb-1 group-hover:text-brand transition-colors text-dark">
                      {order.customerName}
                    </h3>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-6">
                      Due: {order.dueDate || '15 May 2024'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-brand/5 pt-5 mt-auto">
                    <div className="flex items-center text-[10px] text-dark/60 font-black uppercase tracking-widest">
                      <div className={cn(
                        "w-2 h-2 rounded-full mr-2",
                        order.status === 'Finished' ? "bg-accent" : "bg-brand animate-pulse"
                      )} />
                      {order.status === 'Finished' ? 'Ready for Pickup' : 'In Production'}
                    </div>
                    <div className="flex gap-2">
                      <button 
                        title="Work Finished"
                        onClick={(e) => {
                          e.stopPropagation();
                          const msg = `Namaste ${order.customerName}, your outfit is now stitched and ready at StitchVeda! 🪡 It is currently in the finishing phase. We'll let you know the moment it's packed.`;
                          window.open(`https://wa.me/${order.customerPhone || ''}?text=${encodeURIComponent(msg)}`);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                      >
                        <Check size={18} />
                      </button>
                      <button 
                        title="Ready for Pickup"
                        onClick={(e) => {
                          e.stopPropagation();
                          const msg = `Namaste ${order.customerName}, your order is ready for pickup! 🎁 Please visit the StitchVeda studio to collect your outfit. See you soon!`;
                          window.open(`https://wa.me/${order.customerPhone || ''}?text=${encodeURIComponent(msg)}`);
                        }}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors"
                      >
                        <Phone size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
