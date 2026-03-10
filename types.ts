
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export enum PaymentMethod {
  DEBIT = 'DEBIT', // Or Cash
  CREDIT = 'CREDIT',
  PIX = 'PIX',
  BOLETO = 'BOLETO',
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  date: string; // ISO String
  category: string;
  paymentMethod: PaymentMethod;
  cardId?: string; // If Credit
  installments?: {
    current: number;
    total: number;
  };
  isPast?: boolean; // New field for Retroactive/CashBook entries
  nextInvoice?: boolean; // If true, shifts the transaction to the next month's invoice
  billId?: string; // Link to a bill or recurring bill
}

export interface CreditCard {
  id: string;
  name: string; // This will store the Institution Name
  limit: number;
  dueDay: number;
  color: string;
  additionalLimit?: number; // New field for "Limite Adicional"
}

export interface Loan {
  id: string;
  name: string;
  totalAmount: number;
  remainingAmount: number;
  installmentValue: number;
  totalInstallments: number;
  paidInstallments: number;
  dueDay?: number; // Day of the month (1-31)
  startDate?: string; // ISO String of when the loan was created
  nextDueDate?: string; // ISO String of the next installment due date
}

export interface Bill {
  id: string;
  description: string; // Renamed from name to match new view
  amount: number;
  dueDate: string; // Changed from number (day) to string (ISO date)
  isFixed: boolean; // Fixed vs Monthly/Variable
  isPaid: boolean;
  totalInstallments?: number; // For "Contas a Prazo"
  paidInstallments?: number; // For "Contas a Prazo"
}

export interface PiggyBank {
  balance: number;
  history: {
    id: string;
    type: 'DEPOSIT' | 'WITHDRAW';
    amount: number;
    date: string;
  }[];
}

export interface UserProfile {
  uid?: string;
  name: string;
  email: string;
  estimatedIncome: number;
  theme?: 'default' | 'dark' | 'midnight' | 'emerald' | 'rose';
  photoUrl?: string;
}

export interface AppState {
  user: UserProfile | null;
  transactions: Transaction[];
  cards: CreditCard[];
  loans: Loan[];
  bills: Bill[];
  recurringBills: Bill[];
  piggyBank: PiggyBank;
}
