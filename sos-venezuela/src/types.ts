export type PaymentMethod = 'gpay' | 'binance';

export interface DonationReport {
  id: string;
  name: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  timestamp: string;
  status: 'verificado' | 'pendiente';
  receiptUrl?: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}
