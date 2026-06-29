import { useState } from 'react';
import { DonationReport, PaymentMethod } from '../types';
import { ShieldCheck, Clock, Search, Heart, Image as ImageIcon, Sparkles, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DonationFeedProps {
  donations: DonationReport[];
}

export default function DonationFeed({ donations }: DonationFeedProps) {
  const [filterMethod, setFilterMethod] = useState<'all' | PaymentMethod>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeReceipt, setActiveReceipt] = useState<string | null>(null);

  // Filter and search
  const filteredDonations = donations.filter(item => {
    const matchesMethod = filterMethod === 'all' || item.method === filterMethod;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.reference.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesMethod && matchesSearch;
  });

  return (
    <div id="donation-feed-card" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      {/* Header and counter */}
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center">
          <span class="w-1.5 h-3.5 bg-red-600 inline-block mr-2 rounded-sm"></span>
          Transparencia: Reportes Recientes
        </h3>
        <span class="bg-red-50 text-red-600 font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
          {filteredDonations.length} items
        </span>
      </div>

      <p class="text-xs text-slate-500 leading-normal">
        Historial en tiempo real de aportes recibidos y reportados. Los nuevos registros entran en estado de revisión y son aprobados en minutos.
      </p>

      {/* Filter and Search controls */}
      <div class="space-y-2">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
          <input
            id="donation-feed-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre o referencia..."
            class="w-full border border-slate-200 rounded-xl pl-9 pr-3.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-slate-50/50 text-slate-700 font-medium"
          />
        </div>

        {/* Filter buttons */}
        <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-1 shrink-0 flex items-center gap-1">
            <Filter class="w-3 h-3" /> Filtrar:
          </span>
          {[
            { id: 'all', label: 'Todos' },
            { id: 'gpay', label: 'Google Pay' },
            { id: 'binance', label: 'Binance Pay' }
          ].map((btn) => (
            <button
              key={btn.id}
              id={`filter-btn-${btn.id}`}
              type="button"
              onClick={() => setFilterMethod(btn.id as 'all' | PaymentMethod)}
              class={`px-3 py-1 text-[11px] font-bold rounded-lg border transition-all shrink-0 ${
                filterMethod === btn.id
                  ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed List */}
      <div class="space-y-2.5 max-h-[280px] overflow-y-auto pr-1.5 custom-scrollbar">
        <AnimatePresence initial={false}>
          {filteredDonations.length > 0 ? (
            filteredDonations.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                class="border border-slate-100 rounded-xl p-3 bg-slate-50 hover:bg-slate-100/50 transition duration-150 flex flex-col gap-2 relative overflow-hidden"
              >
                {item.status === 'pendiente' && (
                  <div class="absolute left-0 top-0 h-full w-1 bg-amber-500" />
                )}
                {item.status === 'verificado' && (
                  <div class="absolute left-0 top-0 h-full w-1 bg-emerald-500" />
                )}

                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-1.5">
                    <span class="font-black text-xs text-slate-800">{item.name}</span>
                    <span class={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md shrink-0 font-mono ${
                      item.method === 'gpay'
                        ? 'bg-teal-100 text-teal-800 border border-teal-200/50'
                        : 'bg-amber-100 text-amber-800 border border-amber-200/50'
                    }`}>
                      {item.method === 'gpay' ? 'GPAY' : 'BINANCE'}
                    </span>
                  </div>
                  <span class="font-black text-xs text-slate-900">${item.amount.toLocaleString()} USD</span>
                </div>

                <div class="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                  <div class="flex items-center gap-2">
                    <span class="font-mono">Ref: <span class="text-slate-600 font-bold">{item.reference}</span></span>
                    {item.receiptUrl && (
                      <button
                        type="button"
                        onClick={() => setActiveReceipt(activeReceipt === item.receiptUrl ? null : (item.receiptUrl || null))}
                        class="text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5 underline transition"
                      >
                        <ImageIcon class="w-3 h-3" /> Ver comprobante
                      </button>
                    )}
                  </div>
                  <span class="font-mono text-right">{item.timestamp}</span>
                </div>

                {/* Status Indicator */}
                <div class="flex items-center justify-between pt-1 border-t border-slate-200/50 mt-0.5">
                  <span class="text-[9px] text-slate-400 font-medium font-mono">
                    Auditado por RAC-VE
                  </span>
                  
                  {item.status === 'verificado' ? (
                    <span class="text-[9px] text-emerald-700 bg-emerald-100 border border-emerald-200/60 font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                      <ShieldCheck class="w-3 h-3 text-emerald-600" /> Verificado
                    </span>
                  ) : (
                    <span class="text-[9px] text-amber-700 bg-amber-100 border border-amber-200/60 font-bold px-1.5 py-0.5 rounded flex items-center gap-1 animate-pulse">
                      <Clock class="w-3 h-3 text-amber-600" /> Verificando...
                    </span>
                  )}
                </div>

                {/* Receipt Preview Collapsible */}
                {activeReceipt === item.receiptUrl && item.receiptUrl && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border border-slate-200 rounded-lg overflow-hidden bg-white mt-1 p-1 flex justify-center"
                  >
                    <img src={item.receiptUrl} alt="Comprobante" className="max-h-48 object-contain rounded" />
                  </motion.div>
                )}
              </motion.div>
            ))
          ) : (
            <div class="text-center py-8 text-slate-400 space-y-1 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              <Heart class="w-5 h-5 mx-auto text-slate-300" />
              <p class="text-xs font-bold">No se encontraron reportes</p>
              <p class="text-[10px] text-slate-400">Intenta cambiar los filtros de búsqueda</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Security notice */}
      <div class="bg-emerald-50/50 border border-emerald-200/40 rounded-xl p-3 flex items-start gap-2 text-[10px] text-emerald-800 leading-normal">
        <ShieldCheck class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <span class="font-bold">Privacidad Garantizada:</span> Puedes elegir reportar de forma totalmente anónima. RAC-VE resguarda la privacidad de cada héroe de forma estricta.
        </div>
      </div>
    </div>
  );
}
