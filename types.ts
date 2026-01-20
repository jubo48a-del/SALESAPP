
export type ApplicationType = 'Birth Registration' | 'NID' | 'Kharij' | 'BMET' | 'PDO' | 'Other';
export type PaymentMethod = 'Cash' | 'Bkash' | 'Nagad' | 'Bank' | 'Due';

export interface Sale {
  id: string;
  date: number;
  serviceName: string;
  customerName: string;
  amount: number;
  cost: number;
  profit: number;
  saved: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface ApplicationRecord {
  id: string;
  date: number;
  type: ApplicationType;
  customerName: string;
  phone: string;
  status: 'Pending' | 'In-Progress' | 'Completed' | 'Rejected';
  fee: number;
  cost: number;
  profit: number;
  notes?: string;
}

export interface DueRecord {
  id: string;
  customerName: string;
  phone: string;
  totalDue: number;
  paidAmount: number;
  history: DueHistoryItem[];
  createdAt: number;
  updatedAt: number;
}

export interface DueHistoryItem {
  id: string;
  date: number;
  amount: number;
  type: 'Initial' | 'Partial' | 'Settled';
  note?: string;
}

export interface DailySummary {
  date: string; // YYYY-MM-DD
  totalSales: number;
  totalProfit: number;
  totalSaved: number;
  appCount: number;
}
