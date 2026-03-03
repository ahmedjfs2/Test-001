import React, { useState } from 'react';
import { LayoutDashboard, History, BarChart3, ShoppingCart, QrCode, X } from 'lucide-react';
import { Logo } from './ui/Logo';
import { QRScanner } from './QRScanner';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: any) => void;
}

export function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Inventory', icon: LayoutDashboard },
    { id: 'logs', label: 'History', icon: History },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'shopping', label: 'Shopping', icon: ShoppingCart },
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-80 bg-white border-r border-zinc-100 p-8 sticky top-0 h-screen z-30">
        <div className="mb-12 px-2">
          <Logo />
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-[1.5rem] transition-all duration-300 group",
                activeTab === item.id 
                  ? "bg-brand-primary text-white shadow-premium" 
                  : "text-brand-gray hover:bg-zinc-50 hover:text-brand-primary"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-transform duration-300",
                activeTab === item.id ? "scale-110" : "group-hover:scale-110"
              )} />
              <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-8 border-t border-zinc-100">
          <button
            onClick={() => setIsScannerOpen(true)}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-brand-primary/5 text-brand-primary rounded-[1.5rem] hover:bg-brand-primary hover:text-white transition-all border border-brand-primary/10 group"
          >
            <QrCode className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="text-[11px] font-black uppercase tracking-widest">Scan QR</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-12 max-w-7xl mx-auto w-full pb-24 md:pb-12">
        {children}
      </main>

      {/* QR Scanner Modal */}
      {isScannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-primary/20 backdrop-blur-sm">
          <div className="bg-white rounded-[3rem] shadow-premium w-full max-w-lg overflow-hidden relative">
            <button 
              onClick={() => setIsScannerOpen(false)}
              className="absolute top-6 right-6 z-10 p-2 bg-zinc-100 rounded-full hover:bg-brand-pink hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="p-10">
              <div className="mb-8">
                <h3 className="text-2xl font-black tracking-tighter text-brand-primary uppercase">QR Scanner</h3>
                <p className="text-xs text-brand-gray font-bold uppercase tracking-widest mt-1">Scan spool QR code to manage</p>
              </div>
              <QRScanner 
                onScan={(id) => {
                  setIsScannerOpen(false);
                  setActiveTab('dashboard');
                  window.dispatchEvent(new CustomEvent('open-filament-detail', { detail: { id } }));
                }} 
              />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-zinc-200 px-6 py-3 flex items-center justify-around z-40 pb-safe">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "p-3 rounded-2xl transition-all",
              activeTab === item.id ? "bg-brand-primary text-white shadow-lg" : "text-brand-gray"
            )}
          >
            <item.icon className="w-6 h-6" />
          </button>
        ))}
        <button
          onClick={() => setIsScannerOpen(true)}
          className="p-3 bg-brand-primary/5 text-brand-primary rounded-2xl border border-brand-primary/10"
        >
          <QrCode className="w-6 h-6" />
        </button>
      </nav>
    </div>
  );
}
