import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, PaymentMethod } from '../types';
import { Download, LayoutPanelLeft, History, Plus, Calendar, Save, ArrowDownLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';

const PlusIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 5v14M5 12h14"/>
  </svg>
);

const MinusIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14"/>
  </svg>
);

interface Props {
  transactions: Transaction[];
  addTransaction: (t: Transaction) => void;
}

const CashBookView: React.FC<Props> = ({ transactions, addTransaction }) => {
  const [tab, setTab] = useState<'FLUXO' | 'PASSADOS'>('FLUXO');
  
  // Form Retroativo State
  const [retroDesc, setRetroDesc] = useState('');
  const [retroVal, setRetroVal] = useState(0);
  const [retroDate, setRetroDate] = useState('');
  const [retroType, setRetroType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [showSuccess, setShowSuccess] = useState(false);

  const filteredData = useMemo(() => {
    // Filter Logic:
    // 1. Exclude CREDIT transactions (they are not cash flow until paid)
    // 2. Filter by 'PASSADOS' vs 'FLUXO'
    
    let entries = transactions.filter(t => t.paymentMethod !== PaymentMethod.CREDIT);
    
    entries = entries.filter(t => (tab === 'PASSADOS' ? t.isPast : !t.isPast));
    
    // Sort Logic: Descending Order (Newest Date First)
    entries = entries.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    const entradas = entries
        .filter(t => t.type === TransactionType.INCOME)
        .reduce((s, t) => s + (Number(t.amount) || 0), 0);
    
    const saidas = entries
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((s, t) => s + (Number(t.amount) || 0), 0);
    
    return {
      list: entries,
      entradas,
      saidas
    };
  }, [transactions, tab]);

  const handleSaveRetro = () => {
    if (!retroDesc || retroVal <= 0 || !retroDate) return;
    
    // Fix: Parse date components manually to create date at Local Noon (12:00)
    // This prevents timezone shifts (UTC vs Local) causing the date to go back 1 day
    const [year, month, day] = retroDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day, 12, 0, 0);

    // Create correct Transaction Object adhering to App Types
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      description: retroDesc,
      amount: retroVal,
      type: retroType,
      category: 'Retroativo', // Default category for cashbook entries
      paymentMethod: PaymentMethod.DEBIT, // Default method
      date: dateObj.toISOString(), // Convert to ISO String for compatibility
      isPast: true 
    };

    addTransaction(newTransaction);

    setRetroDesc('');
    setRetroVal(0);
    // Note: Not clearing date to allow multiple entries for same day
    
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const formatDateSafe = (dateStr: string, format: 'FULL' | 'SHORT' = 'FULL') => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    // If invalid date, return string
    if (isNaN(d.getTime())) return dateStr;

    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();

    if (format === 'SHORT') {
      return `${day}/${month}/${year.toString().slice(2)}`;
    }
    return `${day}/${month}/${year}`;
  };

  const handleExportRelatorio = () => {
    const title = tab === 'FLUXO' ? 'Fluxo Geral' : 'Lancamentos Passados';
    let content = `==================================================\n`;
    content += `         ALTBANK PRO - EXTRATO LIVRO CAIXA        \n`;
    content += `==================================================\n`;
    content += `VISTA: ${title.toUpperCase()}\n`;
    content += `DATA EMISSAO: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}\n`;
    content += `==================================================\n\n`;
    content += `DATA       | TIPO      | DESCRICAO          | VALOR\n`;
    content += `--------------------------------------------------\n`;
    
    filteredData.list.forEach(t => {
      const date = formatDateSafe(t.date);
      const type = t.type === TransactionType.INCOME ? 'RECEBIDO' : 'PAGO    ';
      const desc = t.description.substring(0, 18).padEnd(18);
      const val = `R$ ${t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`.padStart(11);
      content += `${date} | ${type} | ${desc} | ${val}\n`;
    });
    
    content += `\n--------------------------------------------------\n`;
    content += `RESUMO TOTAL:\n`;
    content += `(+) RECEBIDOS: R$ ${filteredData.entradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    content += `(-) PAGOS:     R$ ${filteredData.saidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    content += `==================================================\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio_caixa_${tab.toLowerCase()}.txt`;
    link.click();
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black text-dark italic tracking-tighter">Livro Caixa</h2>
          <p className="text-secondary font-medium text-xs">Gestão de movimentos financeiros.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:gap-6">
        <div className="bg-surface p-4 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem] shadow-sm border border-slate-200 flex flex-col lg:flex-row items-center gap-3 lg:gap-6">
           <div className="w-10 h-10 lg:w-12 lg:h-12 bg-success/10 text-success rounded-full flex items-center justify-center shrink-0">
              <PlusIcon size={20} />
           </div>
           <div className="text-center lg:text-left">
              <p className="text-[7px] lg:text-[10px] font-bold text-secondary tracking-widest uppercase">RECEBIDOS</p>
              <p className="text-sm lg:text-3xl font-black text-success">R$ {filteredData.entradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
           </div>
        </div>
        <div className="bg-surface p-4 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem] shadow-sm border border-slate-200 flex flex-col lg:flex-row items-center gap-3 lg:gap-6">
           <div className="w-10 h-10 lg:w-12 lg:h-12 bg-danger/10 text-danger rounded-full flex items-center justify-center shrink-0">
              <MinusIcon size={20} />
           </div>
           <div className="text-center lg:text-left">
              <p className="text-[7px] lg:text-[10px] font-bold text-secondary tracking-widest uppercase">PAGOS</p>
              <p className="text-sm lg:text-3xl font-black text-danger">R$ {filteredData.saidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
           </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 p-1 bg-background rounded-2xl w-fit">
        <button 
          onClick={() => setTab('FLUXO')}
          className={`px-4 py-2.5 rounded-xl font-black text-[9px] flex items-center gap-2 transition-all uppercase tracking-widest ${tab === 'FLUXO' ? 'bg-surface shadow-sm text-primary' : 'text-secondary'}`}
        >
          <LayoutPanelLeft size={14} /> Fluxo Geral
        </button>
        <button 
          onClick={() => setTab('PASSADOS')}
          className={`px-4 py-2.5 rounded-xl font-black text-[9px] flex items-center gap-2 transition-all uppercase tracking-widest ${tab === 'PASSADOS' ? 'bg-surface shadow-sm text-primary' : 'text-secondary'}`}
        >
          <History size={14} /> Lançamentos Passados
        </button>
      </div>

      <button 
        onClick={handleExportRelatorio}
        className="bg-surface border border-slate-200 px-5 py-3 rounded-2xl font-black text-[9px] uppercase tracking-widest flex items-center gap-2 hover:opacity-80 transition-all shadow-sm text-secondary"
      >
        <Download size={14} /> Exportar Relatório (.txt)
      </button>

      {tab === 'PASSADOS' && (
        <div className="bg-surface p-6 lg:p-8 rounded-[2rem] lg:rounded-[2.5rem] shadow-sm border border-slate-200 animate-in slide-in-from-top duration-500 relative overflow-hidden">
            {showSuccess && (
              <div className="absolute inset-0 bg-success/90 z-50 flex items-center justify-center animate-in fade-in zoom-in duration-300 backdrop-blur-sm">
                <div className="text-center">
                  <CheckCircle2 size={48} className="text-white mx-auto mb-2" />
                  <p className="text-white font-black uppercase tracking-widest text-sm">Registro Salvo!</p>
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-3 mb-6 lg:mb-8 text-center justify-center lg:justify-start">
               <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                  <Plus size={20} />
               </div>
               <h3 className="text-lg font-black uppercase tracking-tighter italic text-dark">Novo Registro Retroativo</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
               <div>
                  <label className="text-[8px] font-black text-secondary opacity-60 uppercase tracking-widest block mb-1 pl-2">DESCRIÇÃO</label>
                  <input 
                    value={retroDesc}
                    onChange={e => setRetroDesc(e.target.value)}
                    placeholder="Ex: Ajuste de Mês"
                    className="w-full bg-background border border-slate-200 p-3.5 rounded-xl font-bold placeholder:text-secondary/30 outline-none focus:ring-2 focus:ring-primary focus:bg-surface text-sm text-dark transition-all"
                  />
               </div>
               <div>
                  <label className="text-[8px] font-black text-secondary opacity-60 uppercase tracking-widest block mb-1 pl-2">VALOR (R$)</label>
                  <input 
                    type="text"
                    inputMode="numeric"
                    value={retroVal === 0 ? '' : retroVal}
                    onChange={e => {
                      const v = e.target.value.replace(/\D/g, '');
                      setRetroVal(v === '' ? 0 : parseFloat(v));
                    }}
                    placeholder="0,00"
                    className="w-full bg-background border border-slate-200 p-3.5 rounded-xl font-black placeholder:text-secondary/30 outline-none focus:ring-2 focus:ring-primary focus:bg-surface text-sm text-dark transition-all"
                  />
               </div>
               <div>
                  <label className="text-[8px] font-black text-secondary opacity-60 uppercase tracking-widest block mb-1 pl-2">DATA ANTIGA</label>
                  <div className="relative">
                    <input 
                      type="date"
                      value={retroDate}
                      onChange={e => setRetroDate(e.target.value)}
                      className="w-full bg-background border border-slate-200 p-3.5 rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary focus:bg-surface text-sm appearance-none text-dark transition-all"
                    />
                    <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary opacity-60 pointer-events-none" />
                  </div>
               </div>
               <div className="flex gap-2">
                  <button 
                    onClick={() => setRetroType(TransactionType.INCOME)}
                    className={`flex-1 py-3.5 rounded-xl font-black text-[8px] transition-all border flex items-center justify-center gap-1 ${retroType === TransactionType.INCOME ? 'bg-success border-success text-white shadow-md' : 'bg-background border-slate-200 text-secondary opacity-60 hover:opacity-100'}`}
                  >
                    <ArrowUpRight size={14} /> RECEBIDO
                  </button>
                  <button 
                    onClick={() => setRetroType(TransactionType.EXPENSE)}
                    className={`flex-1 py-3.5 rounded-xl font-black text-[8px] transition-all border flex items-center justify-center gap-1 ${retroType === TransactionType.EXPENSE ? 'bg-danger border-danger text-white shadow-md' : 'bg-background border-slate-200 text-secondary opacity-60 hover:opacity-100'}`}
                  >
                    <ArrowDownLeft size={14} /> PAGO
                  </button>
                  <button 
                    onClick={handleSaveRetro}
                    className="bg-[#0ea5e9] text-white px-5 py-3.5 rounded-xl font-black flex items-center gap-2 hover:opacity-90 transition-all text-[9px] shadow-lg"
                  >
                    <Save size={14} /> SALVAR
                  </button>
               </div>
            </div>
        </div>
      )}

      <div className="bg-surface rounded-[1.5rem] lg:rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left table-fixed">
          <thead className="bg-background/50 text-[8px] lg:text-[10px] font-black text-secondary opacity-60 uppercase tracking-widest border-b border-slate-100">
            <tr>
              <th className="w-16 lg:w-32 px-2 lg:px-8 py-4 lg:py-6">DATA</th>
              <th className="px-2 lg:px-8 py-4 lg:py-6 text-center">HISTÓRICO</th>
              <th className="w-20 lg:w-40 px-2 lg:px-8 py-4 lg:py-6 text-center">ENTRADA</th>
              <th className="w-20 lg:w-40 px-2 lg:px-8 py-4 lg:py-6 text-center">SAÍDA</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredData.list.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-8 py-16 text-center text-secondary opacity-30 font-bold italic uppercase text-[10px] tracking-widest">Nenhum registro de fluxo de caixa.</td>
              </tr>
            ) : (
              filteredData.list.map((t) => (
                <tr key={t.id} className="hover:bg-background/50 transition-colors">
                  <td className="px-2 lg:px-8 py-3 lg:py-6 font-bold text-secondary opacity-60 text-[8px] lg:text-[10px]">
                    {formatDateSafe(t.date, 'SHORT')}
                  </td>
                  <td className="px-2 lg:px-8 py-3 lg:py-6 font-black text-dark uppercase text-[9px] lg:text-xs tracking-tight text-center truncate">{t.description}</td>
                  <td className="px-2 lg:px-8 py-3 lg:py-6 font-black text-success text-[9px] lg:text-sm text-center">
                    {t.type === TransactionType.INCOME ? `R$ ${t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}
                  </td>
                  <td className="px-2 lg:px-8 py-3 lg:py-6 font-black text-danger text-[9px] lg:text-sm text-center">
                    {t.type === TransactionType.EXPENSE ? `R$ ${t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CashBookView;