import { useState, useEffect } from 'react';
import { ShoppingCart, ExternalLink, AlertTriangle, TrendingUp, Package } from 'lucide-react';
import { motion } from 'motion/react';
import type { Filament, InventoryLog } from '../types';
import { cn } from '../lib/utils';

export function ShoppingList() {
  const [filaments, setFilaments] = useState<Filament[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/filaments').then(res => res.json()),
      fetch('/api/logs').then(res => res.json())
    ]).then(([filamentData, logData]) => {
      setFilaments(filamentData);
      setLogs(logData);
      setIsLoading(false);
    });
  }, []);

  // 1. Low Stock Items (Immediate Needs)
  const lowStockItems = filaments.filter(f => f.weight_g <= f.min_stock && f.status !== 'empty');

  // 2. High Usage Items (Recommendations)
  // Calculate usage in the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const usageStats = logs
    .filter(log => log.type === 'remove' && new Date(log.timestamp) > thirtyDaysAgo)
    .reduce((acc: Record<number, number>, log) => {
      acc[log.filament_id] = (acc[log.filament_id] || 0) + log.amount;
      return acc;
    }, {});

  const recommendedItems = filaments
    .filter(f => usageStats[f.id] > 0)
    .sort((a, b) => usageStats[b.id] - usageStats[a.id])
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="space-y-2">
        <h2 className="text-4xl font-black tracking-tighter text-brand-primary uppercase">Shopping List</h2>
        <div className="flex items-center gap-2">
          <div className="h-1 w-12 bg-brand-yellow rounded-full" />
          <p className="text-sm text-brand-gray font-bold tracking-wide uppercase">Automated Procurement Recommendations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Urgent: Low Stock */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <AlertTriangle className="w-5 h-5 text-brand-pink" />
            <h3 className="text-xl font-black tracking-tight text-brand-primary uppercase">Low Stock</h3>
          </div>
          
          <div className="space-y-4">
            {lowStockItems.length === 0 ? (
              <div className="bg-zinc-50 border border-dashed border-zinc-200 rounded-[2rem] p-12 text-center">
                <Package className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                <p className="text-brand-gray font-bold">All stock levels are healthy.</p>
              </div>
            ) : (
              lowStockItems.map((f, idx) => (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={f.id}
                  className="bg-white p-6 rounded-[2.5rem] border border-zinc-200/60 shadow-sm flex items-center justify-between group hover:shadow-premium transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-2xl border-4 border-white shadow-lg ring-1 ring-zinc-100"
                      style={{ backgroundColor: f.hex_code }}
                    />
                    <div>
                      <h4 className="text-sm font-black text-brand-primary uppercase tracking-tight">{f.vendor}</h4>
                      <p className="text-[10px] text-brand-gray font-black uppercase tracking-widest">{f.material} &bull; {f.color}</p>
                      <p className="text-[10px] text-brand-pink font-black uppercase tracking-widest mt-1">
                        Only {f.weight_g}g remaining
                      </p>
                    </div>
                  </div>
                  
                  {f.purchase_url ? (
                    <a 
                      href={f.purchase_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="brand-gradient p-4 rounded-2xl text-white shadow-lg hover:scale-110 transition-transform"
                    >
                      <ShoppingCart className="w-5 h-5" />
                    </a>
                  ) : (
                    <div className="bg-zinc-100 p-4 rounded-2xl text-zinc-400 cursor-not-allowed">
                      <ShoppingCart className="w-5 h-5" />
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Recommended: High Usage */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <TrendingUp className="w-5 h-5 text-brand-mint" />
            <h3 className="text-xl font-black tracking-tight text-brand-primary uppercase">Usage Based</h3>
          </div>

          <div className="space-y-4">
            {recommendedItems.length === 0 ? (
              <div className="bg-zinc-50 border border-dashed border-zinc-200 rounded-[2rem] p-12 text-center">
                <TrendingUp className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                <p className="text-brand-gray font-bold">No significant usage data yet.</p>
              </div>
            ) : (
              recommendedItems.map((f, idx) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={f.id}
                  className="bg-white p-6 rounded-[2.5rem] border border-zinc-200/60 shadow-sm flex items-center justify-between group hover:shadow-premium transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-2xl border-4 border-white shadow-lg ring-1 ring-zinc-100"
                      style={{ backgroundColor: f.hex_code }}
                    />
                    <div>
                      <h4 className="text-sm font-black text-brand-primary uppercase tracking-tight">{f.vendor}</h4>
                      <p className="text-[10px] text-brand-gray font-black uppercase tracking-widest">{f.material} &bull; {f.color}</p>
                      <p className="text-[10px] text-brand-mint font-black uppercase tracking-widest mt-1">
                        {usageStats[f.id].toFixed(0)}g used this month
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {f.purchase_url && (
                      <a 
                        href={f.purchase_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="bg-zinc-100 p-4 rounded-2xl text-brand-gray hover:text-brand-primary hover:bg-white hover:shadow-sm transition-all"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    )}
                    <a 
                      href={f.purchase_url || `https://www.google.com/search?q=${encodeURIComponent(f.vendor + ' ' + f.material + ' ' + f.color + ' filament')}`}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="brand-gradient p-4 rounded-2xl text-white shadow-lg hover:scale-110 transition-transform"
                    >
                      <ShoppingCart className="w-5 h-5" />
                    </a>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
