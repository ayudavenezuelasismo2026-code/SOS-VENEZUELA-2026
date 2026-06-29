import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ShieldCheck, ShoppingBag, Droplets, Home, Sparkles } from 'lucide-react';

interface ImpactCalculatorProps {
  onSelectAmount: (amount: number) => void;
}

const IMPACTS = [
  {
    minAmount: 0,
    maxAmount: 19,
    title: "Kit de Higiene Personal",
    description: "Suministra jabón antibacterial, cepillo de dientes, alcohol gel y toallas de aseo para 1 damnificado.",
    icon: ShoppingBag,
    color: "bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100/50",
    iconBg: "bg-teal-100 text-teal-800"
  },
  {
    minAmount: 20,
    maxAmount: 45,
    title: "Canasta de Alimentos Familiar",
    description: "Abastece de harina, arroz, aceite, granos y enlatados a una familia de 4 personas por una semana.",
    icon: Heart,
    color: "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100/50",
    iconBg: "bg-rose-100 text-rose-800"
  },
  {
    minAmount: 46,
    maxAmount: 99,
    title: "Botiquín Médico de Emergencia",
    description: "Medicamentos de primera necesidad, analgésicos, vendas, gasas puras y antisépticos para primeros auxilios.",
    icon: ShieldCheck,
    color: "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/50",
    iconBg: "bg-emerald-100 text-emerald-800"
  },
  {
    minAmount: 100,
    maxAmount: 219,
    title: "Filtro Purificador de Agua",
    description: "Proporciona agua 100% limpia y segura para beber a una comunidad o familia grande por 3 meses.",
    icon: Droplets,
    color: "bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100/50",
    iconBg: "bg-sky-100 text-sky-800"
  },
  {
    minAmount: 220,
    maxAmount: Infinity,
    title: "Refugio Temporal Completo",
    description: "Lonas de alta densidad impermeables, mantas térmicas, colchonetas y kit de amarre para alojamiento de emergencia.",
    icon: Home,
    color: "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100/50",
    iconBg: "bg-indigo-100 text-indigo-800"
  }
];

export default function ImpactCalculator({ onSelectAmount }: ImpactCalculatorProps) {
  const [amount, setAmount] = useState<number>(25);
  const [customInput, setCustomInput] = useState<string>("25");

  const currentImpact = IMPACTS.find(
    imp => amount >= imp.minAmount && amount <= imp.maxAmount
  ) || IMPACTS[0];

  const handlePresetClick = (val: number) => {
    setAmount(val);
    setCustomInput(val.toString());
    onSelectAmount(val);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valStr = e.target.value;
    setCustomInput(valStr);
    const parsed = parseInt(valStr, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      setAmount(parsed);
      onSelectAmount(parsed);
    } else if (valStr === '') {
      setAmount(0);
      onSelectAmount(0);
    }
  };

  return (
    <div id="impact-calculator-card" class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center">
          <span class="w-1.5 h-3.5 bg-red-600 inline-block mr-2 rounded-sm"></span>
          Simulador de Impacto Humanitario
        </h3>
        <span class="text-[10px] text-slate-400 font-bold flex items-center gap-1 font-mono">
          <Sparkles class="w-3 h-3 text-amber-500 animate-pulse" />
          ESTIMACIÓN REAL
        </span>
      </div>

      <p class="text-xs text-slate-500 leading-normal">
        Selecciona o ingresa una cantidad en dólares para ver exactamente cómo se traducirá tu apoyo en ayuda directa sobre el terreno.
      </p>

      {/* Preset Buttons */}
      <div class="grid grid-cols-5 gap-1.5">
        {[10, 25, 50, 100, 250].map((preset) => (
          <button
            key={preset}
            id={`preset-btn-${preset}`}
            type="button"
            onClick={() => handlePresetClick(preset)}
            class={`py-2 text-xs font-black rounded-xl border transition-all ${
              amount === preset
                ? 'bg-red-600 border-red-600 text-white shadow-md'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            ${preset}
          </button>
        ))}
      </div>

      {/* Custom Input */}
      <div class="relative">
        <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-black text-sm">$</span>
        <input
          id="custom-impact-amount-input"
          type="number"
          min="0"
          value={customInput}
          onChange={handleInputChange}
          placeholder="Ingresar otro monto..."
          class="w-full border border-slate-200 rounded-xl pl-7 pr-12 py-2.5 text-sm font-black focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-slate-50/50 text-slate-800"
        />
        <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 font-mono">USD</span>
      </div>

      {/* Live Impact Card Display */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentImpact.title}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
          class={`border rounded-xl p-3.5 flex items-start gap-3 transition-colors ${currentImpact.color}`}
        >
          <div class={`p-2 rounded-lg shrink-0 ${currentImpact.iconBg}`}>
            <currentImpact.icon class="w-5 h-5" />
          </div>
          <div class="space-y-0.5">
            <h4 class="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              {currentImpact.title}
              <span class="text-[9px] lowercase font-semibold text-slate-500">
                (Aporte de ${amount})
              </span>
            </h4>
            <p class="text-[11px] leading-relaxed text-slate-600">
              {currentImpact.description}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
