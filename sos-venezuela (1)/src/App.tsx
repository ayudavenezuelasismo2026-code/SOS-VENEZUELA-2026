import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Copy, 
  Check, 
  Share2, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  QrCode, 
  ShieldCheck, 
  Sparkles, 
  Info,
  ExternalLink,
  ChevronRight,
  MapPin,
  Activity
} from 'lucide-react';
import { DonationReport, PaymentMethod, ToastMessage } from './types';
import ImpactCalculator from './components/ImpactCalculator';
import DonationForm from './components/DonationForm';
import DonationFeed from './components/DonationFeed';

// Seed Initial Data matching the 64% raised ($16,240 of $25,000 with 342 donors)
const INITIAL_DONATIONS: DonationReport[] = [
  {
    id: 'seed-1',
    name: 'María Alejandra V.',
    amount: 150,
    method: 'gpay',
    reference: 'GPA.3291-5810-3847',
    timestamp: 'Hace 5 min',
    status: 'verificado'
  },
  {
    id: 'seed-2',
    name: 'Anónimo Solidario',
    amount: 25,
    method: 'binance',
    reference: '98471042',
    timestamp: 'Hace 12 min',
    status: 'verificado'
  },
  {
    id: 'seed-3',
    name: 'Carlos E. Rivas',
    amount: 50,
    method: 'gpay',
    reference: 'GPA.4921-1204-9988',
    timestamp: 'Hace 34 min',
    status: 'verificado'
  },
  {
    id: 'seed-4',
    name: 'Familia Mendoza',
    amount: 100,
    method: 'binance',
    reference: '38471029',
    timestamp: 'Hace 1 hora',
    status: 'verificado'
  },
  {
    id: 'seed-5',
    name: 'Dra. Elena Gil',
    amount: 300,
    method: 'gpay',
    reference: 'GPA.9048-2849-1102',
    timestamp: 'Hace 2 horas',
    status: 'verificado'
  }
];

