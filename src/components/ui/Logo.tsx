export function Logo() {
  return (
    <div className="flex items-center gap-4 group cursor-pointer">
      <div className="relative">
        <div className="w-12 h-12 brand-gradient rounded-2xl rotate-12 group-hover:rotate-[24deg] transition-transform duration-500 shadow-lg shadow-brand-primary/20" />
        <div className="absolute inset-0 w-12 h-12 border-2 border-brand-mint rounded-2xl -rotate-6 group-hover:-rotate-12 transition-transform duration-500" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
        </div>
      </div>
      <div>
        <h1 className="text-2xl font-black tracking-tighter text-brand-primary leading-none uppercase">
          Filament<span className="text-brand-mint">Flow</span>
        </h1>
        <p className="text-[8px] font-black text-brand-gray uppercase tracking-[0.2em] mt-1">Precision Inventory</p>
      </div>
    </div>
  );
}
