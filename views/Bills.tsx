import React, { useState, useMemo } from 'react';
import { Plus, Clock, Lock, CheckCircle2, AlertCircle, Receipt, Wallet, ArrowRight, Repeat, Trash2, CalendarDays } from 'lucide-react';
import { Bill, PaymentMethod, TransactionType } from '../types';

interface Props {
  bills: Bill[];
  addBill: (b: any) => void;
  addTransaction: (t: any) => void;
  payBill: (id: string) => void;
  deleteBill: (id: string) => void;
}

const BillsManagementView: React.FC<Props> = ({ bills, addBill, addTransaction, payBill, deleteBill }) => {
  const [filter, setFilter] = useState<'TODAS' | 'FIXAS' | 'VARIAVEIS'>('TODAS');
  const [showAdd, setShowAdd] = useState(false);
  
  // Form States
  const [desc, setDesc] = useState('');
  const [val, setVal] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isFixed, setIsFixed] = useState(false);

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
    setDate(new Date().toISOString().split('T')[0]);
    setIsFixed(false);
  };

  const handlePay = (bill: Bill) => {
    // Adiciona transação de saída
    addTransaction({
      id: Date.now().toString(),
      description: `Pagamento: ${bill.description}`,
      amount: bill.amount,
      type: TransactionType.EXPENSE,
      category: 'Contas',
      paymentMethod: PaymentMethod.DEBIT,
      date: new Date().toISOString()
    });
    // Marca como pago no estado global
    payBill(bill.id);
  };

  // Cálculos e Filtros
  const { filteredBills, summary } = useMemo(() => {
    const list = bills.filter(b => {
      if (filter === 'FIXAS') return b.isFixed;
      if (filter === 'VARIAVEIS') return !b.isFixed;
      return true;
    });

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
  }, [bills, filter]);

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
        return <span className="text-[9px] font-black bg-emerald-100 text-emerald-600 px-2 py-1 rounded-md flex items-center gap-1"><CheckCircle2 size={10} /> PAGO</span>;
    }
    
    const days = getDaysUntilDue(bill.dueDate, bill.isFixed);
    
    if (days < 0) return <span className="text-[9px] font-black bg-red-100 text-red-600 px-2 py-1 rounded-md flex items-center gap-1"><AlertCircle size={10} /> {Math.abs(days)}d ATRASADO</span>;
    if (days === 0) return <span className="text-[9px] font-black bg-orange-100 text-orange-600 px-2 py-1 rounded-md">VENCE HOJE</span>;
    return <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded-md">EM {days} DIAS</span>;
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Header com Resumo Compacto */}
      <div className="bg-white p-5 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 relative z-10">
            <div>
                <h2 className="text-2xl font-black italic text-slate-900 mb-0.5">Minhas Contas</h2>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {filter === 'TODAS' ? 'Visão Geral' : filter === 'FIXAS' ? 'Contas Recorrentes' : 'Contas Variáveis'}
                </p>
            </div>
            <div className="flex gap-3 w-full lg:w-auto">
                <div className="bg-slate-50 px-4 py-2 rounded-xl flex-1 lg:flex-none border border-slate-100">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Total Previsto</p>
                    <p className="text-base font-black text-slate-800">R$ {summary.total.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                </div>
                <div className="bg-primary px-4 py-2 rounded-xl flex-1 lg:flex-none shadow-lg shadow-blue-200">
                    <p className="text-[8px] font-black text-white/70 uppercase tracking-widest mb-0.5">A Pagar</p>
                    <p className="text-base font-black text-white">R$ {summary.totalPending.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                </div>
            </div>
        </div>

        {/* Barra de Progresso Geral */}
        <div className="mt-6">
            <div className="flex justify-between text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1.5">
                <span>Progresso de Pagamentos</span>
                <span>{Math.round(summary.progress)}%</span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden relative">
                <div 
                    className="h-full bg-emerald-500 transition-all duration-1000 ease-out relative z-10"
                    style={{ width: `${summary.progress}%` }}
                ></div>
            </div>
            <div className="flex justify-between mt-1.5">
               <span className="text-[8px] font-bold text-emerald-600 uppercase tracking-widest">PAGO: R$ {summary.totalPaid.toLocaleString('pt-BR', {minimumFractionDigits: 0})}</span>
               <span className="text-[8px] font-bold text-primary uppercase tracking-widest">PENDENTE: R$ {summary.totalPending.toLocaleString('pt-BR', {minimumFractionDigits: 0})}</span>
            </div>
        </div>
      </div>

      {/* Filtros e Lista */}
      <div>
        <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
            <button 
                onClick={() => setFilter('TODAS')}
                className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${filter === 'TODAS' ? 'bg-primary text-white shadow-lg shadow-blue-200' : 'bg-white text-gray-400 border border-gray-100'}`}
            >
                Todas
            </button>
            <button 
                onClick={() => setFilter('FIXAS')}
                className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-1.5 ${filter === 'FIXAS' ? 'bg-primary text-white shadow-lg shadow-blue-200' : 'bg-white text-gray-400 border border-gray-100'}`}
            >
                <Lock size={10} /> Fixas
            </button>
            <button 
                onClick={() => setFilter('VARIAVEIS')}
                className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-1.5 ${filter === 'VARIAVEIS' ? 'bg-primary text-white shadow-lg shadow-blue-200' : 'bg-white text-gray-400 border border-gray-100'}`}
            >
                <Clock size={10} /> Variáveis
            </button>
        </div>

        <div className="space-y-2.5">
            {filteredBills.length === 0 ? (
                <div className="py-16 text-center opacity-40">
                    <Receipt size={40} className="mx-auto mb-3 text-gray-400" />
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Nenhuma conta encontrada</p>
                </div>
            ) : (
                filteredBills.map(bill => (
                    <div key={bill.id} className={`group bg-white p-4 rounded-2xl border transition-all hover:shadow-sm ${bill.isPaid ? 'border-gray-50 opacity-60' : 'border-gray-100'}`}>
                        <div className="flex justify-between items-center mb-2.5">
                            <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bill.isFixed ? 'bg-blue-50 text-primary' : 'bg-slate-100 text-slate-500'}`}>
                                    {bill.isFixed ? <Repeat size={16} /> : <CalendarDays size={16} />}
                                </div>
                                <div>
                                    <h4 className={`font-black uppercase text-xs ${bill.isPaid ? 'text-gray-400 line-through' : 'text-slate-900'}`}>{bill.description}</h4>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className={`text-[8px] font-bold uppercase tracking-widest flex items-center gap-1 ${bill.isFixed ? 'text-primary' : 'text-slate-400'}`}>
                                            {bill.isFixed 
                                              ? `TODO DIA ${new Date(bill.dueDate).getDate() + 1} • RECORRENTE` 
                                              : `VENCE DIA ${new Date(bill.dueDate).getDate() + 1} • MENSAL`
                                            }
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right flex items-center gap-3">
                                <div>
                                    <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">VALOR</p>
                                    <p className="text-sm font-black text-slate-800">R$ {bill.amount.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</p>
                                </div>
                                <button 
                                  onClick={() => deleteBill(bill.id)}
                                  className="text-gray-300 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between border-t border-gray-50 pt-2.5">
                            {renderStatusBadge(bill)}
                            
                            {!bill.isPaid && (
                                <button 
                                    onClick={() => handlePay(bill)}
                                    className="bg-primary text-white px-3 py-1.5 rounded-lg font-black text-[8px] uppercase tracking-widest hover:bg-sky-600 transition-colors flex items-center gap-1.5 shadow-md shadow-blue-100"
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
        className="fixed bottom-6 right-6 z-50 bg-primary text-white p-4 lg:px-6 lg:py-3 rounded-full font-black flex items-center gap-2 shadow-xl shadow-blue-200 hover:scale-105 active:scale-95 transition-all"
      >
        <Plus size={20} />
        <span className="hidden lg:inline text-xs uppercase tracking-widest">NOVA CONTA</span>
      </button>

      {/* Modal de Adição Compacto */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in zoom-in duration-300">
            <div className="bg-white p-6 rounded-[2rem] shadow-2xl w-full max-w-sm relative">
                <div className="flex items-center gap-3 mb-6">
                    <div className="bg-blue-50 text-primary p-2.5 rounded-xl">
                        <Plus size={20} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Nova Conta</h3>
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Preencha os dados</p>
                    </div>
                </div>

                <div className="space-y-4">
                    {/* Toggle Tipo */}
                    <div className="bg-slate-50 p-1 rounded-xl flex relative">
                        <button 
                            onClick={() => setIsFixed(false)}
                            className={`flex-1 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${!isFixed ? 'bg-white text-slate-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Única (Mês Atual)
                        </button>
                        <button 
                            onClick={() => setIsFixed(true)}
                            className={`flex-1 py-2.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${isFixed ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            Fixa (Todo Mês)
                        </button>
                    </div>

                    {isFixed && (
                        <div className="bg-blue-50 p-3 rounded-xl flex items-start gap-2 animate-in fade-in duration-300">
                            <Repeat size={12} className="text-primary mt-0.5 shrink-0" />
                            <p className="text-[9px] font-bold text-blue-800 leading-tight">
                                Atenção: Esta conta será marcada automaticamente como pendente no início de cada mês.
                            </p>
                        </div>
                    )}

                    <div>
                        <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest ml-1">Descrição</label>
                        <input 
                            value={desc}
                            onChange={e => setDesc(e.target.value)}
                            placeholder={isFixed ? "Ex: Aluguel, Internet" : "Ex: Manutenção Carro"}
                            className="w-full bg-slate-50 border-none p-3 rounded-xl mt-1 font-bold text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest ml-1">Valor (R$)</label>
                            <input 
                                type="number"
                                value={val}
                                onChange={e => setVal(e.target.value)}
                                placeholder="0,00"
                                className="w-full bg-slate-50 border-none p-3 rounded-xl mt-1 font-black text-base text-slate-900 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                            />
                        </div>
                        <div>
                            <label className="text-[8px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                {isFixed ? 'Dia de Vencimento' : 'Data de Vencimento'}
                            </label>
                            <div className="relative">
                                <input 
                                    type="date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                    className="w-full bg-slate-50 border-none p-3 rounded-xl mt-1 font-bold text-xs text-slate-900 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={handleSave}
                        className="w-full bg-primary text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-sky-600 active:scale-95 transition-all shadow-lg shadow-blue-200 mt-2 flex items-center justify-center gap-2"
                    >
                        Confirmar <ArrowRight size={14} />
                    </button>
                </div>

                <button 
                    onClick={() => setShowAdd(false)}
                    className="absolute top-6 right-6 text-gray-300 hover:text-primary transition-colors"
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