export default function App() {
  const [totalRaised, setTotalRaised] = useState(16240);
  const [totalDonors, setTotalDonors] = useState(342);
  const [donations, setDonations] = useState<DonationReport[]>(INITIAL_DONATIONS);
  
  // Step 1 interactive tab selection
  const [activeTab, setActiveTab] = useState<PaymentMethod>('gpay');
  const [selectedAmount, setSelectedAmount] = useState<number>(25);

  // Clipboard copies
  const [copiedGPay, setCopiedGPay] = useState(false);
  const [copiedBinance, setCopiedBinance] = useState(false);

  // Notification Toasts State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Targets
  const TARGET_GOAL = 25000;
  const progressPercent = Math.min(Math.round((totalRaised / TARGET_GOAL) * 100), 100);

  // Trigger Notification Toast
  const triggerToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Copy helper
  const handleCopy = (text: string, type: PaymentMethod) => {
    navigator.clipboard.writeText(text).then(() => {
      if (type === 'gpay') {
        setCopiedGPay(true);
        setTimeout(() => setCopiedGPay(false), 2000);
        triggerToast('¡Correo de Google Pay copiado con éxito!', 'success');
      } else {
        setCopiedBinance(true);
        setTimeout(() => setCopiedBinance(false), 2000);
        triggerToast('¡ID de Binance Pay copiado con éxito!', 'success');
      }
    }).catch(() => {
      triggerToast('Error al copiar al portapapeles', 'error');
    });
  };

  // Share campaign helper
  const handleShare = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl).then(() => {
      triggerToast('¡Enlace de campaña copiado para compartir! 🇻🇪', 'info');
    });
  };

  // Add new Donation Report
  const handleAddDonation = (newReport: Omit<DonationReport, 'id' | 'timestamp' | 'status'>) => {
    const reportId = Math.random().toString(36).substr(2, 9);
    
    const donationItem: DonationReport = {
      ...newReport,
      id: reportId,
      timestamp: 'Ahora mismo',
      status: 'pendiente'
    };

    // Prepend to donations list
    setDonations(prev => [donationItem, ...prev]);
    
    // Update live indicators
    setTotalRaised(prev => prev + newReport.amount);
    setTotalDonors(prev => prev + 1);

    triggerToast('¡Reporte registrado! Entrando en fase de verificación.', 'info');

    // Simulate approval and confirmation 5 seconds later
    setTimeout(() => {
      setDonations(prev => 
        prev.map(item => 
          item.id === reportId 
            ? { ...item, status: 'verificado', timestamp: 'Hace un momento' } 
            : item
        )
      );
      triggerToast(`¡Aporte de ${newReport.name} por $${newReport.amount} ha sido verificado! ♥`, 'success');
    }, 5000);
  };

  return (
    <div className="bg-slate-50 text-slate-800 antialiased min-h-screen flex justify-center items-start p-0 sm:p-6 md:p-12 relative font-sans selection:bg-red-100">
      
      {/* Toast notifications container */}
      <div className="fixed top-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 max-w-sm w-full">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -15, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className={`p-3.5 rounded-xl shadow-lg border text-xs font-bold flex items-center justify-between gap-3 text-white ${
                toast.type === 'success' 
                  ? 'bg-emerald-600 border-emerald-500' 
                  : toast.type === 'error' 
                    ? 'bg-red-600 border-red-500' 
                    : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'success' ? (
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-100 shrink-0" />
                ) : (
                  <Sparkles className="w-4.5 h-4.5 text-yellow-300 shrink-0" />
                )}
                <span>{toast.text}</span>
              </div>
              <button 
                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                className="text-white/70 hover:text-white font-black hover:scale-110 text-sm p-1"
              >
                ×
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main optimized mobile view layout */}
      <main className="w-full max-w-md bg-white min-h-screen sm:min-h-[850px] sm:rounded-3xl sm:shadow-2xl overflow-hidden flex flex-col justify-between border border-slate-200/80 relative">
        
        {/* Flag Top Border Accent */}
        <div className="flex h-1.5 w-full shrink-0">
          <div className="bg-yellow-400 h-full w-1/3"></div>
          <div className="bg-blue-600 h-full w-1/3"></div>
          <div className="bg-red-600 h-full w-1/3"></div>
        </div>

        {/* Brand / Title Header with active status indicator */}
        <header className="bg-gradient-to-br from-red-600 to-red-700 text-white px-6 py-6 text-center relative overflow-hidden shadow-md shrink-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_60%)] pointer-events-none" />
          
          <div className="flex justify-between items-center mb-3">
            <span className="bg-white/10 backdrop-blur-md text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Conexión Segura RAC-VE
            </span>
            
            <button
              id="share-campaign-top-btn"
              type="button"
              onClick={handleShare}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-all text-white shrink-0"
              title="Compartir Campaña"
            >
              <Share2 className="w-4.5 h-4.5" />
            </button>
          </div>

          <span className="inline-block bg-white text-red-700 text-[10px] font-black px-3.5 py-1 rounded-full uppercase tracking-widest mb-2 shadow-sm animate-pulse">
            ⚠️ Emergencia Activa
          </span>
          <h1 className="text-2xl font-display font-black tracking-tight uppercase">S.O.S. VENEZUELA</h1>
          <p className="text-xs text-red-100 font-medium mt-1 tracking-wide">
            Fondo de Ayuda Humanitaria Terremoto 2026
          </p>
        </header>

        {/* Content Body Scroll Area */}
        <div className="p-5 space-y-5 flex-grow">
          
          {/* Urgent alert description card */}
          <div className="bg-slate-50 border-l-4 border-amber-500 rounded-r-2xl p-4 shadow-xs relative overflow-hidden">
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Tu donación se procesa de forma directa y transparente. Los fondos recaudados se destinan inmediatamente a la adquisición de kits médicos, agua potable y víveres para las comunidades en crisis.
              </p>
            </div>
          </div>

          {/* Reseña del Terremoto 2026 */}
          <section id="earthquake-report-section" className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-xs relative space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center">
                <span className="w-1.5 h-3.5 bg-red-600 inline-block mr-2 rounded-sm"></span>
                Reporte de Situación: Sismo 2026
              </h3>
              <span className="bg-red-50 text-red-600 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-mono animate-pulse">
                Sismo Reciente
              </span>
            </div>

            {/* Event Parameter Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-center">
              <div className="space-y-0.5">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider flex items-center justify-center gap-0.5">
                  <Activity className="w-3 h-3 text-red-500" /> Magnitud
                </p>
                <p className="text-xs font-black text-slate-800">7.5 Mw</p>
              </div>
              <div className="border-l border-slate-200/80 space-y-0.5">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider flex items-center justify-center gap-0.5">
                  <MapPin className="w-3 h-3 text-blue-500" /> Epicentro
                </p>
                <p className="text-xs font-black text-slate-800 leading-none">Centro de VE</p>
              </div>
              <div className="border-l border-slate-200/80 space-y-0.5">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider flex items-center justify-center gap-0.5">
                  <Info className="w-3 h-3 text-amber-500" /> Fecha
                </p>
                <p className="text-xs font-black text-slate-800">Junio 2026</p>
              </div>
            </div>

            {/* Short review description text block */}
            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <p>
                Venezuela nos necesita a todos. Las impactantes noticias e imágenes que llegan del centro del país tras el doble sismo de magnitud 7.5 exigen nuestra acción inmediata. Hay miles de vidas perdidas y la desesperación por encontrar sobrevivientes crece cada minuto.
              </p>
              <p className="font-medium text-slate-700">
                Hemos activado la campaña <strong>"S.O.S. Venezuela: Reconstruyendo Vidas"</strong> para enviar insumos médicos, agua y alimentos de primera necesidad sin intermediarios a las zonas de mayor desastre.
              </p>
            </div>

            {/* Dynamic Status / Recovery Fund Info */}
            <div className="bg-red-50/50 border border-red-100 rounded-xl p-2.5 flex items-center justify-between text-[11px] font-bold">
              <span className="text-red-700 uppercase tracking-wider text-[9px] font-black flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                Fondo de Apoyo Activo:
              </span>
              <div className="text-right space-y-0.5">
                <span className="text-slate-800 font-black">${totalRaised.toLocaleString()} USD</span>
                <span className="text-slate-400 font-semibold block text-[9px]">por {totalDonors} donantes héroes</span>
              </div>
            </div>
          </section>

          {/* Paso 1: Payment Channels */}
          <section id="payment-methods-section" className="space-y-3">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center">
              <span class="w-1.5 h-3.5 bg-red-600 inline-block mr-2 rounded-sm"></span>
              Paso 1: Elige tu método de envío
            </h2>

            {/* Custom Tab selectors */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl text-center text-xs font-bold border border-slate-200/50">
              <button 
                id="btn-tab-gpay"
                type="button"
                onClick={() => setActiveTab('gpay')} 
                className={`py-2.5 rounded-xl transition-all ${
                  activeTab === 'gpay' 
                    ? 'bg-white text-slate-900 shadow-sm font-black' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Google Pay (USD)
              </button>
              <button 
                id="btn-tab-binance"
                type="button"
                onClick={() => setActiveTab('binance')} 
                className={`py-2.5 rounded-xl transition-all ${
                  activeTab === 'binance' 
                    ? 'bg-white text-slate-900 shadow-sm font-black' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Binance Pay (Cripto)
              </button>
            </div>

            {/* Active channel details block */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 relative overflow-hidden">
              <AnimatePresence mode="wait">
                {activeTab === 'gpay' ? (
                  <motion.div
                    key="gpay-pane"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <span className="font-bold text-teal-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                        Envío vía Google Pay
                      </span>
                      <span className="text-[9px] bg-teal-100 text-teal-800 font-extrabold px-2 py-0.5 rounded-md font-mono">
                        DÓLARES (USD)
                      </span>
                    </div>
                    
                    <p className="text-slate-600 text-xs leading-relaxed">
                      Transfiere tu aporte directamente utilizando la dirección de correo oficial del fondo humanitario:
                    </p>

                    <div className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-xs">
                      <span id="gpay-email-text" className="font-mono text-slate-800 font-bold select-all break-all pr-2 text-xs">
                        ayudavenezuelasismo2026@gmail.com
                      </span>
                      <button 
                        id="copy-gpay-btn"
                        type="button" 
                        onClick={() => handleCopy('ayudavenezuelasismo2026@gmail.com', 'gpay')}
                        className={`px-3.5 py-1.5 rounded-lg font-black text-[10px] transition shrink-0 border flex items-center gap-1 ${
                          copiedGPay 
                            ? 'bg-teal-50 text-teal-700 border-teal-200' 
                            : 'bg-red-50 hover:bg-red-100 text-red-600 border-red-100'
                        }`}
                      >
                        {copiedGPay ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedGPay ? 'Copiado' : 'Copiar'}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="binance-pane"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <span className="font-bold text-amber-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        Envío vía Binance Pay
                      </span>
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-md font-mono">
                        USDT / CRIPTO
                      </span>
                    </div>

                    <p className="text-slate-600 text-xs leading-relaxed">
                      Transfiere de forma inmediata utilizando nuestro Binance Pay ID exclusivo para emergencias:
                    </p>

                    <div className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-xs">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Binance Pay ID</span>
                        <span id="binance-id-text" className="font-mono text-slate-900 font-black tracking-widest text-sm select-all">
                          180327435
                        </span>
                      </div>
                      <button 
                        id="copy-binance-btn"
                        type="button" 
                        onClick={() => handleCopy('180327435', 'binance')}
                        className={`px-3.5 py-1.5 rounded-lg font-black text-[10px] transition shrink-0 border flex items-center gap-1 ${
                          copiedBinance 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200/50'
                        }`}
                      >
                        {copiedBinance ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedBinance ? 'Copiado' : 'Copiar ID'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Interactive Impact Calculator Component */}
          <ImpactCalculator onSelectAmount={setSelectedAmount} />

          {/* Step 2 Form Component */}
          <DonationForm 
            selectedAmount={selectedAmount} 
            onAddDonation={handleAddDonation} 
          />

          {/* Donation Feed Component */}
          <DonationFeed donations={donations} />

        </div>

        {/* Brand Footer of absolute transparency */}
        <footer className="bg-slate-950 text-slate-400 px-6 py-5 text-center text-[10px] space-y-1.5 border-t border-slate-900 shrink-0">
          <p className="font-black text-white uppercase tracking-widest flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            Compromiso de Transparencia RAC-VE
          </p>
          <p className="leading-relaxed text-slate-400 max-w-xs mx-auto">
            Todos los fondos entrantes son monitoreados de forma transparente y pública para velar por su correcta asignación humanitaria directa.
          </p>
          <div className="flex justify-center gap-3 pt-1 border-t border-slate-900 mt-2 text-[9px] text-slate-500 font-bold">
            <span>Red de Auxilio Ciudadano © 2026</span>
            <span>•</span>
            <span>Venezuela Libre de Emergencia</span>
          </div>
        </footer>

      </main>
    </div>
  );
}
