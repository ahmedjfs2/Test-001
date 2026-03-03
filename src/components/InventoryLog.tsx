import { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownRight, RefreshCcw, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { InventoryLog } from '../types';
import { cn } from '../lib/utils';

export function InventoryLog() {
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    const res = await fetch('/api/logs');
    const data = await res.json();
    setLogs(data);
  };

  const filteredLogs = logs.filter(log => {
    const searchLower = search.toLowerCase();
    const matchesSearch = (log.vendor?.toLowerCase() || '').includes(searchLower) || 
                          (log.color?.toLowerCase() || '').includes(searchLower) ||
                          (log.material?.toLowerCase() || '').includes(searchLower) ||
                          (log.notes?.toLowerCase() || '').includes(searchLower);
    const matchesType = filterType === 'All' || log.type === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-12">
      <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-4xl font-black tracking-tighter text-brand-primary uppercase">History</h2>
          <div className="flex items-center gap-2">
            <div className="h-1 w-12 bg-brand-pink rounded-full" />
            <p className="text-sm text-brand-gray font-bold tracking-wide uppercase">Audit Trail & Usage Logs</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:flex-none lg:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray group-focus-within:text-brand-primary transition-colors" />
            <input
              type="text"
              placeholder="Search logs..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-zinc-200 rounded-[2rem] text-sm font-bold focus:outline-none focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary transition-all shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[3rem] border border-zinc-200/60 shadow-sm overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-100">
                <th className="px-8 py-6 text-[10px] font-black text-brand-gray uppercase tracking-widest">Material</th>
                <th className="px-8 py-6 text-[10px] font-black text-brand-gray uppercase tracking-widest">Type</th>
                <th className="px-8 py-6 text-[10px] font-black text-brand-gray uppercase tracking-widest">Amount</th>
                <th className="px-8 py-6 text-[10px] font-black text-brand-gray uppercase tracking-widest">Notes</th>
                <th className="px-8 py-6 text-[10px] font-black text-brand-gray uppercase tracking-widest">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filteredLogs.map((log, idx) => (
                  <motion.tr
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={log.id}
                    className="group hover:bg-zinc-50/50 transition-colors"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-xl border-2 border-white shadow-sm" style={{ backgroundColor: log.hex_code }} />
                        <div>
                          <p className="text-sm font-black text-brand-primary uppercase tracking-tight">{log.vendor}</p>
                          <p className="text-[10px] text-brand-gray font-bold uppercase tracking-widest">{log.material} &bull; {log.color}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={cn(
                        "inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                        log.type === 'add' ? "bg-brand-mint/10 text-brand-mint border-brand-mint/20" : 
                        log.type === 'remove' ? "bg-brand-pink/10 text-brand-pink border-brand-pink/20" : 
                        "bg-blue-50 text-blue-600 border-blue-100"
                      )}>
                        {log.type === 'add' ? <ArrowUpRight className="w-3 h-3" /> : 
                         log.type === 'remove' ? <ArrowDownRight className="w-3 h-3" /> : 
                         <RefreshCcw className="w-3 h-3" />}
                        {log.type}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "text-sm font-black tracking-tighter",
                        log.type === 'add' ? "text-brand-mint" : log.type === 'remove' ? "text-brand-pink" : "text-brand-primary"
                      )}>
                        {log.type === 'remove' ? '-' : '+'}{log.amount}g
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-xs font-bold text-brand-gray">{log.notes || '---'}</p>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-[10px] text-brand-gray font-bold uppercase tracking-widest">
                        {new Date(log.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
