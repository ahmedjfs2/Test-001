import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Package, DollarSign, AlertCircle } from 'lucide-react';
import type { Filament } from '../types';
import { cn } from '../lib/utils';

export function Analytics() {
  const [filaments, setFilaments] = useState<Filament[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/filaments').then(res => res.json()),
      fetch('/api/logs').then(res => res.json())
    ]).then(([filamentData]) => {
      setFilaments(filamentData);
    });
  }, []);

  const totalWeight = filaments.reduce((acc, f) => acc + f.weight_g, 0);
  const totalValue = filaments.reduce((acc, f) => acc + (f.weight_g / 1000) * f.price_per_kg, 0);
  const lowStockCount = filaments.filter(f => f.weight_g <= f.min_stock).length;

  const materialData = filaments.reduce((acc: any[], f) => {
    const existing = acc.find(item => item.name === f.material);
    if (existing) {
      existing.value += f.weight_g;
    } else {
      acc.push({ name: f.material, value: f.weight_g });
    }
    return acc;
  }, []);

  const COLORS = ['#4f008c', '#ffd85c', '#55f9bd', '#ff4579', '#919289'];

  return (
    <div className="space-y-12">
      <div className="space-y-2">
        <h2 className="text-4xl font-black tracking-tighter text-brand-primary uppercase">Strategic Insights</h2>
        <div className="flex items-center gap-2">
          <div className="h-1 w-12 bg-brand-yellow rounded-full" />
          <p className="text-sm text-brand-gray font-bold tracking-wide uppercase">Asset Valuation & Usage Metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Inventory', value: `${(totalWeight / 1000).toFixed(1)}kg`, icon: Package, color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
          { label: 'Asset Value', value: `$${totalValue.toFixed(2)}`, icon: DollarSign, color: 'text-brand-mint', bg: 'bg-brand-mint/5' },
          { label: 'Low Stock', value: lowStockCount, icon: AlertCircle, color: 'text-brand-pink', bg: 'bg-brand-pink/5' },
          { label: 'Active Spools', value: filaments.filter(f => f.status === 'active').length, icon: TrendingUp, color: 'text-brand-yellow', bg: 'bg-brand-yellow/5' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-zinc-200/60 shadow-sm hover:shadow-premium transition-all group">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-brand-gray mb-1">{stat.label}</p>
            <p className="text-3xl font-black tracking-tighter text-brand-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-10 rounded-[3rem] border border-zinc-200/60 shadow-sm">
          <h3 className="text-xl font-black tracking-tight text-brand-primary uppercase mb-10">Material Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={materialData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {materialData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] border border-zinc-200/60 shadow-sm">
          <h3 className="text-xl font-black tracking-tight text-brand-primary uppercase mb-10">Stock Levels by Material</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={materialData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                <Tooltip 
                  cursor={{ fill: '#f8f8f8' }}
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#4f008c" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
