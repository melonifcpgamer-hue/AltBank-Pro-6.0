import React, { useState, useMemo, useRef, useEffect } from 'react';
import { CreditCard, Transaction, TransactionType, PaymentMethod } from '../types';
import { CreditCard as CardIcon, ChevronRight, ChevronLeft, Search, Plus, X, Landmark, CheckCircle, ListOrdered, Undo2, FileText } from 'lucide-react';

interface Props {
  cards: CreditCard[];
  transactions: Transaction[];
  addTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
}

const MONTHS_LIST = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

const getInvoiceMonthDate = (t: Transaction, card?: CreditCard) => {
    if (!card) {
        // Fallback for transactions without card linked (legacy)
        // Assume standard month unless nextInvoice is set
        const d = new Date(t.date);
        if (t.nextInvoice) {
            d.setMonth(d.getMonth() + 1);
        }
        return d;
    }

    const transactionDate = new Date(t.date);
    const dueDay = card.dueDay;
    
    // Closing day is approx 7 days before due date
    let closingDay = dueDay - 7;
    if (closingDay <= 0) {
        // If due day is early (e.g. 5th), closing day is in previous month (e.g. 28th)
        // Logic: If transaction day is >= closing day (of previous month relative to due date), it goes to this due date.
        // Let's simplify: Find the candidate invoice due date.
        // Candidate 1: Same month as transaction.
        // Candidate 2: Next month.
        // Candidate 3: Month after next.
    }

    // Robust Logic:
    // Find the first invoice due date where Closing Date > Transaction Date.
    // Actually, Invoice is target if Transaction Date < Closing Date of that Invoice.
    // Wait, if Transaction Date < Closing Date, it enters THAT invoice.
    // If Transaction Date >= Closing Date, it enters the NEXT invoice.

    // Let's iterate from the transaction month forward.
    let targetDate = new Date(transactionDate.getFullYear(), transactionDate.getMonth(), dueDay);
    
    // Check if transaction belongs to this month's due date (which might be in the past or future)
    // We need to find the specific Due Date X where:
    // ClosingDate(X-1) <= TransactionDate < ClosingDate(X)
    // Where ClosingDate(X) = DueDate(X) - 7 days.

    // Let's start checking from the invoice of the transaction's month
    // If due day is 5, and transaction is 28/02.
    // Invoice Feb: 05/02. Closing: 29/01.
    // Invoice Mar: 05/03. Closing: 26/02.
    // Invoice Abr: 05/04. Closing: 29/03.
    
    // Trans 28/02 >= Closing Mar (26/02)? Yes. So it's NOT Mar. It's Apr.
    
    // Algorithm:
    // Start with a candidate invoice date in the same month as the transaction
    let candidateDueDate = new Date(transactionDate.getFullYear(), transactionDate.getMonth(), dueDay);
    
    // If the candidate due date is in the past relative to transaction, move to next month immediately?
    // Not necessarily. If trans is 01/02 and due is 05/02. It might be in 05/02.
    
    // Calculate closing date for this candidate
    // Closing date is 7 days before the due date
    let closingDate = new Date(candidateDueDate);
    closingDate.setDate(candidateDueDate.getDate() - 7);
    
    // If transaction is AFTER or ON the closing date, it bumps to the next invoice
    if (transactionDate >= closingDate) {
        candidateDueDate.setMonth(candidateDueDate.getMonth() + 1);
        // Re-check?
        // If due day is 05. Trans 28/02.
        // Candidate 1: 05/02. Closing 29/01.
        // 28/02 >= 29/01. Bump to 05/03.
        
        // Candidate 2: 05/03. Closing 26/02.
        // 28/02 >= 26/02. Bump to 05/04.
        
        // We need a loop or a second check for early-month due dates.
        closingDate = new Date(candidateDueDate);
        closingDate.setDate(candidateDueDate.getDate() - 7);
        
        if (transactionDate >= closingDate) {
            candidateDueDate.setMonth(candidateDueDate.getMonth() + 1);
        }
    } else {
        // If transaction is BEFORE closing date of current month invoice.
        // Example: Trans 01/02. Due 05/02. Closing 29/01.
        // 01/02 >= 29/01? Yes. Bump to 05/02?
        // Wait, initial candidate was 05/02.
        // Closing 29/01.
        // 01/02 >= 29/01. It enters 05/02? No, if it's AFTER closing of PREVIOUS, it enters CURRENT.
        // If it's AFTER closing of CURRENT, it enters NEXT.
        
        // My logic above: "If transactionDate >= closingDate (of candidate), bump".
        // Candidate 05/02. Closing 29/01.
        // Trans 01/02. 01/02 >= 29/01. Bump to 05/03?
        // NO. 01/02 belongs to 05/02.
        
        // Correct Logic:
        // An invoice covers the period: [Previous Closing + 1, Current Closing]
        // Find the invoice where Transaction Date <= Current Closing.
        
        // Let's try again.
        // We want to find the Invoice Due Date.
        // Let's test candidate = Month of Transaction.
        // Closing = Candidate - 7.
        // If Trans > Closing, then it belongs to Next Month (or Next Next).
        
        // Example 1: Due 15. Trans 12/02.
        // Candidate: 15/02. Closing: 08/02.
        // 12/02 > 08/02. Bump to 15/03. Correct.
        
        // Example 2: Due 15. Trans 05/02.
        // Candidate: 15/02. Closing: 08/02.
        // 05/02 < 08/02. Keep 15/02. Correct.
        
        // Example 3: Due 05. Trans 28/02.
        // Candidate: 05/02. Closing: 29/01.
        // 28/02 > 29/01. Bump to 05/03.
        // Check 05/03. Closing: 26/02.
        // 28/02 > 26/02. Bump to 05/04. Correct.
        
        // Example 4: Due 05. Trans 01/02.
        // Candidate: 05/02. Closing: 29/01.
        // 01/02 > 29/01. Bump to 05/03.
        // WAIT. 01/02 should be in 05/02?
        // If Closing is 29/01. 01/02 is AFTER closing. So it goes to 05/03?
        // Yes, usually. If you buy on 01/02 and card closes 29/01, you pay in March (05/03).
        // So the logic holds.
    }
    
    // Apply manual override
    if (t.nextInvoice) {
        candidateDueDate.setMonth(candidateDueDate.getMonth() + 1);
    }
    
    return candidateDueDate;
};

