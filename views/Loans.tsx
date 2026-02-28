import React, { useState, useEffect } from 'react';
import { Plus, Landmark, Trash2, Edit3, CheckCircle2, X, Calendar } from 'lucide-react';
import { Loan } from '../types';

interface Props {
  loans: Loan[];
  addLoan: (l: any) => void;
  updateLoan: (id: string, l: Partial<Loan>) => void;
  deleteLoan: (id: string) => void;
  payInstallment: (id: string) => void;
}

const LoansView: React.FC<Props> = ({ loans, addLoan, updateLoan, deleteLoan, payInstallment }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  
  const [desc, setDesc] = useState('');
  const [total, setTotal] = useState('');
  const [instVal, setInstVal] = useState('');
  const [totalInst, setTotalInst] = useState('48');
  const [paidInst, setPaidInst] = useState('0');
  const [dueDay, setDueDay] = useState('10'); // Default due day

  useEffect(() => {
    if (editingLoan) {
      setDesc(editingLoan.name);
      setTotal(editingLoan.totalAmount.toString());
      setInstVal(editingLoan.installmentValue.toString());
      setTotalInst(editingLoan.totalInstallments.toString());
      setPaidInst(editingLoan.paidInstallments.toString());
      setDueDay((editingLoan.dueDay || 10).toString());
      setShowAdd(true);
    }
  }, [editingLoan]);

  const handleClose = () => {
    setShowAdd(false);
    setEditingLoan(null);
    setDesc('');
    setTotal('');
    setInstVal('');
    setTotalInst('48');
    setPaidInst('0');
    setDueDay('10');
  };

  const handleSave = () => {
    if (!desc || !total || !instVal) return;
    
    // Note: 'description' maps to 'name' in our internal type, but we use 'description' 
    // in the UI props to match the logic requested.
    const loanData = {
      description: desc, // Maps to name in App.tsx
      name: desc,
      totalAmount: parseFloat(total),
      installmentValue: parseFloat(instVal),
      totalInstallments: parseInt(totalInst),
      paidInstallments: parseInt(paidInst),
      dueDay: parseInt(dueDay) // Save the day
    };

    if (editingLoan) {
      updateLoan(editingLoan.id, loanData);
    } else {
      addLoan(loanData);
    }
    handleClose();
  };

  const getNextDueDate = (loan: Loan) => {
    // If we have a start date, calculate based on that
    const start = loan.startDate ? new Date(loan.startDate) : new Date();
    const day = loan.dueDay || 10;
    
    // Logic: The "next" due date is the Start Date + PaidInstallments (Months).
    // Example: Started in Feb (Month 1). Paid 0. Due is Feb.
    // Paid 1. Next due is Feb + 1 Month = March.
    
    const nextDate = new Date(start);
    // Set to the specific Due Day first to handle month rollover correctly if possible,
    // but safer to add months first then set date.
    nextDate.setDate(1); // Set to 1st to avoid skipping months (e.g. Jan 31 -> Feb 28)
    nextDate.setMonth(start.getMonth() + loan.paidInstallments);
    
    // Now try to set the day. If day is 31 and month is Feb, JS will auto-roll to March.
    // To keep it simple and consistent with user expectation "Next Month", we let JS handle overflow 
    // or clamp it? Let's let JS handle it (30 Feb -> 2 March) or clamp.
    // Clamping is better for visual consistency:
    const maxDay = new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate();
    nextDate.setDate(Math.min(day, maxDay));
    
    return nextDate;
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black text-slate-800 italic">Meus Empréstimos</h2>
          <p className="text-slate-500 font-medium text-xs lg:text-sm">Gestão de parcelamentos e dívidas ativas.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-primary text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-sky-600 transition-all shadow-xl shadow-blue-200"
        >
          <Plus size={20} /> NOVO REGISTRO
        </button>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in zoom-in duration-300">
          <div className="bg-white p-8 lg:p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 space-y-8 w-full max-w-4xl relative">
            <h3 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tighter text-slate-800">
              <Landmark className="text-primary" /> {editingLoan ? 'EDITAR EMPRÉSTIMO' : 'CADASTRAR EMPRÉSTIMO'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">DESCRIÇÃO</label>
                <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Ex: Financiamento Carro" className="w-full bg-slate-50 border-none p-4 rounded-xl mt-1 font-bold focus:ring-2 focus:ring-blue-100 outline-none text-slate-800" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">VALOR TOTAL DEVEDOR</label>
                <input type="number" value={total} onChange={e => setTotal(e.target.value)} placeholder="0.00" className="w-full bg-slate-50 border-none p-4 rounded-xl mt-1 font-black text-lg focus:ring-2 focus:ring-blue-100 outline-none text-slate-800" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">VALOR PARCELA</label>
                    <input type="number" value={instVal} onChange={e => setInstVal(e.target.value)} placeholder="0.00" className="w-full bg-slate-50 border-none p-4 rounded-xl mt-1 font-black text-lg focus:ring-2 focus:ring-blue-100 outline-none text-slate-800" />
                </div>
                <div>
                    <label className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">DIA VENCIMENTO</label>
                    <input type="number" min="1" max="31" value={dueDay} onChange={e => setDueDay(e.target.value)} placeholder="10" className="w-full bg-slate-50 border-none p-4 rounded-xl mt-1 font-black text-lg focus:ring-2 focus:ring-blue-100 outline-none text-slate-800" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">TOTAL PARCELAS</label>
                  <input type="number" value={totalInst} onChange={e => setTotalInst(e.target.value)} className="w-full bg-slate-50 border-none p-4 rounded-xl mt-1 font-bold focus:ring-2 focus:ring-blue-100 outline-none text-slate-800" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">JÁ PAGAS</label>
                  <input type="number" value={paidInst} onChange={e => setPaidInst(e.target.value)} className="w-full bg-slate-50 border-none p-4 rounded-xl mt-1 font-bold focus:ring-2 focus:ring-blue-100 outline-none text-slate-800" />
                </div>
              </div>
            </div>
            <button onClick={handleSave} className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg hover:bg-sky-600 transition-all shadow-xl shadow-blue-200">
              {editingLoan ? 'Salvar Alterações' : 'Confirmar Registro'}
            </button>
            <button onClick={handleClose} className="absolute top-6 right-6 text-slate-300 hover:text-red-500">
               <X size={24} />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {loans.length === 0 ? (
          <div className="bg-white/50 p-20 rounded-[3rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center opacity-60 text-center">
             <Landmark size={48} className="mb-4 text-slate-300" />
             <p className="font-bold text-xs uppercase text-slate-400">Nenhum empréstimo registrado.</p>
          </div>
        ) : (
          loans.map(loan => {
            const progress = (loan.paidInstallments / loan.totalInstallments) * 100;
            const remaining = loan.totalAmount - (loan.paidInstallments * loan.installmentValue);
            const nextDue = getNextDueDate(loan);
            
            return (
              <div key={loan.id} className="bg-white p-6 lg:p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6 group">
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-lg font-black text-slate-900 uppercase">{loan.name}</h4>
                      <p className="text-[10px] font-black text-primary tracking-widest">FINANCIAMENTO ATIVO</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setEditingLoan(loan)}
                        className="p-2 bg-slate-50 text-slate-400 hover:text-primary hover:bg-blue-50 rounded-xl transition-all"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button 
                        onClick={() => deleteLoan(loan.id)}
                        className="p-2 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">VL. PARCELA</p>
                      <p className="font-black text-slate-800">R$ {loan.installmentValue.toLocaleString('pt-BR')}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">PRÓX. VENCIMENTO</p>
                      <div className="flex items-center gap-1 font-black text-slate-700">
                         <Calendar size={14} className="text-primary" />
                         {loan.paidInstallments >= loan.totalInstallments ? '---' : nextDue.toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">RESTANTE</p>
                      <p className="font-black text-primary">R$ {remaining.toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="col-span-2 lg:col-span-1">
                      <div className="flex justify-between items-center mb-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">PROGRESSO ({loan.paidInstallments}/{loan.totalInstallments})</p>
                        <p className="text-[9px] font-black text-primary">{Math.round(progress)}%</p>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex lg:flex-col justify-end">
                   <button 
                     disabled={loan.paidInstallments >= loan.totalInstallments}
                     onClick={() => payInstallment(loan.id)}
                     className={`
                      px-8 py-3 rounded-2xl font-black text-[10px] flex items-center justify-center gap-2 transition-all shadow-lg
                      ${loan.paidInstallments >= loan.totalInstallments 
                        ? 'bg-emerald-50 text-emerald-500 cursor-not-allowed' 
                        : 'bg-primary text-white hover:bg-sky-600 active:scale-95 shadow-blue-100'}
                     `}
                   >
                     {loan.paidInstallments >= loan.totalInstallments ? (
                       <><CheckCircle2 size={14} /> QUITADO</>
                     ) : (
                       <><CheckCircle2 size={14} /> PAGAR PARCELA</>
                     )}
                   </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default LoansView;