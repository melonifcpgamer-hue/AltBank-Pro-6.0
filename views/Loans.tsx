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
  const [nextDueDate, setNextDueDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (editingLoan) {
      setDesc(editingLoan.name);
      setTotal(editingLoan.totalAmount.toString());
      setInstVal(editingLoan.installmentValue.toString());
      setTotalInst(editingLoan.totalInstallments.toString());
      setPaidInst(editingLoan.paidInstallments.toString());
      setDueDay((editingLoan.dueDay || 10).toString());
      if (editingLoan.nextDueDate) {
        setNextDueDate(editingLoan.nextDueDate.split('T')[0]);
      } else if (editingLoan.startDate) {
        setNextDueDate(editingLoan.startDate.split('T')[0]);
      }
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
    setNextDueDate(new Date().toISOString().split('T')[0]);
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
      dueDay: parseInt(dueDay), // Save the day
      nextDueDate: new Date(nextDueDate + 'T12:00:00').toISOString()
    };

    if (editingLoan) {
      updateLoan(editingLoan.id, loanData);
    } else {
      addLoan(loanData);
    }
    handleClose();
  };

  const getNextDueDate = (loan: Loan) => {
    if (loan.nextDueDate) {
      return new Date(loan.nextDueDate);
    }
    
    // Fallback for old loans
    const start = loan.startDate ? new Date(loan.startDate) : new Date();
    const day = loan.dueDay || 10;
    
    const nextDate = new Date(start);
    nextDate.setDate(1); 
    nextDate.setMonth(start.getMonth() + loan.paidInstallments);
    
    const maxDay = new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate();
    nextDate.setDate(Math.min(day, maxDay));
    
    return nextDate;
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black text-dark italic">Meus Empréstimos</h2>
          <p className="text-secondary font-medium text-xs lg:text-sm">Gestão de parcelamentos e dívidas ativas.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-[#0ea5e9] text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:opacity-90 transition-all shadow-xl"
        >
          <Plus size={20} /> NOVO REGISTRO
        </button>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in zoom-in duration-300">
          <div className="bg-surface p-8 lg:p-10 rounded-[2.5rem] shadow-2xl border border-border space-y-8 w-full max-w-4xl relative">
            <h3 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tighter text-dark">
              <Landmark className="text-primary" /> {editingLoan ? 'EDITAR EMPRÉSTIMO' : 'CADASTRAR EMPRÉSTIMO'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-bold text-secondary tracking-widest uppercase">DESCRIÇÃO</label>
                <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Ex: Financiamento Carro" className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold focus:ring-2 focus:ring-primary/20 outline-none text-dark" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-secondary tracking-widest uppercase">VALOR TOTAL (SOMA DE TODAS AS PARCELAS)</label>
                <input type="number" value={total} onChange={e => setTotal(e.target.value)} placeholder="0.00" className="w-full bg-background border-none p-4 rounded-xl mt-1 font-black text-lg focus:ring-2 focus:ring-primary/20 outline-none text-dark" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] font-bold text-secondary tracking-widest uppercase">DIA VENCIMENTO</label>
                    <input type="number" min="1" max="31" value={dueDay} onChange={e => setDueDay(e.target.value)} placeholder="10" className="w-full bg-background border-none p-4 rounded-xl mt-1 font-black text-lg focus:ring-2 focus:ring-primary/20 outline-none text-dark" />
                </div>
                <div>
                    <label className="text-[10px] font-bold text-secondary tracking-widest uppercase">DATA DO PRÓXIMO VENCIMENTO</label>
                    <input type="date" value={nextDueDate} onChange={e => setNextDueDate(e.target.value)} className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold focus:ring-2 focus:ring-primary/20 outline-none text-dark" />
                    <p className="text-[8px] font-bold text-primary mt-1 ml-1 uppercase tracking-widest italic">
                      Informe a data da próxima parcela que você deve pagar.
                    </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] font-bold text-secondary tracking-widest uppercase">VALOR PARCELA</label>
                    <input type="number" value={instVal} onChange={e => setInstVal(e.target.value)} placeholder="0.00" className="w-full bg-background border-none p-4 rounded-xl mt-1 font-black text-lg focus:ring-2 focus:ring-primary/20 outline-none text-dark" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-secondary tracking-widest uppercase">TOTAL</label>
                    <input type="number" value={totalInst} onChange={e => setTotalInst(e.target.value)} className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold focus:ring-2 focus:ring-primary/20 outline-none text-dark" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-secondary tracking-widest uppercase">PAGAS</label>
                    <input type="number" value={paidInst} onChange={e => setPaidInst(e.target.value)} className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold focus:ring-2 focus:ring-primary/20 outline-none text-dark" />
                  </div>
                </div>
              </div>
            </div>
            <button onClick={handleSave} className="w-full py-5 bg-[#0ea5e9] text-white rounded-2xl font-black text-lg hover:opacity-90 transition-all shadow-xl">
              {editingLoan ? 'Salvar Alterações' : 'Confirmar Registro'}
            </button>
            <button onClick={handleClose} className="absolute top-6 right-6 text-secondary hover:text-danger">
               <X size={24} />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {loans.length === 0 ? (
          <div className="bg-surface/50 p-20 rounded-[3rem] border-2 border-dashed border-border flex flex-col items-center justify-center opacity-60 text-center">
             <Landmark size={48} className="mb-4 text-secondary" />
             <p className="font-bold text-xs uppercase text-secondary">Nenhum empréstimo registrado.</p>
          </div>
        ) : (
          loans.map(loan => {
            const progress = (loan.paidInstallments / loan.totalInstallments) * 100;
            const remaining = (loan.totalInstallments - loan.paidInstallments) * loan.installmentValue;
            const nextDue = getNextDueDate(loan);
            
            return (
              <div key={loan.id} className="bg-surface p-6 lg:p-8 rounded-[2rem] shadow-sm border border-border/50 flex flex-col lg:flex-row lg:items-center justify-between gap-6 group">
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-lg font-black text-dark uppercase">{loan.name}</h4>
                      <p className="text-[10px] font-black text-primary tracking-widest">FINANCIAMENTO ATIVO</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setEditingLoan(loan)}
                        className="p-2 bg-background text-secondary hover:text-primary hover:bg-primary/10 rounded-xl transition-all"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button 
                        onClick={() => deleteLoan(loan.id)}
                        className="p-2 bg-background text-secondary hover:text-danger hover:bg-danger/10 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div>
                      <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">VALOR TOTAL</p>
                      <p className="font-black text-dark opacity-60 text-xs">R$ {loan.totalAmount.toLocaleString('pt-BR')}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">VL. PARCELA</p>
                      <p className="font-black text-dark">R$ {loan.installmentValue.toLocaleString('pt-BR')}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">PRÓX. VENCIMENTO</p>
                      <div className="flex items-center gap-1 font-black text-dark opacity-80">
                         <Calendar size={14} className="text-primary" />
                         {loan.paidInstallments >= loan.totalInstallments ? '---' : nextDue.toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                    <div>
                      <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">RESTANTE</p>
                      <p className="font-black text-primary">R$ {remaining.toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="col-span-2 lg:col-span-1">
                      <div className="flex justify-between items-center mb-1">
                        <p className="text-[9px] font-bold text-secondary uppercase tracking-widest">PROGRESSO ({loan.paidInstallments}/{loan.totalInstallments})</p>
                        <p className="text-[9px] font-black text-primary">{Math.round(progress)}%</p>
                      </div>
                      <div className="h-2 bg-background rounded-full overflow-hidden">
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
                        ? 'bg-success/10 text-success cursor-not-allowed' 
                        : 'bg-[#0ea5e9] text-white hover:opacity-90 active:scale-95'}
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