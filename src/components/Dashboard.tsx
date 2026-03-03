import { useState, useEffect } from 'react';
import { Search, Plus, ArrowUpRight, ArrowDownRight, AlertCircle, Download, QrCode, X, Settings2, ShoppingCart, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import type { Filament, InventoryLog } from '../types';
import { cn } from '../lib/utils';
import { Dropdown } from './ui/Dropdown';

export function Dashboard() {
  const [filaments, setFilaments] = useState<Filament[]>([]);
  const [search, setSearch] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedFilament, setSelectedFilament] = useState<Filament | null>(null);
  const [filamentLogs, setFilamentLogs] = useState<InventoryLog[]>([]);
  const [editingFilamentId, setEditingFilamentId] = useState<number | null>(null);
  
  const [weightMode, setWeightMode] = useState<'net' | 'gross'>('net');
  const [grossWeight, setGrossWeight] = useState<number>(0);

  const [newFilament, setNewFilament] = useState<Partial<Filament>>({
    sku: '',
    material: 'PLA',
    vendor: '',
    color: '',
    hex_code: '#000000',
    weight_g: 1000,
    tare_weight_g: 220,
    price_per_kg: 20,
    diameter: 1.75,
    shelf: '',
    min_stock: 100,
    nozzle_temp: 210,
    bed_temp: 60,
    status: 'active',
    purchase_url: ''
  });

  useEffect(() => {
    fetchFilaments();
    
    // Listen for QR scan events
    const handleQRScan = (e: any) => {
      const id = e.detail.id;
      const filament = filaments.find(f => f.id === id || f.sku === id.toString());
      if (filament) {
        handleCardClick(filament);
      }
    };
    window.addEventListener('open-filament-detail', handleQRScan);
    return () => window.removeEventListener('open-filament-detail', handleQRScan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filaments]);

  const fetchFilaments = async () => {
    const res = await fetch('/api/filaments');
    const data = await res.json();
    setFilaments(data);
    
    if (selectedFilament) {
      const updated = data.find((f: Filament) => f.id === selectedFilament.id);
      if (updated) setSelectedFilament(updated);
    }
  };

  const fetchFilamentLogs = async (id: number) => {
    const res = await fetch('/api/logs');
    const data = await res.json();
    setFilamentLogs(data.filter((l: InventoryLog) => l.filament_id === id));
  };

  const handleCardClick = (filament: Filament) => {
    setSelectedFilament(filament);
    setIsDetailModalOpen(true);
    fetchFilamentLogs(filament.id);
    setGrossWeight(filament.weight_g + filament.tare_weight_g);
  };

  const handleAddFilament = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingFilamentId ? `/api/filaments/${editingFilamentId}` : '/api/filaments';
    const method = editingFilamentId ? 'PUT' : 'POST';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newFilament)
    });
    
    setIsAddModalOpen(false);
    setEditingFilamentId(null);
    resetForm();
    fetchFilaments();
  };

  const resetForm = () => {
    setNewFilament({
      sku: '',
      material: 'PLA',
      vendor: '',
      color: '',
      hex_code: '#000000',
      weight_g: 1000,
      tare_weight_g: 220,
      price_per_kg: 20,
      diameter: 1.75,
      shelf: '',
      min_stock: 100,
      nozzle_temp: 210,
      bed_temp: 60,
      status: 'active',
      purchase_url: ''
    });
  };

  const handleEdit = (filament: Filament) => {
    setNewFilament(filament);
    setEditingFilamentId(filament.id);
    setIsAddModalOpen(true);
  };

  const handleAdjustStock = async (id: number, type: 'add' | 'remove', amount: number) => {
    const filament = filaments.find(f => f.id === id);
    if (!filament) return;

    const newWeight = type === 'add' ? filament.weight_g + amount : filament.weight_g - amount;
    
    await fetch(`/api/filaments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        weight_g: newWeight,
        type,
        amount,
        notes: `Manual adjustment: ${type} ${amount}g`
      })
    });
    fetchFilaments();
  };

  const handleWeightUpdate = async () => {
    if (!selectedFilament) return;
    
    const netWeight = weightMode === 'gross' ? grossWeight - selectedFilament.tare_weight_g : selectedFilament.weight_g;
    const diff = netWeight - selectedFilament.weight_g;
    
    if (diff === 0) return;

    await fetch(`/api/filaments/${selectedFilament.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        weight_g: netWeight,
        type: diff > 0 ? 'add' : 'remove',
        amount: Math.abs(diff),
        notes: `Scale update (${weightMode} mode)`
      })
    });
    fetchFilaments();
  };

  const filteredFilaments = filaments.filter(f => {
    const searchLower = search.toLowerCase();
    const matchesSearch = (f.vendor?.toLowerCase() || '').includes(searchLower) || 
                          (f.color?.toLowerCase() || '').includes(searchLower) ||
                          (f.material?.toLowerCase() || '').includes(searchLower) ||
                          (f.sku?.toLowerCase() || '').includes(searchLower);
    const matchesMaterial = filterMaterial === 'All' || f.material === filterMaterial;
    return matchesSearch && matchesMaterial;
  });

  const materials = ['All', ...new Set(filaments.map(f => f.material))];

  return (
    <div className="space-y-12">
      {/* Header Actions */}
      <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-4xl font-black tracking-tighter text-brand-primary uppercase">Inventory</h2>
          <div className="flex items-center gap-2">
            <div className="h-1 w-12 bg-brand-mint rounded-full" />
            <p className="text-sm text-brand-gray font-bold tracking-wide uppercase">Precision Material Management</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:flex-none lg:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-gray group-focus-within:text-brand-primary transition-colors" />
            <input
              type="text"
              placeholder="Search SKU, vendor, color..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-zinc-200 rounded-[2rem] text-sm font-bold focus:outline-none focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary transition-all shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Dropdown
            options={materials}
            value={filterMaterial}
            onChange={setFilterMaterial}
            className="lg:w-48"
          />

          <button 
            onClick={() => {
              setEditingFilamentId(null);
              resetForm();
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-3 px-8 py-3.5 bg-brand-primary text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-brand-primary/90 transition-all shadow-premium active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add Spool</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredFilaments.map((filament) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={filament.id}
              onClick={() => handleCardClick(filament)}
              className="group bg-white rounded-[3rem] border border-zinc-200/60 p-8 shadow-sm hover:shadow-premium hover:-translate-y-2 transition-all duration-500 relative overflow-hidden cursor-pointer active:scale-[0.98]"
            >
              {filament.weight_g <= filament.min_stock && (
                <div className="absolute top-0 right-0 bg-brand-pink text-white px-6 py-2 rounded-bl-[2rem] flex items-center gap-2 z-10 shadow-lg shadow-brand-pink/20">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Low Stock</span>
                </div>
              )}

              <div className="flex justify-between items-start mb-10">
                <div className="flex items-center gap-6">
                  <div 
                    className="w-20 h-20 rounded-[2rem] shadow-xl border-4 border-white ring-1 ring-zinc-100 transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundColor: filament.hex_code }}
                  />
                  <div>
                    <h3 className="text-xl font-black text-brand-primary leading-tight tracking-tighter">{filament.vendor}</h3>
                    <p className="text-[10px] text-brand-gray font-black uppercase tracking-widest mt-1.5">{filament.material} &bull; {filament.color}</p>
                  </div>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEdit(filament);
                  }}
                  className="p-3 text-brand-gray hover:text-brand-primary hover:bg-zinc-50 rounded-2xl transition-all opacity-0 group-hover:opacity-100"
                >
                  <Settings2 className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-8">
                <div className="flex justify-between items-end">
                  <div className="space-y-2">
                    <p className="text-[10px] text-brand-gray font-black uppercase tracking-widest">Net Weight</p>
                    <div className="flex items-baseline gap-2">
                      <span className={cn(
                        "text-5xl font-black tracking-tighter",
                        filament.weight_g <= filament.min_stock ? "text-brand-pink" : "text-brand-primary"
                      )}>
                        {filament.weight_g}
                      </span>
                      <span className="text-sm font-black text-brand-gray uppercase tracking-widest">g</span>
                    </div>
                  </div>
                </div>

                <div className="w-full bg-zinc-100/50 h-4 rounded-full overflow-hidden border border-zinc-200/30 p-1 shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((filament.weight_g / 1000) * 100, 100)}%` }}
                    className={cn(
                      "h-full rounded-full transition-all duration-1000 ease-out",
                      filament.weight_g <= filament.min_stock ? "bg-brand-pink" : "brand-gradient"
                    )}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {isDetailModalOpen && selectedFilament && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsDetailModalOpen(false)} className="absolute inset-0 bg-brand-primary/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-[3rem] w-full max-w-2xl max-h-[90vh] shadow-2xl relative z-10 overflow-hidden flex flex-col">
              <div className="p-8 sm:p-12 overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-start mb-12">
                  <div className="flex items-center gap-8">
                    <div className="w-24 h-24 rounded-[2.5rem] shadow-2xl border-4 border-white ring-1 ring-zinc-100" style={{ backgroundColor: selectedFilament.hex_code }} />
                    <div>
                      <div className="flex items-center gap-4">
                        <h2 className="text-4xl font-black tracking-tighter text-brand-primary uppercase">{selectedFilament.vendor}</h2>
                        {filaments.filter(f => f.vendor === selectedFilament.vendor && f.material === selectedFilament.material).length > 1 && (
                          <div className="relative">
                            <select 
                              className="appearance-none bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest text-brand-primary focus:outline-none pr-10"
                              value={selectedFilament.id}
                              onChange={(e) => {
                                const next = filaments.find(f => f.id === parseInt(e.target.value));
                                if (next) handleCardClick(next);
                              }}
                            >
                              {filaments
                                .filter(f => f.vendor === selectedFilament.vendor && f.material === selectedFilament.material)
                                .map(f => (
                                  <option key={f.id} value={f.id}>
                                    Spool {f.sku || f.id} ({f.weight_g}g)
                                  </option>
                                ))
                              }
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-brand-gray pointer-events-none" />
                          </div>
                        )}
                      </div>
                      <p className="text-sm font-black text-brand-gray uppercase tracking-widest mt-2">{selectedFilament.material} &bull; {selectedFilament.color}</p>
                    </div>
                  </div>
                  <button onClick={() => setIsDetailModalOpen(false)} className="p-4 bg-zinc-50 text-brand-gray hover:text-brand-primary rounded-[1.5rem] transition-all"><X className="w-6 h-6" /></button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
                  <div className="bg-zinc-50/50 p-8 rounded-[2.5rem] border border-zinc-100/50">
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-[10px] font-black uppercase tracking-widest text-brand-gray">Weight Management</p>
                      <div className="flex bg-zinc-200/50 p-1 rounded-xl">
                        <button onClick={() => setWeightMode('net')} className={cn("px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all", weightMode === 'net' ? "bg-white text-brand-primary shadow-sm" : "text-brand-gray")}>Net</button>
                        <button onClick={() => setWeightMode('gross')} className={cn("px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all", weightMode === 'gross' ? "bg-white text-brand-primary shadow-sm" : "text-brand-gray")}>Gross</button>
                      </div>
                    </div>
                    
                    {weightMode === 'gross' ? (
                      <div className="space-y-4">
                        <div className="flex items-baseline gap-2">
                          <input 
                            type="number"
                            className="text-4xl font-black tracking-tighter text-brand-primary bg-transparent border-b-2 border-brand-mint w-32 focus:outline-none"
                            value={grossWeight}
                            onChange={(e) => setGrossWeight(parseInt(e.target.value) || 0)}
                          />
                          <span className="text-xs font-black text-brand-gray uppercase tracking-widest">g (Total)</span>
                        </div>
                        <p className="text-[10px] text-brand-gray font-bold">Tare: {selectedFilament.tare_weight_g}g &bull; Net: {grossWeight - selectedFilament.tare_weight_g}g</p>
                        <button onClick={handleWeightUpdate} className="w-full py-3 bg-brand-mint text-brand-primary rounded-xl text-[10px] font-black uppercase tracking-widest hover:shadow-glow transition-all">Update from Scale</button>
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black tracking-tighter text-brand-primary">{selectedFilament.weight_g}</span>
                        <span className="text-xs font-black text-brand-gray uppercase tracking-widest">g (Net)</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-zinc-50/50 p-8 rounded-[2.5rem] border border-zinc-100/50">
                    <p className="text-[10px] font-black uppercase tracking-widest text-brand-gray mb-4">Quick Actions</p>
                    <div className="grid grid-cols-2 gap-4">
                      <button onClick={() => handleAdjustStock(selectedFilament.id, 'remove', 50)} className="py-4 bg-white border border-zinc-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-pink/5 hover:text-brand-pink transition-all">-50g</button>
                      <button onClick={() => handleAdjustStock(selectedFilament.id, 'add', 50)} className="py-4 bg-white border border-zinc-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-mint/5 hover:text-brand-mint transition-all">+50g</button>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-lg font-black tracking-tight text-brand-primary uppercase">Recent Activity</h3>
                  <div className="space-y-3">
                    {filamentLogs.slice(0, 5).map(log => (
                      <div key={log.id} className="flex items-center justify-between p-4 bg-white border border-zinc-100 rounded-2xl">
                        <div className="flex items-center gap-4">
                          <div className={cn("p-2 rounded-xl", log.type === 'add' ? "bg-brand-mint/10 text-brand-mint" : "bg-brand-pink/10 text-brand-pink")}>
                            {log.type === 'add' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-brand-primary">{log.notes}</p>
                            <p className="text-[10px] text-brand-gray font-bold uppercase tracking-widest">{new Date(log.timestamp).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <span className="text-sm font-black">{log.type === 'remove' ? '-' : '+'}{log.amount}g</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-8 bg-zinc-50/80 border-t border-zinc-100 flex gap-4">
                <button onClick={() => setIsQRModalOpen(true)} className="flex-1 py-4 bg-white border border-zinc-200 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"><QrCode className="w-4 h-4" /> Label</button>
                {selectedFilament.purchase_url && (
                  <a href={selectedFilament.purchase_url} target="_blank" rel="noreferrer" className="flex-1 py-4 bg-white border border-zinc-200 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"><ShoppingCart className="w-4 h-4" /> Buy More</a>
                )}
                <button onClick={() => handleEdit(selectedFilament)} className="px-10 py-4 bg-brand-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">Edit</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsAddModalOpen(false)} className="absolute inset-0 bg-brand-primary/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-[3rem] w-full max-w-lg p-10 shadow-2xl relative z-10 overflow-y-auto max-h-[90vh] custom-scrollbar">
              <h2 className="text-3xl font-black tracking-tighter text-brand-primary mb-10 uppercase">{editingFilamentId ? 'Edit Spool' : 'New Spool'}</h2>
              <form onSubmit={handleAddFilament} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">SKU</label>
                    <input type="text" className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none" value={newFilament.sku} onChange={e => setNewFilament({...newFilament, sku: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">Shelf</label>
                    <input type="text" className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none" value={newFilament.shelf} onChange={e => setNewFilament({...newFilament, shelf: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">Vendor</label>
                  <input type="text" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none" value={newFilament.vendor} onChange={e => setNewFilament({...newFilament, vendor: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">Color</label>
                    <input type="text" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none" value={newFilament.color} onChange={e => setNewFilament({...newFilament, color: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">Hex Code</label>
                    <div className="flex gap-4 items-center p-2 bg-zinc-50 border border-zinc-200 rounded-2xl">
                      <input type="color" className="w-12 h-12 rounded-xl cursor-pointer" value={newFilament.hex_code} onChange={e => setNewFilament({...newFilament, hex_code: e.target.value})} />
                      <span className="text-xs font-mono font-black uppercase">{newFilament.hex_code}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">Net Weight (g)</label>
                    <input type="number" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none" value={newFilament.weight_g} onChange={e => setNewFilament({...newFilament, weight_g: parseInt(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">Tare Weight (g)</label>
                    <input type="number" required className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none" value={newFilament.tare_weight_g} onChange={e => setNewFilament({...newFilament, tare_weight_g: parseInt(e.target.value)})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-brand-gray ml-1">Purchase URL</label>
                  <input type="url" className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary outline-none" value={newFilament.purchase_url} onChange={e => setNewFilament({...newFilament, purchase_url: e.target.value})} />
                </div>

                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-brand-gray">Discard</button>
                  <button type="submit" className="flex-1 py-4 bg-brand-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">Confirm</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Modal */}
      <AnimatePresence>
        {isQRModalOpen && selectedFilament && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsQRModalOpen(false)} className="absolute inset-0 bg-brand-primary/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-[3rem] w-full max-w-sm p-10 shadow-2xl relative z-10 text-center">
              <div className="flex justify-center mb-8">
                <div className="p-6 bg-white border-4 border-brand-primary rounded-[2rem] shadow-xl">
                  <QRCodeSVG value={selectedFilament.id.toString()} size={180} level="H" />
                </div>
              </div>
              <h3 className="text-xl font-black text-brand-primary uppercase">{selectedFilament.vendor}</h3>
              <p className="text-xs font-bold text-brand-gray uppercase tracking-widest mb-8">{selectedFilament.material} &bull; {selectedFilament.color}</p>
              <button onClick={() => window.print()} className="w-full py-4 bg-brand-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"><Download className="w-4 h-4" /> Print Label</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