const InvoicesView: React.FC<Props> = ({ cards, transactions, addTransaction, deleteTransaction }) => {
  const currentYear = new Date().getFullYear();
  const [activeMonthIndex, setActiveMonthIndex] = useState(new Date().getMonth());
  const [activeTab, setActiveTab] = useState<'CARTÕES' | 'LANÇAMENTOS'>('CARTÕES');
  const [showAdd, setShowAdd] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [selectedCardId, setSelectedCardId] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseVal, setExpenseVal] = useState('');
  const [installments, setInstallments] = useState('1');
  const [category, setCategory] = useState('Compras');

  // Pre-calculate monthly stats for all months to optimize limit and paid status logic
  const monthlyStats = useMemo(() => {
    const stats = new Map<string, { total: number, paid: number }>();
    
    transactions.forEach(t => {
      if (t.paymentMethod === PaymentMethod.CREDIT) {
        const card = cards.find(c => c.id === t.cardId);
        const targetDate = getInvoiceMonthDate(t, card);
        const key = `${MONTHS_LIST[targetDate.getMonth()]}-${targetDate.getFullYear()}`;
        const s = stats.get(key) || { total: 0, paid: 0 };
        s.total += t.amount;
        stats.set(key, s);
      }
      if (t.paymentMethod === PaymentMethod.DEBIT && t.category === 'Pagamento de Fatura') {
        const parts = t.description.split(' ');
        if (parts.length >= 4) {
          const key = `${parts[2]}-${parts[3]}`;
          const s = stats.get(key) || { total: 0, paid: 0 };
          s.paid += t.amount;
          stats.set(key, s);
        }
      }
    });
    return stats;
  }, [transactions, cards]);

  // Stats for the currently viewed month
  const currentMonthKey = `${MONTHS_LIST[activeMonthIndex]}-${currentYear}`;
  const currentMonthStats = monthlyStats.get(currentMonthKey) || { total: 0, paid: 0 };
  const totalPaidForMonth = currentMonthStats.paid;

  useEffect(() => {
    if (scrollRef.current) {
      const activeEl = scrollRef.current.children[activeMonthIndex] as HTMLElement;
      if (activeEl) {
        scrollRef.current.scrollTo({ left: activeEl.offsetLeft - 100, behavior: 'smooth' });
      }
    }
  }, [activeMonthIndex]);

  const changeMonth = (dir: number) => {
    setActiveMonthIndex((prev) => (prev + dir + 12) % 12);
  };

  const filteredExpenses = useMemo(() => {
    return transactions.filter(t => {
      if (t.paymentMethod !== PaymentMethod.CREDIT) return false;
      
      const card = cards.find(c => c.id === t.cardId);
      const targetDate = getInvoiceMonthDate(t, card);
      
      return targetDate.getMonth() === activeMonthIndex && targetDate.getFullYear() === currentYear;
    });
  }, [transactions, activeMonthIndex, currentYear, cards]);

  const totalInvoice = filteredExpenses.reduce((s, t) => s + t.amount, 0);

  // Verifica se a fatura está paga (totalmente)
  const isCurrentMonthPaid = useMemo(() => {
    return totalInvoice > 0 && totalPaidForMonth >= totalInvoice;
  }, [totalInvoice, totalPaidForMonth]);

  const handleAddInvoiceExpense = () => {
    const totalVal = parseFloat(expenseVal);
    const numInstallments = parseInt(installments) || 1;
    if (!selectedCardId || !expenseDesc || isNaN(totalVal)) return;
    const card = cards.find(c => c.id === selectedCardId);
    if (!card) return;

    const installmentValue = totalVal / numInstallments;
    
    // Calcula uma data que cairá na fatura do mês visualizado para este cartão
    // A fatura do mês X (vencimento no dia card.dueDay do mês X)
    // fecha aproximadamente 7 dias antes do vencimento.
    const targetDueDate = new Date(currentYear, activeMonthIndex, card.dueDay, 12, 0, 0);
    const targetClosingDate = new Date(targetDueDate);
    targetClosingDate.setDate(targetDueDate.getDate() - 7);
    
    // Definimos a data da transação como 2 dias antes do fechamento para garantir que caia nesta fatura
    const baseDate = new Date(targetClosingDate);
    baseDate.setDate(targetClosingDate.getDate() - 2);

    for (let i = 0; i < numInstallments; i++) {
      // Cria a data para cada parcela a partir do mês visualizado
      const installmentDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + i, 10, 12, 0, 0);
      const dateStr = installmentDate.toISOString();
      
      const newTransaction: Transaction = {
        id: Date.now().toString() + Math.random().toString(), // Garante ID único no loop
        description: numInstallments > 1 
          ? `${card.name}: ${expenseDesc} (${i + 1}/${numInstallments})` 
          : `${card.name}: ${expenseDesc}`,
        amount: installmentValue,
        type: TransactionType.EXPENSE,
        paymentMethod: PaymentMethod.CREDIT,
        category: category,
        cardId: card.id,
        date: dateStr,
        installments: numInstallments > 1 ? { current: i + 1, total: numInstallments } : undefined
      };

      addTransaction(newTransaction);
    }

    setShowAdd(false);
    setExpenseDesc('');
    setExpenseVal('');
    setInstallments('1');
    setCategory('Compras');
  };

  const handlePayInvoice = () => {
    const balance = Math.max(0, totalInvoice - totalPaidForMonth);
    if (balance <= 0) return;
    
    const paymentTrans: Transaction = {
        id: Date.now().toString(),
        description: `Pagamento Fatura ${MONTHS_LIST[activeMonthIndex]} ${currentYear}`,
        amount: balance,
        type: TransactionType.EXPENSE, // Sai do saldo da conta
        paymentMethod: PaymentMethod.DEBIT,
        category: 'Pagamento de Fatura',
        date: new Date().toISOString()
    };

    addTransaction(paymentTrans);
  };

  const handleRevertPayment = () => {
    const paymentDesc = `Pagamento Fatura ${MONTHS_LIST[activeMonthIndex]} ${currentYear}`;
    const paymentTrans = transactions.find(t => t.description === paymentDesc);
    
    if (paymentTrans) {
      deleteTransaction(paymentTrans.id);
    }
  };

  const formatDateShort = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDate();
    const month = d.getMonth();
    return `${day} ${MONTHS_LIST[month]}`;
  };

  return (
    <div className="space-y-0 -mt-8 -mx-4 lg:-mx-6 min-h-screen bg-background">
      <div className="bg-surface border-b border-slate-200 flex items-center justify-between p-5 sticky top-0 z-20">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
              <FileText size={20} />
            </div>
            <div>
              <h1 className="font-black text-lg uppercase tracking-tighter text-dark">Fatura</h1>
              <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">Controle de Crédito</p>
            </div>
         </div>
      </div>

      <div className="relative border-b border-slate-200 bg-surface sticky top-[73px] z-10 flex items-center px-4">
        <button onClick={() => changeMonth(-1)} className="p-2 text-secondary hover:text-primary shrink-0">
          <ChevronLeft size={20} />
        </button>
        
        <div ref={scrollRef} className="flex overflow-x-auto p-4 gap-4 no-scrollbar flex-1 items-center">
          {MONTHS_LIST.map((m, idx) => (
            <button 
              key={m}
              onClick={() => setActiveMonthIndex(idx)}
              className={`px-6 py-2 rounded-full font-black text-[11px] whitespace-nowrap transition-all uppercase tracking-widest ${activeMonthIndex === idx ? 'bg-[#0ea5e9] text-white shadow-lg' : 'text-secondary hover:text-[#0ea5e9]'}`}
            >
              {m}
            </button>
          ))}
        </div>

        <button onClick={() => changeMonth(1)} className="p-2 text-secondary hover:text-primary shrink-0">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="bg-[#0ea5e9] pt-16 pb-12 px-8 text-white flex flex-col items-center justify-center space-y-4 transition-all duration-700">
         <div className="flex flex-col items-center space-y-1">
           <p className="text-white/60 text-[10px] font-black tracking-[0.4em] uppercase">VALOR EM ABERTO</p>
           <h2 className="text-5xl lg:text-6xl font-black tracking-tighter">R$ {Math.max(0, totalInvoice - totalPaidForMonth).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
         </div>
         
         <div className="flex flex-col items-center gap-3">
           <div className="bg-black/10 px-4 py-1.5 rounded-full text-[9px] font-bold border border-black/10">
             Mês de Referência: {MONTHS_LIST[activeMonthIndex]}
           </div>
           
           {!isCurrentMonthPaid ? (
             totalInvoice > 0 && (
               <button 
                 onClick={handlePayInvoice}
                 className="bg-black text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all shadow-xl shadow-black/20"
               >
                 <CheckCircle size={16} /> Pagar Fatura
               </button>
             )
           ) : (
             <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 bg-black/20 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest text-white shadow-inner">
                    <CheckCircle size={18} /> Fatura já paga
                </div>
                <button 
                  onClick={handleRevertPayment}
                  className="text-[9px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-colors flex items-center gap-1"
                >
                  <Undo2 size={12} /> Reverter Pagamento
                </button>
             </div>
           )}
         </div>
      </div>

      <div className="p-6 flex justify-center bg-surface border-b border-border">
         <div className="bg-background p-1.5 rounded-full flex w-full max-sm shadow-inner border border-border">
            <button 
              onClick={() => setActiveTab('CARTÕES')}
              className={`flex-1 py-2.5 rounded-full font-black text-[10px] uppercase transition-all tracking-widest ${activeTab === 'CARTÕES' ? 'bg-[#0ea5e9] text-white shadow-lg' : 'text-secondary'}`}
            >
              Por Cartão
            </button>
            <button 
              onClick={() => setActiveTab('LANÇAMENTOS')}
              className={`flex-1 py-2.5 rounded-full font-black text-[10px] uppercase transition-all tracking-widest ${activeTab === 'LANÇAMENTOS' ? 'bg-[#0ea5e9] text-white shadow-lg' : 'text-secondary'}`}
            >
              Lançamentos
            </button>
         </div>
      </div>

      <div className="bg-surface px-6 pb-40">
        {activeTab === 'LANÇAMENTOS' ? (
          <div className="divide-y divide-slate-100">
            {filteredExpenses.length === 0 ? (
              <div className="py-24 text-center opacity-30 flex flex-col items-center">
                 <Search size={40} className="mb-4 text-dark" />
                 <p className="font-black text-xs uppercase tracking-widest italic text-dark">Nenhum gasto em {MONTHS_LIST[activeMonthIndex]}</p>
              </div>
            ) : (() => {
              let remainingPaid = totalPaidForMonth;
              // Sort by date then ID to ensure chronological order of "consumption" of the paid amount
              const sortedExpenses = [...filteredExpenses].sort((a, b) => {
                const dateA = new Date(a.date).getTime();
                const dateB = new Date(b.date).getTime();
                if (dateA !== dateB) return dateA - dateB;
                return a.id.localeCompare(b.id);
              });

              return sortedExpenses.map(t => {
                // A transaction is considered paid if its amount is fully covered by the remaining paid balance
                const isPaid = remainingPaid >= t.amount - 0.01; // Small epsilon for float precision
                if (isPaid) {
                  remainingPaid -= t.amount;
                } else {
                  remainingPaid = 0;
                }

                return (
                  <div key={t.id} className="flex justify-between items-center py-5 transition-colors hover:bg-background/50 -mx-6 px-6">
                    <div className="flex items-center gap-4">
                      <p className="text-[10px] font-black text-secondary opacity-40 w-12 shrink-0">{formatDateShort(t.date)}</p>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-black text-dark uppercase tracking-tight">{t.description}</p>
                          {isPaid && (
                            <span className="bg-success/10 text-success text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest">Pago</span>
                          )}
                        </div>
                        <p className="text-[9px] font-bold text-primary tracking-widest uppercase">Crédito</p>
                      </div>
                    </div>
                    <p className={`text-sm font-black tracking-tighter ${isPaid ? 'text-success opacity-60' : 'text-dark'}`}>
                      R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                );
              });
            })()}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 py-6">
            {cards.length === 0 ? (
              <p className="text-center py-10 font-bold text-secondary uppercase text-[10px]">Sem cartões cadastrados.</p>
            ) : (
              cards.map(card => {
                // Gasto apenas neste mês selecionado para exibição informativa
                const cardSpentThisMonth = filteredExpenses
                  .filter(e => e.cardId === card.id || e.description.startsWith(card.name))
                  .reduce((s, e) => s + e.amount, 0);
                
                // Lógica de Limite Global: Somar todos os gastos no crédito deste cartão que não estejam pagos
                // Como o pagamento é global por mês, calculamos a proporção de dívida em aberto do mês
                const totalUnpaidSpent = Array.from(monthlyStats.entries()).reduce((acc, [key, stat]) => {
                    // Verificamos se este cartão tem gastos neste mês
                    const cardSpentInThisMonth = transactions.filter(t => {
                        if (t.paymentMethod !== PaymentMethod.CREDIT) return false;
                        if (t.cardId && t.cardId !== card.id) return false;
                        if (!t.cardId && !t.description.startsWith(card.name)) return false;
                        const tCard = cards.find(c => c.id === t.cardId);
                        const targetDate = getInvoiceMonthDate(t, tCard);
                        return `${MONTHS_LIST[targetDate.getMonth()]}-${targetDate.getFullYear()}` === key;
                    }).reduce((s, t) => s + t.amount, 0);

                    if (cardSpentInThisMonth === 0) return acc;

                    // Se o mês está totalmente pago, não consome limite
                    if (stat.paid >= stat.total) return acc;

                    // Se o mês está parcialmente pago, calculamos o saldo devedor proporcional deste cartão
                    // Para simplificar e ser justo: o pagamento abate o total global. 
                    // O que sobra de "unpaid" global é o que consome limite.
                    // Se o usuário tem 1000 de dívida total no mês e pagou 400, restam 600.
                    // Esses 600 são distribuídos entre os cartões que compõem a dívida.
                    const monthRemaining = Math.max(0, stat.total - stat.paid);
                    const cardProportion = cardSpentInThisMonth / stat.total;
                    
                    return acc + (monthRemaining * cardProportion);
                }, 0);

                const totalLimit = (card.limit || 0) + (card.additionalLimit || 0);
                const remaining = totalLimit - totalUnpaidSpent;
                
                // CÁLCULO INVERTIDO: Porcentagem do que SOBRA, não do que foi gasto.
                const availablePercentage = totalLimit > 0 ? Math.max(0, Math.min(100, (remaining / totalLimit) * 100)) : 0;

                return (
                  <div key={card.id} className="p-6 bg-background rounded-[2rem] border border-slate-100 flex flex-col gap-5">
                    <div className="flex justify-between items-center">
                       <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                             <CardIcon size={18} />
                          </div>
                          <div>
                            <p className="font-black text-xs uppercase tracking-tight text-dark">{card.name}</p>
                            <p className="text-[9px] font-bold text-secondary">Limite R$ {totalLimit.toLocaleString('pt-BR')}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">NO MÊS ({MONTHS_LIST[activeMonthIndex]})</p>
                          <p className={`font-black text-sm ${isCurrentMonthPaid ? 'text-primary' : 'text-dark'}`}>
                            R$ {Math.max(0, cardSpentThisMonth - (cardSpentThisMonth > 0 && isCurrentMonthPaid ? cardSpentThisMonth : 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            {isCurrentMonthPaid && <span className="ml-1 text-[8px]">(PAGO)</span>}
                          </p>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                          <span className={`${availablePercentage < 20 ? 'text-danger' : 'text-success'}`}>
                             LIMITE LIVRE: R$ {Math.max(0, remaining).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <span className="text-secondary">{Math.round(availablePercentage)}% DISPONÍVEL</span>
                       </div>
                       <div className="h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                          <div 
                            className={`h-full transition-all duration-1000 ${availablePercentage < 20 ? 'bg-danger' : 'bg-success'}`} 
                            style={{ width: `${availablePercentage}%` }}
                          />
                       </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <button 
        onClick={() => setShowAdd(true)}
        className="fixed bottom-8 right-8 z-50 bg-[#0ea5e9] text-white p-5 rounded-full font-black flex items-center gap-2 shadow-2xl hover:scale-110 active:scale-95 transition-all"
      >
        <Plus size={24} />
        <span className="hidden lg:inline text-sm pr-2 uppercase tracking-widest">Novo Gasto</span>
      </button>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-surface p-8 lg:p-10 rounded-[2.5rem] shadow-2xl border border-slate-200 w-full max-w-lg relative">
              <h3 className="text-2xl font-black mb-8 flex items-center gap-3 uppercase tracking-tighter text-dark">
                <Landmark className="text-primary" /> LANÇAR COMPRA
              </h3>
              
              <div className="space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-secondary uppercase tracking-widest block mb-2">CARTÃO</label>
                    <select 
                      value={selectedCardId}
                      onChange={e => setSelectedCardId(e.target.value)}
                      className="w-full bg-background border-none p-4 rounded-xl font-black outline-none text-sm focus:ring-2 focus:ring-primary/20 text-dark"
                    >
                      <option value="">ESCOLHA UM CARTÃO</option>
                      {cards.map(c => <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-secondary uppercase tracking-widest block mb-2">DESCRIÇÃO</label>
                    <input 
                      value={expenseDesc}
                      onChange={e => setExpenseDesc(e.target.value)}
                      placeholder="Uber, Amazon, etc..."
                      className="w-full bg-background border-none p-4 rounded-xl font-bold outline-none text-sm focus:ring-2 focus:ring-primary/20 text-dark"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-black text-secondary uppercase tracking-widest block mb-2">VALOR TOTAL (R$)</label>
                        <input 
                          type="number"
                          value={expenseVal}
                          onChange={e => setExpenseVal(e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-background border-none p-5 rounded-xl font-black text-xl outline-none focus:ring-2 focus:ring-primary/20 text-dark"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-secondary uppercase tracking-widest block mb-2 flex items-center gap-1">
                          <ListOrdered size={12} /> PARCELAS
                        </label>
                        <select 
                          value={installments}
                          onChange={e => setInstallments(e.target.value)}
                          className="w-full bg-background border-none p-5 rounded-xl font-black text-xl outline-none focus:ring-2 focus:ring-primary/20 text-dark"
                        >
                          {[1,2,3,4,5,6,7,8,9,10,12,18,24,36].map(n => (
                            <option key={n} value={n}>{n}x</option>
                          ))}
                        </select>
                    </div>
                 </div>
                 <button 
                   onClick={handleAddInvoiceExpense}
                   className="w-full py-5 bg-[#0ea5e9] text-white rounded-2xl font-black text-lg hover:opacity-90 transition-all shadow-xl"
                 >
                   CONFIRMAR COMPRA
                 </button>
              </div>

              <button onClick={() => setShowAdd(false)} className="absolute top-8 right-8 text-secondary hover:text-primary transition-colors">
                <X size={24} />
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default InvoicesView;