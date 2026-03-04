import React, { useState } from 'react';
import { UserProfile, Transaction, TransactionType, PaymentMethod } from '../types';
import { Wallet, Check, History, DollarSign, TrendingUp } from 'lucide-react';

interface Props {
  user: UserProfile;
  transactions: Transaction[];
  addTransaction: (t: Transaction) => void;
}

const SalaryView: React.FC<Props> = ({ user, transactions, addTransaction }) => {
  const [val, setVal] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [desc, setDesc] = useState('Salário Recebido');

  const handleConfirm = () => {
    const amount = parseFloat(val);
    if (isNaN(amount) || amount <= 0) return;
    
    // Create Date object with time set to noon to prevent timezone shifts
    const [year, month, day] = date.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day, 12, 0, 0);

    const newTransaction: Transaction = {
        id: Date.now().toString(),
        description: desc,
        amount: amount,
        type: TransactionType.INCOME,
        category: 'Salário',
        paymentMethod: PaymentMethod.DEBIT,
        date: dateObj.toISOString()
    };
    
    addTransaction(newTransaction);
    setVal('');
  };

  // Filter Logic: Get transactions categorized as Salary in the current month/year context
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const salaryTransactions = transactions.filter(t => {
      if (t.type !== TransactionType.INCOME) return false;
      
      const cat = t.category?.toLowerCase() || '';
      const desc = t.description?.toLowerCase() || '';
      
      return cat === 'salário' || 
             cat === 'salario' || 
             desc.includes('salário') || 
             desc.includes('salario') ||
             desc.includes('pagamento') ||
             desc.includes('adiantamento');
  });
  
  const currentMonthIncome = salaryTransactions
    .filter(t => {
        if (!t.date) return false;
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR');
  };

  return (
    <div className="space-y-4 lg:space-y-6 pb-20">
      <div>
        <h2 className="text-3xl lg:text-4xl font-black italic text-dark">Controle de Salário</h2>
        <p className="text-secondary font-bold text-[10px] lg:text-xs uppercase tracking-widest mt-1">REGISTRO E MONITORAMENTO DE RENDA.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Input Card */}
        <div className="lg:col-span-2 bg-surface p-6 lg:p-10 rounded-[2.5rem] shadow-xl border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-2 bg-success"></div>
           
           <div className="bg-success/10 text-success p-4 rounded-2xl mb-4 shadow-sm">
             <Wallet size={32} />
           </div>
           <h3 className="text-xl font-black mb-1 uppercase tracking-tighter text-dark">RECEBER SALÁRIO</h3>
           <p className="text-secondary opacity-60 font-bold text-[8px] tracking-[0.3em] uppercase mb-8">ADICIONAR AO SALDO</p>

           <div className="w-full max-w-xs space-y-6">
             <div>
               <label className="text-[9px] font-black text-secondary opacity-60 uppercase tracking-widest block text-center mb-2">VALOR LÍQUIDO (R$)</label>
               <input 
                 type="number"
                 min="0"
                 value={val}
                 onChange={e => {
                   const v = e.target.value;
                   if (parseFloat(v) < 0) return;
                   setVal(v);
                 }}
                 placeholder="0.00"
                 className="w-full text-center text-5xl lg:text-6xl font-black bg-transparent border-none outline-none placeholder:text-secondary/20 text-dark focus:ring-0"
                 autoFocus
               />
             </div>
            
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-background rounded-2xl p-3 border border-slate-100">
                    <label className="text-[7px] font-black text-secondary opacity-60 uppercase tracking-widest block mb-1 pl-1">DATA</label>
                    <input 
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-transparent border-none font-bold text-secondary outline-none text-xs p-0 focus:ring-0"
                    />
                </div>
                <div className="bg-background rounded-2xl p-3 border border-slate-100">
                    <label className="text-[7px] font-black text-secondary opacity-60 uppercase tracking-widest block mb-1 pl-1">DESCRIÇÃO</label>
                    <input 
                    type="text"
                    value={desc}
                    onChange={e => setDesc(e.target.value)}
                    className="w-full bg-transparent border-none font-bold text-secondary outline-none text-xs p-0 focus:ring-0"
                    />
                </div>
             </div>

             <button 
                onClick={handleConfirm}
                disabled={!val}
                className="w-full bg-success text-white py-4 px-6 rounded-2xl font-black flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-xl text-sm uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed"
             >
                <Check size={18} /> CONFIRMAR DEPÓSITO
             </button>
           </div>
        </div>

        {/* Sidebar / Stats */}
        <div className="space-y-4 lg:space-y-6">
          {/* Progress Card */}
          <div className="bg-dark rounded-[2.5rem] p-8 text-background relative overflow-hidden shadow-2xl min-h-[220px] flex flex-col justify-center group">
             {/* Decorative Background */}
             <div className="absolute -right-10 -top-10 text-background opacity-10 group-hover:scale-110 transition-transform duration-700">
                <TrendingUp size={150} />
             </div>

             <div className="relative z-10 text-center md:text-left">
                <p className="text-success font-black text-[9px] tracking-[0.3em] uppercase mb-4">RECEBIDO ESTE MÊS</p>
                <h4 className="text-4xl lg:text-5xl font-black tracking-tight">R$ {currentMonthIncome.toLocaleString('pt-BR')}</h4>
             </div>
             
          </div>

          {/* History List */}
          <div className="bg-surface p-6 rounded-[2rem] shadow-sm border border-slate-200">
            <h4 className="text-[9px] font-black text-secondary opacity-60 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <History size={12} /> ÚLTIMOS LANÇAMENTOS
            </h4>
            {salaryTransactions.length === 0 ? (
              <div className="py-8 text-center text-secondary opacity-30 font-bold text-[10px] italic uppercase">Nenhum salário registrado.</div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {salaryTransactions.slice(0, 10).map(s => (
                  <div key={s.id} className="flex justify-between items-center p-3 bg-background hover:opacity-80 transition-colors rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-success/10 text-success flex items-center justify-center">
                            <DollarSign size={14} />
                        </div>
                        <div>
                            <p className="font-bold text-dark text-[10px] uppercase">{s.description}</p>
                            <p className="font-medium text-secondary opacity-60 text-[9px]">{formatDate(s.date)}</p>
                        </div>
                    </div>
                    <span className="font-black text-success text-xs">R$ {s.amount.toLocaleString('pt-BR')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalaryView;