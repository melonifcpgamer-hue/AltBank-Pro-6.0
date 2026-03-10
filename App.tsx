import React, { useState, useEffect, useCallback } from 'react';
import { 
  LayoutDashboard, 
  CreditCard as CreditCardIcon, 
  ArrowRightLeft, 
  PiggyBank, 
  TrendingUp, 
  FileText, 
  UserCircle,
  LogOut,
  Menu,
  X,
  UserCog,
  BookOpen,
  User,
  DollarSign,
  Receipt,
  HelpCircle,
  Camera,
  Plus
} from 'lucide-react';
import { AppState, UserProfile, Transaction, TransactionType, PaymentMethod, Bill, Loan, CreditCard } from './types';
import { loadState, saveState } from './services/storage';

// Views
import DashboardView from './views/Dashboard';
import TransactionsView from './views/Transactions';
import CardsView from './views/Cards';
import LoansView from './views/Loans';
import PiggyBankView from './views/PiggyBank';
import ProfileView from './views/Profile';
import SettingsView from './views/Settings';
import CashBookView from './views/CashBook';
import SalaryView from './views/Salary';
import InvoicesView from './views/Invoices';
import BillsView from './views/Bills';
import HelpView from './views/Help';
import DailyExpensesView from './views/DailyExpenses';

// Auth Component - Login & Register
// Removed legacy AuthScreen as we use WelcomeScreen for quick setup

const LoadingScreen = () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-dark">
        <div className="w-12 h-12 border-4 border-[#0ea5e9] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="font-bold text-secondary animate-pulse">Carregando dados...</p>
    </div>
);

