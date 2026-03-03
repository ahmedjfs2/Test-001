import { Calendar as CalendarIcon } from 'lucide-react';

export function DateRangePicker() {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white border border-zinc-200 rounded-xl text-brand-gray shadow-sm">
      <CalendarIcon className="w-4 h-4" />
      <span className="text-[10px] font-black uppercase tracking-widest">Last 30 Days</span>
    </div>
  );
}
