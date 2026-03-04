import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Plus, Clock, Lock, CheckCircle2, AlertCircle, Receipt, Wallet, ArrowRight, Repeat, Trash2, CalendarDays, ChevronLeft, ChevronRight, Settings, Edit2 } from 'lucide-react';
import { Bill, PaymentMethod, TransactionType, Transaction } from '../types';

const MONTHS_LIST = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

interface Props {
  bills: Bill[];
  recurringBills: Bill[];
  transactions: Transaction[];
  addBill: (b: any) => void;
  addTransaction: (t: any) => void;
  payBill: (id: string) => void;
  deleteBill: (id: string) => void;
  updateBill: (id: string, data: Partial<Bill>) => void;
}

const BillsManagementView: React.FC<Props> = ({ 
  bills, 
  recurringBills, 
  transactions, 
  addBill, 
  addTransaction, 
  payBill, 
  deleteBill,
  updateBill 
}) => {
  const [filter, setFilter] = useState<'TODAS' | 'FIXAS' | 'VARIAVEIS'>('TODAS');
  const [showAdd, setShowAdd] = useState(false);
  const [showManageRecurring, setShowManageRecurring] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<Bill | null>(null);
  
  const [activeMonthIndex, setActiveMonthIndex] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const activeEl = scrollRef.current.children[activeMonthIndex] as HTMLElement;
      if (activeEl) {
        scrollRef.current.scrollTo({ left: activeEl.offsetLeft - 100, behavior: 'smooth' });
      }
    }
  }, [activeMonthIndex]);

  const changeMonth = (dir: number) => {
    let newMonth = activeMonthIndex + dir;
    let newYear = currentYear;
    if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    }
    setActiveMonthIndex(newMonth);
    setCurrentYear(newYear);
  };
  
  // Form States
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [isFixed, setIsFixed] = useState(false);

  useEffect(() => {
    if (showAdd) {
      const defaultDate = new Date(currentYear, activeMonthIndex, 10);
      setDate(defaultDate.toISOString().split('T')[0]);
    }
  }, [showAdd, activeMonthIndex, currentYear]);

  const handleSave = () => {
    if (!desc || !val) return;
    
    addBill({
      description: desc,
      amount: parseFloat(val),
      dueDate: date, // Salva a data base para referência
      isFixed: isFixed
    });
    
    setShowAdd(false);
    resetForm();
  };

  const resetForm = () => {
    setDesc('');
    setVal('');
    // Default to the 10th of the selected month/year
    const defaultDate = new Date(currentYear, activeMonthIndex, 10);
    setDate(defaultDate.toISOString().split('T')[0]);
    setIsFixed(false);
  };

  const handlePay = (bill: Bill) => {
    // Use the middle of the selected month for the transaction date to ensure it's caught by the filter
    const transactionDate = new Date(currentYear, activeMonthIndex, 15).toISOString();

    // Adiciona transação de saída
    addTransaction({
      id: Date.now().toString(),
      description: `Pagamento: ${bill.description}`,
      amount: bill.amount,
      type: TransactionType.EXPENSE,
      category: 'Contas',
      paymentMethod: PaymentMethod.DEBIT,
      date: transactionDate,
      billId: bill.id
    });
    // Marca como pago no estado global
    payBill(bill.id);
  };

  // Cálculos e Filtros
  const { filteredBills, summary } = useMemo(() => {
    // 1. Get Variable Bills for this month
    const variableList = bills.filter(b => {
      if (b.isFixed) return false; // Ignore old fixed bills in the main array
      const billDate = new Date(b.dueDate);
      return billDate.getMonth() === activeMonthIndex && billDate.getFullYear() === currentYear;
    });

    // 2. Project Recurring Bills into this month
    const projectedRecurring = recurringBills.map(rb => {
      // Check if paid in this month using billId
      const isPaidThisMonth = transactions.some(t => {
        const tDate = new Date(t.date);
        return t.billId === rb.id && 
               tDate.getMonth() === activeMonthIndex && 
               tDate.getFullYear() === currentYear &&
               t.category === 'Contas';
      });

      // Create a virtual bill for this month
      const dueDate = new Date(currentYear, activeMonthIndex, new Date(rb.dueDate).getDate() + 1);
      
      return {
        ...rb,
        dueDate: dueDate.toISOString(),
        isPaid: isPaidThisMonth
      };
    });

    // Combine based on filter
    let list: Bill[] = [];
    if (filter === 'TODAS') {
      list = [...variableList, ...projectedRecurring];
    } else if (filter === 'FIXAS') {
      list = projectedRecurring;
    } else {
      list = variableList;
    }

    // Ordenar: Pendentes primeiro, depois por data
    list.sort((a, b) => {
      const paidA = a.isPaid ? 1 : 0;
      const paidB = b.isPaid ? 1 : 0;
      if (paidA !== paidB) return paidA - paidB;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    const total = list.reduce((acc, curr) => acc + curr.amount, 0);
    const totalPaid = list.filter(b => b.isPaid).reduce((acc, curr) => acc + curr.amount, 0);
    const totalPending = total - totalPaid;
    const progress = total > 0 ? (totalPaid / total) * 100 : 0;

    return { filteredBills: list, summary: { total, totalPaid, totalPending, progress } };
  }, [bills, recurringBills, transactions, filter, activeMonthIndex, currentYear]);

  const getDaysUntilDue = (dateStr: string, isFixed: boolean) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let targetDate = new Date(dateStr);
    
    // Se for fixa, assumimos que o vencimento é no mês atual baseado no dia da data salva
    if (isFixed) {
        const day = new Date(dateStr).getDate() + 1; // Ajuste de fuso simples
        targetDate = new Date(today.getFullYear(), today.getMonth(), day);
    } else {
        // Ajuste fuso simples
        const [y, m, d] = dateStr.split('-').map(Number);
        targetDate = new Date(y, m - 1, d);
    }

    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    return diffDays;
  };

  const renderStatusBadge = (bill: Bill) => {
    if (bill.isPaid) {
        return <span className="text-[9px] font-black bg-success/10 text-success px-2 py-1 rounded-md flex items-center gap-1"><CheckCircle2 size={10} /> PAGO</span>;
    }
    
    if (bill.isFixed) {
        return <span className="text-[9px] font-black bg-primary/10 text-primary px-2 py-1 rounded-md">RECORRENTE</span>;
    }

    const days = getDaysUntilDue(bill.dueDate, bill.isFixed);
    
    if (days < 0) return <span className="text-[9px] font-black bg-danger/10 text-danger px-2 py-1 rounded-md flex items-center gap-1"><AlertCircle size={10} /> {Math.abs(days)}d ATRASADO</span>;
    if (days === 0) return <span className="text-[9px] font-black bg-warning/10 text-warning px-2 py-1 rounded-md">VENCE HOJE</span>;
    return <span className="text-[9px] font-black bg-background text-secondary px-2 py-1 rounded-md">EM {days} DIAS</span>;
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Seletor de Mês */}
      <div className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-border shadow-sm">
        <button 
          onClick={() => changeMonth(-1)}
          className="p-2 hover:bg-background rounded-xl transition-colors text-secondary"
        >
          <ChevronLeft size={20} />
        </button>
        
        <div className="flex-1 overflow-hidden mx-4">
          <div 
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x"
          >
            {MONTHS_LIST.map((m, idx) => (
              <button
                key={m}
                onClick={() => setActiveMonthIndex(idx)}
                className={`snap-center px-4 py-1 rounded-lg text-[10px] font-black transition-all whitespace-nowrap ${
                  activeMonthIndex === idx 
                    ? 'bg-[#0ea5e9] text-white shadow-md scale-110' 
                    : 'text-secondary opacity-40 hover:opacity-100'
                }`}
              >
                {m} {currentYear}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={() => {
            setActiveMonthIndex(new Date().getMonth());
            setCurrentYear(new Date().getFullYear());
          }}
          className="px-3 py-1 bg-background border border-border rounded-lg text-[8px] font-black text-secondary uppercase hover:text-primary transition-colors mx-2"
        >
          Hoje
        </button>

        <button 
          onClick={() => changeMonth(1)}
          className="p-2 hover:bg-background rounded-xl transition-colors text-secondary"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Header com Resumo Compacto */}
      <div className="bg-surface p-5 lg:p-8 rounded-[2rem] shadow-sm border border-border relative overflow-hidden">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 relative z-10">
            <div>
                <h2 className="text-2xl font-black italic text-dark mb-0.5">Minhas Contas</h2>
                <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">
                  {MONTHS_LIST[activeMonthIndex]} {currentYear} • {filter === 'TODAS' ? 'Visão Geral' : filter === 'FIXAS' ? 'Contas Recorrentes' : 'Contas Variáveis'}
                </p>
            </div>
            <div className="flex gap-3 w-full lg:w-auto">
                <div className="bg-background px-4 py-2 rounded-xl flex-1 lg:flex-none border border-border/50">
                    <p className="text-[8px] font-black text-secondary uppercase tracking-widest mb-0.5">Total Previsto</p>
                    <p className="text-base font-black text-dark">R$ {summary.total.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                </div>
                <div className="bg-primary px-4 py-2 rounded-xl flex-1 lg:flex-none shadow-lg">
                    <p className="text-[8px] font-black text-background/70 uppercase tracking-widest mb-0.5">A Pagar</p>
                    <p className="text-base font-black text-background">R$ {summary.totalPending.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                </div>
            </div>
        </div>

        {/* Barra de Progresso Geral */}
        <div className="mt-6">
            <div className="flex justify-between text-[8px] font-black text-secondary uppercase tracking-widest mb-1.5">
                <span>Progresso de Pagamentos</span>
                <span>{Math.round(summary.progress)}%</span>
            </div>
            <div className="h-2.5 w-full bg-background rounded-full overflow-hidden relative">
                <div 
                    className="h-full bg-success transition-all duration-1000 ease-out relative z-10"
                    style={{ width: `${summary.progress}%` }}
                ></div>
            </div>
            <div className="flex justify-between mt-1.5">
               <span className="text-[8px] font-bold text-success uppercase tracking-widest">PAGO: R$ {summary.totalPaid.toLocaleString('pt-BR', {minimumFractionDigits: 0})}</span>
               <span className="text-[8px] font-bold text-primary uppercase tracking-widest">PENDENTE: R$ {summary.totalPending.toLocaleString('pt-BR', {minimumFractionDigits: 0})}</span>
            </div>
        </div>
      </div>

      {/* Filtros e Lista */}
      <div>
        <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar items-center">
            <button 
                onClick={() => setFilter('TODAS')}
                className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${filter === 'TODAS' ? 'bg-primary text-background shadow-lg' : 'bg-surface text-secondary border border-border'}`}
            >
                Todas
            </button>
            <button 
                onClick={() => setFilter('FIXAS')}
                className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-1.5 ${filter === 'FIXAS' ? 'bg-primary text-background shadow-lg' : 'bg-surface text-secondary border border-border'}`}
            >
                <Lock size={10} /> Fixas
            </button>
            <button 
                onClick={() => setFilter('VARIAVEIS')}
                className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-1.5 ${filter === 'VARIAVEIS' ? 'bg-primary text-background shadow-lg' : 'bg-surface text-secondary border border-border'}`}
            >
                <Clock size={10} /> Variáveis
            </button>

            {filter === 'FIXAS' && (
                <button 
                    onClick={() => setShowManageRecurring(true)}
                    className="ml-auto px-3 py-2 bg-surface border border-primary/30 text-primary rounded-xl text-[8px] font-black uppercase tracking-widest hover:bg-primary/5 transition-all flex items-center gap-1.5"
                >
                    <Settings size={10} /> Gerenciar Fixas
                </button>
            )}
        </div>

        <div className="space-y-2.5">
            {filteredBills.length === 0 ? (
                <div className="py-16 text-center opacity-40">
                    <Receipt size={40} className="mx-auto mb-3 text-secondary" />
                    <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Nenhuma conta encontrada</p>
                </div>
            ) : (
                filteredBills.map(bill => (
                    <div key={bill.id} className={`group bg-surface p-4 rounded-2xl border transition-all hover:shadow-sm ${bill.isPaid ? 'border-border/50 opacity-60' : 'border-border'}`}>
                        <div className="flex justify-between items-center mb-2.5">
                            <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bill.isFixed ? 'bg-primary/10 text-primary' : 'bg-background text-secondary'}`}>
                                    {bill.isFixed ? <Repeat size={16} /> : <CalendarDays size={16} />}
                                </div>
                                <div>
                                    <h4 className={`font-black uppercase text-xs ${bill.isPaid ? 'text-secondary line-through' : 'text-dark'}`}>{bill.description}</h4>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className={`text-[8px] font-bold uppercase tracking-widest flex items-center gap-1 ${bill.isFixed ? 'text-primary' : 'text-secondary opacity-60'}`}>
                                            {bill.isFixed 
                                              ? `TODO DIA ${new Date(bill.dueDate).getDate() + 1} • RECORRENTE` 
                                              : `VENCE DIA ${new Date(bill.dueDate).getDate() + 1} • MENSAL`
                                            }
                                        </span>
                                        <span className="text-[8px] font-black text-secondary/40">•</span>
                                        <span className="text-[8px] font-black text-secondary/60 uppercase">
                                            {MONTHS_LIST[new Date(bill.dueDate).getMonth()]} {new Date(bill.dueDate).getFullYear()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right flex items-center gap-3">
                                <div>
                                    <p className="text-[8px] font-bold text-secondary opacity-60 uppercase tracking-widest mb-0.5">VALOR</p>
                                    <p className="text-sm font-black text-dark">R$ {bill.amount.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                                </div>
                                <button 
                                  onClick={() => deleteBill(bill.id)}
                                  className="text-secondary opacity-40 hover:text-danger transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between border-t border-border/50 pt-2.5">
                            {renderStatusBadge(bill)}
                            
                            {!bill.isPaid && (
                                <button 
                                    onClick={() => handlePay(bill)}
                                    className="bg-primary text-background px-3 py-1.5 rounded-lg font-black text-[8px] uppercase tracking-widest hover:opacity-90 transition-colors flex items-center gap-1.5 shadow-md"
                                >
                                    <Wallet size={10} /> Pagar
                                </button>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>

      {/* Botão Flutuante Compacto */}
      <button 
        onClick={() => setShowAdd(true)}
        className="fixed bottom-6 right-6 z-50 bg-primary text-white p-4 lg:px-6 lg:py-3 rounded-full font-black flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-all"
      >
        <Plus size={20} />
        <span className="hidden lg:inline text-xs uppercase tracking-widest">NOVA CONTA</span>
      </button>

      {/* Modal de Gerenciamento de Fixas */}
      {showManageRecurring && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in zoom-in duration-300">
            <div className="bg-surface p-6 rounded-[2rem] shadow-2xl w-full max-w-md relative border border-border">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 text-primary p-2.5 rounded-xl">
                            <Lock size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-dark uppercase tracking-tighter">Contas Fixas</h3>
                            <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">Gerenciar modelos recorrentes</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowManageRecurring(false)}
                        className="text-secondary opacity-40 hover:text-primary transition-colors"
                    >
                        <Plus size={20} className="rotate-45" />
                    </button>
                </div>

                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                    {recurringBills.length === 0 ? (
                        <div className="py-10 text-center opacity-40">
                            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Nenhuma conta fixa cadastrada</p>
                        </div>
                    ) : (
                        recurringBills.map(rb => (
                            <div key={rb.id} className="bg-background p-4 rounded-2xl border border-border flex justify-between items-center group">
                                {editingRecurring?.id === rb.id ? (
                                    <div className="flex-1 space-y-3">
                                        <input 
                                            value={editingRecurring.description}
                                            onChange={e => setEditingRecurring({...editingRecurring, description: e.target.value})}
                                            className="w-full bg-surface border border-border p-2 rounded-lg font-bold text-xs text-dark outline-none"
                                        />
                                        <div className="flex gap-2">
                                            <input 
                                                type="number"
                                                value={editingRecurring.amount}
                                                onChange={e => setEditingRecurring({...editingRecurring, amount: parseFloat(e.target.value)})}
                                                className="flex-1 bg-surface border border-border p-2 rounded-lg font-bold text-xs text-dark outline-none"
                                            />
                                            <button 
                                                onClick={() => {
                                                    updateBill(rb.id, editingRecurring);
                                                    setEditingRecurring(null);
                                                }}
                                                className="bg-success text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase shadow-md"
                                            >
                                                OK
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div>
                                            <h4 className="font-black uppercase text-xs text-dark">{rb.description}</h4>
                                            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
                                                R$ {rb.amount.toLocaleString('pt-BR', {minimumFractionDigits: 2})} • DIA {new Date(rb.dueDate).getDate() + 1}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => setEditingRecurring(rb)}
                                                className="p-2 text-secondary hover:text-primary transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => deleteBill(rb.id)}
                                                className="p-2 text-secondary hover:text-danger transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Modal de Gerenciamento de Fixas */}
      {showManageRecurring && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in zoom-in duration-300">
            <div className="bg-surface p-6 rounded-[2rem] shadow-2xl w-full max-w-md relative border border-border">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/10 text-primary p-2.5 rounded-xl">
                            <Lock size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-dark uppercase tracking-tighter">Contas Fixas</h3>
                            <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">Gerenciar modelos recorrentes</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowManageRecurring(false)}
                        className="text-secondary opacity-40 hover:text-primary transition-colors"
                    >
                        <Plus size={20} className="rotate-45" />
                    </button>
                </div>

                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                    {recurringBills.length === 0 ? (
                        <div className="py-10 text-center opacity-40">
                            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Nenhuma conta fixa cadastrada</p>
                        </div>
                    ) : (
                        recurringBills.map(rb => (
                            <div key={rb.id} className="bg-background p-4 rounded-2xl border border-border flex justify-between items-center group">
                                {editingRecurring?.id === rb.id ? (
                                    <div className="flex-1 space-y-3">
                                        <input 
                                            value={editingRecurring.description}
                                            onChange={e => setEditingRecurring({...editingRecurring, description: e.target.value})}
                                            className="w-full bg-surface border border-border p-2 rounded-lg font-bold text-xs text-dark outline-none"
                                        />
                                        <div className="flex gap-2">
                                            <input 
                                                type="number"
                                                value={editingRecurring.amount}
                                                onChange={e => setEditingRecurring({...editingRecurring, amount: parseFloat(e.target.value)})}
                                                className="flex-1 bg-surface border border-border p-2 rounded-lg font-bold text-xs text-dark outline-none"
                                            />
                                            <button 
                                                onClick={() => {
                                                    updateBill(rb.id, editingRecurring);
                                                    setEditingRecurring(null);
                                                }}
                                                className="bg-success text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase shadow-md"
                                            >
                                                OK
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div>
                                            <h4 className="font-black uppercase text-xs text-dark">{rb.description}</h4>
                                            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
                                                R$ {rb.amount.toLocaleString('pt-BR', {minimumFractionDigits: 2})} • DIA {new Date(rb.dueDate).getDate() + 1}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => setEditingRecurring(rb)}
                                                className="p-2 text-secondary hover:text-primary transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => deleteBill(rb.id)}
                                                className="p-2 text-secondary hover:text-danger transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Modal de Adição Compacto */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in zoom-in duration-300">
            <div className="bg-surface p-6 rounded-[2rem] shadow-2xl w-full max-w-sm relative border border-border">
                <div className="flex items-center gap-3 mb-6">
                    <div className="bg-primary/10 text-primary p-2.5 rounded-xl">
                        <Plus size={20} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-dark uppercase tracking-tighter">Nova Conta</h3>
                        <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">Preencha os dados</p>
                    </div>
                </div>

                <div className="space-y-4">
                    {/* Toggle Tipo */}
                    <div className="bg-background p-1 rounded-xl flex relative">
                        <button 
                            onClick={() => setIsFixed(false)}
                            className={`flex-1 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${!isFixed ? 'bg-surface text-dark shadow-sm' : 'text-secondary hover:text-dark'}`}
                        >
                            Única (Mês Atual)
                        </button>
                        <button 
                            onClick={() => setIsFixed(true)}
                            className={`flex-1 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${isFixed ? 'bg-surface text-primary shadow-sm' : 'text-secondary hover:text-dark'}`}
                        >
                            Fixa (Todo Mês)
                        </button>
                    </div>

                    {isFixed && (
                        <div className="bg-primary/10 p-3 rounded-xl flex items-start gap-2 animate-in fade-in duration-300">
                            <Repeat size={12} className="text-primary mt-0.5 shrink-0" />
                            <p className="text-[9px] font-bold text-primary leading-tight">
                                Atenção: Esta conta será marcada automaticamente como pendente no início de cada mês.
                            </p>
                        </div>
                    )}

                    <div>
                        <label className="text-[8px] font-black text-secondary uppercase tracking-widest ml-1">Descrição</label>
                        <input 
                            value={desc}
                            onChange={e => setDesc(e.target.value)}
                            placeholder={isFixed ? "Ex: Aluguel, Internet" : "Ex: Manutenção Carro"}
                            className="w-full bg-background border-none p-3 rounded-xl mt-1 font-bold text-xs text-dark outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-[8px] font-black text-secondary uppercase tracking-widest ml-1">Valor (R$)</label>
                            <input 
                                type="number"
                                value={val}
                                onChange={e => setVal(e.target.value)}
                                placeholder="0,00"
                                className="w-full bg-background border-none p-3 rounded-xl mt-1 font-black text-base text-dark outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        <div>
                            <label className="text-[8px] font-black text-secondary uppercase tracking-widest ml-1">
                                {isFixed ? 'Dia de Vencimento' : 'Data de Vencimento'}
                            </label>
                            <div className="relative">
                                <input 
                                    type="date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                    className="w-full bg-background border-none p-3 rounded-xl mt-1 font-bold text-xs text-dark outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={handleSave}
                        className="w-full bg-primary text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all shadow-lg mt-2 flex items-center justify-center gap-2"
                    >
                        Confirmar <ArrowRight size={14} />
                    </button>
                </div>

                <button 
                    onClick={() => setShowAdd(false)}
                    className="absolute top-6 right-6 text-secondary opacity-40 hover:text-primary transition-colors"
                >
                    <Plus size={20} className="rotate-45" />
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default BillsManagementView;