// Welcome / Quick Setup Screen
const WelcomeScreen = ({ onComplete }: { onComplete: (name: string, income: number, photoUrl: string) => void }) => {
  const [name, setName] = useState('');
  const [income, setIncome] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [step, setStep] = useState(1);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = () => {
    if (step === 1 && name.trim()) {
      setStep(2);
    } else if (step === 2 && income) {
      onComplete(name, parseFloat(income), photoUrl);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-dark p-6">
      <div className="w-full max-w-md bg-surface p-8 rounded-[2.5rem] shadow-xl border border-slate-200 animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-8">
          <img 
            src="./logo.png" 
            alt="AltBank Pro Logo" 
            className="w-32 h-32 mx-auto mb-4 object-contain drop-shadow-lg"
            referrerPolicy="no-referrer"
          />
          <h1 className="text-3xl font-black text-[#0ea5e9] mb-2 tracking-tighter italic">AltBank Pro</h1>
          <p className="text-secondary font-bold text-xs uppercase tracking-widest">
            Configuração Inicial
          </p>
        </div>

        <div className="space-y-6">
          {step === 1 && (
            <div className="space-y-4 animate-in slide-in-from-right duration-300">
               <div className="text-center">
                 <h2 className="text-xl font-bold text-dark mb-2">Como devemos te chamar?</h2>
                 <p className="text-sm text-secondary">Isso será usado no seu perfil.</p>
               </div>
               
               <div className="flex flex-col items-center mb-4">
                  <div className="relative group">
                    <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center text-secondary overflow-hidden border-2 border-slate-100 shadow-inner">
                      {photoUrl ? (
                        <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User size={32} />
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform border-2 border-white">
                      <Camera size={12} />
                      <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                    </label>
                  </div>
                  <p className="text-[10px] font-bold text-secondary mt-2 uppercase tracking-widest">Adicionar Foto (Opcional)</p>
               </div>

               <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={20} />
                  <input 
                    type="text" 
                    autoFocus
                    className="w-full bg-background border-none rounded-2xl p-4 pl-12 text-dark font-bold text-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-secondary/30"
                    placeholder="Seu Nome"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleNext()}
                  />
               </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in slide-in-from-right duration-300">
               <div className="text-center">
                 <h2 className="text-xl font-bold text-dark mb-2">Qual sua renda mensal?</h2>
                 <p className="text-sm text-secondary">Para calcularmos suas metas financeiras.</p>
               </div>
               <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary font-black text-xl">R$</span>
                  <input 
                    type="number" 
                    autoFocus
                    className="w-full bg-background border-none rounded-2xl p-4 pl-12 text-dark font-bold text-lg focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-secondary/30"
                    placeholder="0,00"
                    value={income}
                    onChange={e => setIncome(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleNext()}
                  />
               </div>
            </div>
          )}

          <button 
            onClick={handleNext}
            disabled={step === 1 ? !name.trim() : !income}
            className="w-full bg-[#0ea5e9] hover:opacity-90 text-white font-black py-4 rounded-2xl transition-all shadow-lg uppercase tracking-widest text-xs mt-6 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {step === 1 ? 'Continuar' : 'Começar a Usar'}
          </button>
        </div>
        
        <div className="mt-6 flex justify-center gap-2">
          <div className={`w-2 h-2 rounded-full transition-colors ${step === 1 ? 'bg-[#0ea5e9]' : 'bg-slate-200'}`}></div>
          <div className={`w-2 h-2 rounded-full transition-colors ${step === 2 ? 'bg-[#0ea5e9]' : 'bg-slate-200'}`}></div>
        </div>
      </div>
    </div>
  );
};

// Main App Layout
export default function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  // Initial Data Load (Async)
  useEffect(() => {
    const init = async () => {
        // Check for existing local user
        const storedUser = localStorage.getItem('altbank_local_user_profile');
        
        if (storedUser) {
            // User exists, load their data
            const userProfile = JSON.parse(storedUser);
            const localState = loadState(userProfile.email); // Using email as key for consistency
            setState({ 
                ...localState, 
                user: userProfile,
                recurringBills: localState.recurringBills || []
            });
        } else {
            // No user found, show welcome screen
            setShowWelcome(true);
        }
    };
    init();
  }, []);

  // Sync on change
  useEffect(() => {
    if (state && state.user && state.user.email) {
        setIsSyncing(true);
        saveState(state.user.email, state);
        setTimeout(() => setIsSyncing(false), 500);
    }
  }, [state]);

  const handleWelcomeComplete = (name: string, income: number, photoUrl: string) => {
      const newUser: UserProfile = {
          name,
          email: 'local@offline.app', // Default internal ID
          estimatedIncome: income,
          uid: 'local_' + Date.now(),
          photoUrl
      };

      // Save user profile permanently
      localStorage.setItem('altbank_local_user_profile', JSON.stringify(newUser));

      // Initialize state
      const initialState = loadState(newUser.email);
      setState({ ...initialState, user: newUser });
      setShowWelcome(false);
  };

  const handleLogout = () => {
    // For "Reset App" functionality - Definitive clear
    if (window.confirm("ATENÇÃO: Isso apagará permanentemente todos os seus dados (transações, cartões, faturas, etc) deste dispositivo. Tem certeza que deseja continuar?")) {
        localStorage.clear();
        window.location.reload(); // Hard reload to ensure fresh start
    }
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    if (!state?.user) return;
    const newUser = { ...state.user, ...data };
    
    // Update state
    setState(prev => prev ? ({ ...prev, user: newUser }) : null);
    
    // Update backup if it exists to keep it fresh
    localStorage.setItem('altbank_last_profile', JSON.stringify(newUser));
  };

  // State Updaters
  useEffect(() => {
    if (state?.user?.theme) {
      document.documentElement.setAttribute('data-theme', state.user.theme);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [state?.user?.theme]);

  const addTransaction = (t: Transaction) => {
    setState(prev => prev ? ({
      ...prev,
      transactions: [t, ...prev.transactions]
    }) : null);
  };

  const deleteTransaction = (id: string) => {
    setState(prev => prev ? ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id)
    }) : null);
  };

  const updateTransaction = (id: string, updatedData: Partial<Transaction>) => {
    setState(prev => {
      if (!prev) return null;
      return {
        ...prev,
        transactions: prev.transactions.map(t => t.id === id ? { ...t, ...updatedData } : t)
      };
    });
  };

  const updatePiggyBank = (amount: number, type: 'DEPOSIT' | 'WITHDRAW') => {
    setState(prev => {
      if (!prev) return null;
      // Logic: 
      // DEPOSIT -> Removes money from Main Balance (Expense) -> Adds to PiggyBank
      // WITHDRAW -> Adds money to Main Balance (Income) -> Removes from PiggyBank
      
      if (type === 'WITHDRAW' && prev.piggyBank.balance < amount) return prev;
      
      const newPiggyBalance = type === 'DEPOSIT' 
        ? prev.piggyBank.balance + amount 
        : prev.piggyBank.balance - amount;
      
      // Create a mirroring transaction for the main ledger
      const ledgerTransaction: Transaction = {
          id: Date.now().toString(),
          description: type === 'DEPOSIT' ? 'Guardado no Cofrinho' : 'Resgate do Cofrinho',
          amount: amount,
          // Deposit is an expense for the checking account, Withdraw is income for the checking account
          type: type === 'DEPOSIT' ? TransactionType.EXPENSE : TransactionType.INCOME,
          category: 'Investimento',
          date: new Date().toISOString(),
          paymentMethod: PaymentMethod.DEBIT
      };

      return {
        ...prev,
        transactions: [ledgerTransaction, ...prev.transactions],
        piggyBank: {
          balance: newPiggyBalance,
          history: [
            {
              id: Date.now().toString(),
              type,
              amount,
              date: new Date().toISOString()
            },
            ...prev.piggyBank.history
          ]
        }
      };
    });
  };

  const payLoanInstallment = (loanId: string, customDate?: string) => {
    setState(prev => {
        if (!prev) return null;
        return {
            ...prev,
            loans: prev.loans.map(loan => {
                if (loan.id !== loanId) return loan;
                if (loan.paidInstallments >= loan.totalInstallments) return loan;

                // Calculate next due date
                let nextDueDate = loan.nextDueDate;
                if (nextDueDate) {
                  const currentNext = new Date(nextDueDate);
                  const originalDay = currentNext.getDate();
                  const nextMonth = new Date(currentNext.getFullYear(), currentNext.getMonth() + 1, 1);
                  const maxDay = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate();
                  nextMonth.setDate(Math.min(originalDay, maxDay));
                  nextDueDate = nextMonth.toISOString();
                } else {
                  // Fallback for old loans: set to next month's due day
                  const now = new Date();
                  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, loan.dueDay || 10);
                  nextDueDate = nextMonth.toISOString();
                }

                return {
                  ...loan,
                  remainingAmount: Math.max(0, (loan.totalInstallments - (loan.paidInstallments + 1)) * loan.installmentValue),
                  paidInstallments: loan.paidInstallments + 1,
                  nextDueDate
                };
            }),
            transactions: [
                {
                    id: Date.now().toString(),
                    description: `Pagamento Parcela: ${prev.loans.find(l => l.id === loanId)?.name}`,
                    amount: prev.loans.find(l => l.id === loanId)?.installmentValue || 0,
                    type: TransactionType.EXPENSE,
                    category: 'Empréstimos',
                    date: customDate || new Date().toISOString(),
                    paymentMethod: PaymentMethod.DEBIT
                },
                ...prev.transactions
            ]
        };
    });
  };

  // Loan CRUD handlers
  const addLoan = (loanData: any) => {
    const newLoan: Loan = {
      id: Date.now().toString(),
      name: loanData.description || loanData.name,
      totalAmount: loanData.totalAmount,
      remainingAmount: (loanData.totalInstallments - loanData.paidInstallments) * loanData.installmentValue,
      installmentValue: loanData.installmentValue,
      totalInstallments: loanData.totalInstallments,
      paidInstallments: loanData.paidInstallments,
      dueDay: loanData.dueDay, // Store due day
      startDate: loanData.startDate || new Date().toISOString(),
      nextDueDate: loanData.nextDueDate || loanData.startDate || new Date().toISOString()
    };
    setState(prev => prev ? ({ ...prev, loans: [...prev.loans, newLoan] }) : null);
  };

  const updateLoan = (id: string, loanData: Partial<Loan>) => {
    setState(prev => {
        if (!prev) return null;
        return {
            ...prev,
            loans: prev.loans.map(l => {
                if (l.id !== id) return l;
                const updated = { ...l, ...loanData };
                const data = loanData as any;
                if (data.description) updated.name = data.description;
                if (data.name) updated.name = data.name; 
                if (data.nextDueDate) updated.nextDueDate = data.nextDueDate;
                updated.remainingAmount = (updated.totalInstallments - updated.paidInstallments) * updated.installmentValue;
                return updated;
            })
        };
    });
  };

  const deleteLoan = (id: string) => {
    setState(prev => prev ? ({ ...prev, loans: prev.loans.filter(l => l.id !== id) }) : null);
  };

  // Bills Handlers
  const addBill = (billData: any) => {
      const newBill: Bill = {
          id: Date.now().toString(),
          description: billData.description,
          amount: billData.amount,
          dueDate: billData.dueDate,
          isFixed: billData.isFixed,
          isPaid: false,
          totalInstallments: billData.totalInstallments,
          paidInstallments: billData.paidInstallments || 0
      };
      
      setState(prev => {
          if (!prev) return null;
          if (billData.isFixed || (billData.totalInstallments && billData.totalInstallments > 0)) {
              return { ...prev, recurringBills: [...(prev.recurringBills || []), newBill] };
          }
          return { ...prev, bills: [...prev.bills, newBill] };
      });
  };

  const deleteBill = (id: string) => {
      setState(prev => prev ? ({ 
          ...prev, 
          bills: prev.bills.filter(b => b.id !== id),
          recurringBills: (prev.recurringBills || []).filter(b => b.id !== id)
      }) : null);
  };

  const updateBill = (id: string, data: Partial<Bill>) => {
      setState(prev => {
          if (!prev) return null;
          return {
              ...prev,
              bills: prev.bills.map(b => b.id === id ? { ...b, ...data } : b),
              recurringBills: (prev.recurringBills || []).map(b => b.id === id ? { ...b, ...data } : b)
          };
      });
  };

  // Updated Pay Bill to simply toggle paid status
  const payBill = (billId: string) => {
    setState(prev => {
        if (!prev) return null;
        
        // Check if it's a normal bill
        const billToPay = prev.bills.find(b => b.id === billId);
        if (billToPay) {
            if (billToPay.isPaid) return prev;
            return {
                ...prev,
                bills: prev.bills.map(b => b.id === billId ? { ...b, isPaid: true } : b)
            };
        }

        // Check if it's a recurring/installment bill
        const recurringToPay = (prev.recurringBills || []).find(b => b.id === billId);
        if (recurringToPay && recurringToPay.totalInstallments) {
            return {
                ...prev,
                recurringBills: (prev.recurringBills || []).map(b => 
                    b.id === billId ? { ...b, paidInstallments: (b.paidInstallments || 0) + 1 } : b
                )
            };
        }

        return prev;
    });
  }

  // Cards handlers
  const addCard = (cardData: any) => {
    const newCard: CreditCard = {
        id: Date.now().toString(),
        name: cardData.institution,
        limit: cardData.limit,
        dueDay: cardData.dueDate,
        color: cardData.color,
        additionalLimit: cardData.additionalLimit
    };
    setState(prev => prev ? ({ ...prev, cards: [...prev.cards, newCard] }) : null);
  };

  const deleteCard = (id: string) => {
    setState(prev => {
        if (!prev) return null;
        const cardToDelete = prev.cards.find(c => c.id === id);
        const cardName = cardToDelete ? cardToDelete.name : '';

        return {
            ...prev,
            cards: prev.cards.filter(c => c.id !== id),
            transactions: prev.transactions.filter(t => {
                // Remove if explicitly linked
                if (t.cardId === id) return false;
                
                // Remove if legacy link (Credit + Description starts with Card Name)
                // Only if cardId is missing to avoid false positives
                if (t.paymentMethod === PaymentMethod.CREDIT && !t.cardId && cardName && t.description.startsWith(cardName)) {
                    return false;
                }
                
                return true;
            })
        };
    });
  };

  if (!state && !showWelcome) {
      return <LoadingScreen />;
  }

  if (showWelcome) {
      return <WelcomeScreen onComplete={handleWelcomeComplete} />;
  }

  const NavItem = ({ id, icon: Icon, label }: any) => (
    <button
      onClick={() => {
        setCurrentView(id);
        setIsMobileMenuOpen(false);
      }}
      className={`flex items-center space-x-3 w-full p-3 rounded-lg transition-colors font-medium ${
        currentView === id 
          ? 'bg-primary/10 text-primary border-r-2 border-primary' 
          : 'text-secondary hover:bg-background hover:text-dark'
      }`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen bg-background text-dark overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 min-h-16 h-auto bg-surface border-b border-border flex items-center justify-between px-4 z-50 shadow-sm pt-[env(safe-area-inset-top)] pb-2 transition-all duration-200">
        <div className="flex items-center gap-2">
          <img 
            src="./logo.png" 
            alt="Logo" 
            className="w-8 h-8 object-contain"
            referrerPolicy="no-referrer"
          />
          <span className="text-xl font-bold text-[#0ea5e9]">AltBank Pro</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-secondary">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-surface border-r border-border transform transition-transform duration-200 z-40 shadow-sm flex flex-col
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static
        pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]
      `}>
        <div className="p-6 shrink-0">
          <div className="flex items-center gap-3">
            <img 
              src="./logo.png" 
              alt="AltBank Pro Logo" 
              className="w-10 h-10 object-contain drop-shadow-sm"
              referrerPolicy="no-referrer"
            />
            <h1 className="text-2xl font-bold text-[#0ea5e9] tracking-tight">
              AltBank
            </h1>
          </div>
        </div>

        <nav className="px-4 space-y-2 mt-4 flex-1 overflow-y-auto no-scrollbar pb-4">
          <NavItem id="dashboard" icon={LayoutDashboard} label="Visão Geral" />
          <NavItem id="daily" icon={Plus} label="Gasto do Dia a Dia" />
          <NavItem id="bills" icon={Receipt} label="Minhas Contas" />
          <NavItem id="salary" icon={DollarSign} label="Salário" />
          <NavItem id="cards" icon={CreditCardIcon} label="Cartões" />
          <NavItem id="invoices" icon={FileText} label="Faturas" />
          <NavItem id="transactions" icon={ArrowRightLeft} label="Extrato" />
          <NavItem id="cashbook" icon={BookOpen} label="Livro Caixa" />
          <NavItem id="loans" icon={TrendingUp} label="Empréstimos" />
          <NavItem id="piggy" icon={PiggyBank} label="Meu Cofrinho" />
          <NavItem id="profile" icon={UserCog} label="Meu Perfil" />
          <NavItem id="help" icon={HelpCircle} label="Ajuda" />
          <NavItem id="settings" icon={UserCog} label="Configurações" />
        </nav>

        <div className="p-4 border-t border-border bg-background/50 shrink-0">
          <div className="flex items-center gap-3 mb-4 cursor-pointer hover:bg-background p-2 rounded transition-colors" onClick={() => setCurrentView('profile')}>
            <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-primary shadow-sm overflow-hidden">
                {state?.user?.photoUrl ? (
                  <img src={state.user.photoUrl} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <UserCircle />
                )}
            </div>
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold text-dark truncate">{state?.user?.name || 'Usuário'}</p>
                <div className="flex items-center gap-1">
                   <div className="flex items-center gap-1" title="Modo Offline">
                       <div className="w-2 h-2 rounded-full bg-success"></div>
                       <span className="text-[10px] text-secondary font-medium">Local</span>
                   </div>
                </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen pt-[calc(4rem+env(safe-area-inset-top))] md:pt-0 bg-background pb-[env(safe-area-inset-bottom)]">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          {currentView === 'dashboard' && <DashboardView state={state} />}
          {currentView === 'daily' && <DailyExpensesView state={state} onAdd={addTransaction} />}
          {currentView === 'salary' && <SalaryView user={state.user} transactions={state.transactions} addTransaction={addTransaction} />}
          {currentView === 'invoices' && <InvoicesView cards={state.cards} transactions={state.transactions} addTransaction={addTransaction} deleteTransaction={deleteTransaction} />}
          {currentView === 'bills' && 
             <BillsView 
                bills={state.bills} 
                recurringBills={state.recurringBills || []}
                transactions={state.transactions}
                loans={state.loans}
                addBill={addBill} 
                deleteBill={deleteBill} 
                payBill={payBill}
                addTransaction={addTransaction}
                updateBill={updateBill}
                payLoanInstallment={payLoanInstallment}
             />
          }
          {currentView === 'transactions' && <TransactionsView state={state} onUpdate={updateTransaction} onDelete={deleteTransaction} />}
          {currentView === 'cashbook' && <CashBookView transactions={state.transactions} addTransaction={addTransaction} />}
          {currentView === 'cards' && <CardsView cards={state.cards} addCard={addCard} deleteCard={deleteCard} />}
          {currentView === 'loans' && 
            <LoansView 
              loans={state.loans} 
              addLoan={addLoan} 
              updateLoan={updateLoan} 
              deleteLoan={deleteLoan} 
              payInstallment={payLoanInstallment} 
            />}
          {currentView === 'piggy' && <PiggyBankView state={state} onUpdate={updatePiggyBank} />}
          {currentView === 'profile' && state.user && <ProfileView user={state.user} onUpdate={updateProfile} onReset={handleLogout} />}
          {currentView === 'settings' && state.user && (
            <SettingsView 
              user={state.user} 
              state={state}
              onUpdate={updateProfile} 
              onImport={(fullData: any) => {
                if (fullData.user && fullData.state) {
                  // Save user profile
                  localStorage.setItem('altbank_local_user_profile', JSON.stringify(fullData.user));
                  // Save app state
                  saveState(fullData.user.email, fullData.state);
                  // Reload app
                  window.location.reload();
                }
              }}
            />
          )}
          {currentView === 'help' && <HelpView />}
        </div>
      </main>
    </div>
  );
}