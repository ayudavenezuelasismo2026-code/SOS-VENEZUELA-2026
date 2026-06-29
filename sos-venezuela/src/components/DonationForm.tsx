import React, { useState, useEffect, useRef } from 'react';
import { PaymentMethod, DonationReport } from '../types';
import { UploadCloud, CheckCircle, AlertCircle, FileText, Image, Trash2, Heart } from 'lucide-react';

interface DonationFormProps {
  selectedAmount: number;
  onAddDonation: (donation: Omit<DonationReport, 'id' | 'timestamp' | 'status'>) => void;
}

export default function DonationForm({ selectedAmount, onAddDonation }: DonationFormProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState<string>('25');
  const [method, setMethod] = useState<PaymentMethod>('gpay');
  const [reference, setReference] = useState('');
  const [receiptUrl, setReceiptUrl] = useState<string | undefined>(undefined);
  const [receiptName, setReceiptName] = useState<string>('');
  
  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);
  
  // Validation errors
  const [errors, setErrors] = useState<{ amount?: string; reference?: string }>({});
  
  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with calculator amount when it changes
  useEffect(() => {
    if (selectedAmount > 0) {
      setAmount(selectedAmount.toString());
    } else {
      setAmount('');
    }
  }, [selectedAmount]);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    
    // Check if image
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen (PNG, JPG o WEBP) como comprobante.');
      return;
    }

    setReceiptName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const removeReceipt = () => {
    setReceiptUrl(undefined);
    setReceiptName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    const newErrors: { amount?: string; reference?: string } = {};
    const parsedAmount = parseFloat(amount);
    
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = 'El monto debe ser un número mayor a cero.';
    }
    if (!reference.trim()) {
      newErrors.reference = 'Ingresa el número de referencia de tu transferencia.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Success - pass to parent
    onAddDonation({
      name: name.trim() || 'Anónimo',
      amount: parsedAmount,
      method,
      reference: reference.trim(),
      receiptUrl
    });

    // Reset state
    setName('');
    setReference('');
    removeReceipt();
    setErrors({});
  };

  return (
    <form id="donation-report-form" onSubmit={handleSubmit} class="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      <h3 class="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center">
        <span class="w-1.5 h-3.5 bg-red-600 inline-block mr-2 rounded-sm"></span>
        Paso 2: Reporta tu Donación
      </h3>

      <p class="text-xs text-slate-500 leading-normal">
        Una vez realizado tu envío por Google Pay o Binance Pay, completa este formulario para registrar tu aporte y actualizar el marcador público.
      </p>

      {/* Name/Alias */}
      <div>
        <label htmlFor="donor-name-input" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
          Nombre o Seudónimo <span class="text-slate-400 font-normal">(Opcional / Anónimo por defecto)</span>
        </label>
        <input
          id="donor-name-input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Juan Pérez / Familia Rivas / Solidario"
          class="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-slate-50/50 text-slate-800"
        />
      </div>

      {/* Amount & Method Row */}
      <div class="grid grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="donor-amount-input" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            Monto Enviado (USD)
          </label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">$</span>
            <input
              id="donor-amount-input"
              type="number"
              min="1"
              step="any"
              required
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) setErrors(prev => ({ ...prev, amount: undefined }));
              }}
              placeholder="Ej. 25"
              class={`w-full border ${
                errors.amount ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-red-500'
              } rounded-xl pl-6 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:border-transparent transition bg-slate-50/50 font-bold text-slate-800`}
            />
          </div>
          {errors.amount && (
            <p class="text-[10px] text-red-500 mt-1 flex items-center gap-1">
              <AlertCircle class="w-3 h-3" /> {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="donor-method-select" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            Canal Utilizado
          </label>
          <select
            id="donor-method-select"
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            class="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-slate-50/50 font-bold text-slate-700"
          >
            <option value="gpay">Google Pay (USD)</option>
            <option value="binance">Binance Pay ID</option>
          </select>
        </div>
      </div>

      {/* Transaction ID / Reference */}
      <div>
        <label htmlFor="donor-reference-input" class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
          ID o Código de Referencia / Transacción
        </label>
        <input
          id="donor-reference-input"
          type="text"
          required
          value={reference}
          onChange={(e) => {
            setReference(e.target.value);
            if (errors.reference) setErrors(prev => ({ ...prev, reference: undefined }));
          }}
          placeholder="Ingresa el identificador o correo de confirmación"
          class={`w-full border ${
            errors.reference ? 'border-red-300 focus:ring-red-500' : 'border-slate-200 focus:ring-red-500'
          } rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:border-transparent transition bg-slate-50/50 font-mono text-slate-800`}
        />
        {errors.reference && (
          <p class="text-[10px] text-red-500 mt-1 flex items-center gap-1">
            <AlertCircle class="w-3 h-3" /> {errors.reference}
          </p>
        )}
      </div>

      {/* Proof of Payment / File Upload */}
      <div>
        <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
          Comprobante de Captura <span class="text-slate-400 font-normal">(Opcional)</span>
        </label>
        
        {!receiptUrl ? (
          <div
            id="receipt-dropzone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-1 ${
              isDragging
                ? 'border-red-500 bg-red-50/50'
                : 'border-slate-200 hover:border-slate-300 bg-slate-50/30 hover:bg-slate-50/70'
            }`}
          >
            <UploadCloud className={`w-6 h-6 ${isDragging ? 'text-red-500 scale-110 animate-bounce' : 'text-slate-400'} transition-all`} />
            <p className="text-[11px] font-medium text-slate-600">
              Arrastra una captura de pantalla aquí o <span className="text-red-600 font-bold">explora archivos</span>
            </p>
            <p className="text-[9px] text-slate-400">Archivos JPG, PNG o WEBP (máx. 4MB)</p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileChange(e.target.files ? e.dataTransfer?.files?.[0] || e.target.files[0] : null)}
              accept="image/*"
              className="hidden"
            />
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl p-2.5 bg-slate-50 flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                <img src={receiptUrl} alt="Receipt preview" className="w-full h-full object-cover" />
              </div>
              <div className="overflow-hidden space-y-0.5">
                <p className="text-[11px] font-bold text-slate-700 truncate">{receiptName}</p>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded flex items-center gap-1 w-max">
                  <CheckCircle className="w-2.5 h-2.5" /> Comprobante adjuntado
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={removeReceipt}
              className="p-2 bg-white text-slate-400 hover:text-red-600 border border-slate-100 rounded-lg shadow-sm hover:shadow-md transition duration-150"
              title="Eliminar captura"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Disclaimer check */}
      <div className="bg-amber-50/50 border border-amber-200/50 rounded-xl p-3 flex items-start gap-2.5">
        <input
          id="transparency-confirm"
          type="checkbox"
          required
          defaultChecked
          className="mt-0.5 rounded text-red-600 focus:ring-red-500 border-amber-300 w-3.5 h-3.5 cursor-pointer accent-red-600"
        />
        <label htmlFor="transparency-confirm" className="text-[10px] text-slate-600 leading-normal cursor-pointer select-none">
          Confirmo que he transferido el monto indicado y que el ID de referencia es correcto. Autorizo el reporte público transparente de este donativo.
        </label>
      </div>

      {/* Submit Button */}
      <button
        id="submit-donation-report-btn"
        type="submit"
        class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition transform active:scale-[0.98] text-center text-xs uppercase tracking-widest flex items-center justify-center gap-1.5"
      >
        <Heart className="w-3.5 h-3.5 fill-white animate-pulse" />
        Registrar Donativo ♥
      </button>
    </form>
  );
}
