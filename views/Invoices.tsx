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

  // Verifica se a fatura está paga procurando pela transação de pagamento
  const isCurrentMonthPaid = useMemo(() => {
    const paymentDesc = `Pagamento Fatura ${MONTHS_LIST[activeMonthIndex]} ${currentYear}`;
    return transactions.some(t => t.description === paymentDesc);
  }, [transactions, activeMonthIndex, currentYear]);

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
      
      const d = new Date(t.date);
      // Filtra pelo Mês ATIVO e pelo Ano ATUAL
      // Ajuste: getMonth() é 0-indexed, activeMonthIndex também
      return d.getMonth() === activeMonthIndex && d.getFullYear() === currentYear;
    });
  }, [transactions, activeMonthIndex, currentYear]);

  const totalInvoice = filteredExpenses.reduce((s, t) => s + t.amount, 0);

  const handleAddInvoiceExpense = () => {
    const totalVal = parseFloat(expenseVal);
    const numInstallments = parseInt(installments) || 1;
    if (!selectedCardId || !expenseDesc || isNaN(totalVal)) return;
    const card = cards.find(c => c.id === selectedCardId);
    if (!card) return;

    const installmentValue = totalVal / numInstallments;
    
    // Define a data base como o dia 10 do mês que está sendo visualizado na tela
    // Nota: Se o mês visualizado já passou, isso criará despesas no passado (correto para lançamentos retroativos)
    // Se for futuro, lança no futuro.
    const baseDate = new Date(currentYear, activeMonthIndex, 10, 12, 0, 0);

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
    if (totalInvoice <= 0) return;
    
    const paymentTrans: Transaction = {
        id: Date.now().toString(),
        description: `Pagamento Fatura ${MONTHS_LIST[activeMonthIndex]} ${currentYear}`,
        amount: totalInvoice,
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
    <div className="space-y-0 -mt-8 -mx-4 lg:-mx-6 min-h-screen bg-white">
      <div className="bg-white border-b border-gray-100 flex items-center justify-between p-5 sticky top-0 z-20">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-primary rounded-xl flex items-center justify-center">
              <FileText size={20} />
            </div>
            <div>
              <h1 className="font-black text-lg uppercase tracking-tighter text-slate-800">Fatura</h1>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Controle de Crédito</p>
            </div>
         </div>
      </div>

      <div className="relative border-b border-gray-100 bg-white sticky top-[73px] z-10 flex items-center px-4">
        <button onClick={() => changeMonth(-1)} className="p-2 text-gray-400 hover:text-primary shrink-0">
          <ChevronLeft size={20} />
        </button>
        
        <div ref={scrollRef} className="flex overflow-x-auto p-4 gap-4 no-scrollbar flex-1 items-center">
          {MONTHS_LIST.map((m, idx) => (
            <button 
              key={m}
              onClick={() => setActiveMonthIndex(idx)}
              className={`px-6 py-2 rounded-full font-black text-[11px] whitespace-nowrap transition-all uppercase tracking-widest ${activeMonthIndex === idx ? 'bg-primary text-white shadow-lg' : 'text-gray-400 hover:text-primary'}`}
            >
              {m}
            </button>
          ))}
        </div>

        <button onClick={() => changeMonth(1)} className="p-2 text-gray-400 hover:text-primary shrink-0">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className={`${isCurrentMonthPaid ? 'bg-emerald-500' : 'bg-primary'} pt-16 pb-12 px-8 text-white flex flex-col items-center justify-center space-y-4 transition-all duration-700`}>
         <div className="flex flex-col items-center space-y-1">
           <p className="text-[10px] font-black tracking-[0.4em] uppercase opacity-60">VALOR TOTAL FATURA</p>
           <h2 className="text-5xl lg:text-6xl font-black tracking-tighter">R$ {totalInvoice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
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

      <div className="p-6 flex justify-center bg-white border-b border-gray-50">
         <div className="bg-gray-100 p-1.5 rounded-full flex w-full max-sm shadow-inner">
            <button 
              onClick={() => setActiveTab('CARTÕES')}
              className={`flex-1 py-2.5 rounded-full font-black text-[10px] uppercase transition-all tracking-widest ${activeTab === 'CARTÕES' ? 'bg-primary text-white shadow-lg' : 'text-gray-400'}`}
            >
              Por Cartão
            </button>
            <button 
              onClick={() => setActiveTab('LANÇAMENTOS')}
              className={`flex-1 py-2.5 rounded-full font-black text-[10px] uppercase transition-all tracking-widest ${activeTab === 'LANÇAMENTOS' ? 'bg-primary text-white shadow-lg' : 'text-gray-400'}`}
            >
              Lançamentos
            </button>
         </div>
      </div>

      <div className="bg-white px-6 pb-40">
        {activeTab === 'LANÇAMENTOS' ? (
          <div className="divide-y divide-gray-50">
            {filteredExpenses.length === 0 ? (
              <div className="py-24 text-center opacity-30 flex flex-col items-center">
                 <Search size={40} className="mb-4 text-black" />
                 <p className="font-black text-xs uppercase tracking-widest italic text-black">Nenhum gasto em {MONTHS_LIST[activeMonthIndex]}</p>
              </div>
            ) : (
              filteredExpenses.map(t => (
                <div key={t.id} className="flex justify-between items-center py-5 transition-colors hover:bg-gray-50/50 -mx-6 px-6">
                  <div className="flex items-center gap-4">
                    <p className="text-[10px] font-black text-gray-300 w-12 shrink-0">{formatDateShort(t.date)}</p>
                    <div className="space-y-0.5">
                      <p className="text-xs font-black text-slate-800 uppercase tracking-tight">{t.description}</p>
                      <p className="text-[9px] font-bold text-blue-400 tracking-widest uppercase">Crédito</p>
                    </div>
                  </div>
                  <p className="text-sm font-black text-slate-900 tracking-tighter">R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 py-6">
            {cards.length === 0 ? (
              <p className="text-center py-10 font-bold text-gray-400 uppercase text-[10px]">Sem cartões cadastrados.</p>
            ) : (
              cards.map(card => {
                // Gasto apenas neste mês selecionado para exibição informativa
                const cardSpentThisMonth = filteredExpenses
                  .filter(e => e.cardId === card.id || e.description.startsWith(card.name))
                  .reduce((s, e) => s + e.amount, 0);
                
                // Lógica de Limite Global: Somar todos os gastos no crédito deste cartão no ANO ATUAL que não estejam pagos
                const totalUnpaidSpent = transactions.filter(t => {
                  if (t.paymentMethod !== PaymentMethod.CREDIT) return false;
                  if (t.cardId && t.cardId !== card.id) return false;
                  // Fallback para descrição se não tiver cardId (legado)
                  if (!t.cardId && !t.description.startsWith(card.name)) return false;
                  
                  // Verifica se o mês desta transação está pago
                  const d = new Date(t.date);
                  const mIndex = d.getMonth();
                  const tYear = d.getFullYear();
                  
                  const paymentDesc = `Pagamento Fatura ${MONTHS_LIST[mIndex]} ${tYear}`;
                  const isPaid = transactions.some(ptr => ptr.description === paymentDesc);
                  
                  return !isPaid;
                }).reduce((s, t) => s + t.amount, 0);

                const totalLimit = (card.limit || 0) + (card.additionalLimit || 0);
                const remaining = totalLimit - totalUnpaidSpent;
                
                // CÁLCULO INVERTIDO: Porcentagem do que SOBRA, não do que foi gasto.
                const availablePercentage = totalLimit > 0 ? Math.max(0, Math.min(100, (remaining / totalLimit) * 100)) : 0;

                return (
                  <div key={card.id} className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 flex flex-col gap-5">
                    <div className="flex justify-between items-center">
                       <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                             <CardIcon size={18} />
                          </div>
                          <div>
                            <p className="font-black text-xs uppercase tracking-tight text-black">{card.name}</p>
                            <p className="text-[9px] font-bold text-gray-400">Limite R$ {totalLimit.toLocaleString('pt-BR')}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">NO MÊS ({MONTHS_LIST[activeMonthIndex]})</p>
                          <p className={`font-black text-sm ${isCurrentMonthPaid ? 'text-emerald-600' : 'text-black'}`}>
                            R$ {cardSpentThisMonth.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            {isCurrentMonthPaid && <span className="ml-1 text-[8px]">(PAGO)</span>}
                          </p>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                          <span className={`${availablePercentage < 20 ? 'text-red-500' : 'text-emerald-600'}`}>
                             LIMITE LIVRE: R$ {Math.max(0, remaining).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <span className="text-gray-400">{Math.round(availablePercentage)}% DISPONÍVEL</span>
                       </div>
                       <div className="h-2 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                          <div 
                            className={`h-full transition-all duration-1000 ${availablePercentage < 20 ? 'bg-red-500' : 'bg-emerald-500'}`} 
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

      {!isCurrentMonthPaid && (
        <button 
          onClick={() => setShowAdd(true)}
          className="fixed bottom-8 right-8 z-50 bg-primary text-white p-5 rounded-full font-black flex items-center gap-2 shadow-2xl shadow-blue-200 hover:scale-110 active:scale-95 transition-all"
        >
          <Plus size={24} />
          <span className="hidden lg:inline text-sm pr-2 uppercase tracking-widest">Novo Gasto</span>
        </button>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white p-8 lg:p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 w-full max-w-lg relative">
              <h3 className="text-2xl font-black mb-8 flex items-center gap-3 uppercase tracking-tighter text-black">
                <Landmark className="text-primary" /> LANÇAR COMPRA
              </h3>
              
              <div className="space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">CARTÃO</label>
                    <select 
                      value={selectedCardId}
                      onChange={e => setSelectedCardId(e.target.value)}
                      className="w-full bg-gray-50 border-none p-4 rounded-xl font-black outline-none text-sm focus:ring-2 focus:ring-blue-100 text-black"
                    >
                      <option value="">ESCOLHA UM CARTÃO</option>
                      {cards.map(c => <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">DESCRIÇÃO</label>
                    <input 
                      value={expenseDesc}
                      onChange={e => setExpenseDesc(e.target.value)}
                      placeholder="Uber, Amazon, etc..."
                      className="w-full bg-gray-50 border-none p-4 rounded-xl font-bold outline-none text-sm focus:ring-2 focus:ring-blue-100 text-black"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">VALOR TOTAL (R$)</label>
                        <input 
                          type="number"
                          value={expenseVal}
                          onChange={e => setExpenseVal(e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-gray-50 border-none p-5 rounded-xl font-black text-xl outline-none focus:ring-2 focus:ring-blue-100 text-black"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2 flex items-center gap-1">
                          <ListOrdered size={12} /> PARCELAS
                        </label>
                        <select 
                          value={installments}
                          onChange={e => setInstallments(e.target.value)}
                          className="w-full bg-gray-50 border-none p-5 rounded-xl font-black text-xl outline-none focus:ring-2 focus:ring-blue-100 text-black"
                        >
                          {[1,2,3,4,5,6,7,8,9,10,12,18,24,36].map(n => (
                            <option key={n} value={n}>{n}x</option>
                          ))}
                        </select>
                    </div>
                 </div>
                 <button 
                   onClick={handleAddInvoiceExpense}
                   className="w-full py-5 bg-primary text-white rounded-2xl font-black text-lg hover:bg-sky-600 transition-all shadow-xl shadow-blue-100"
                 >
                   CONFIRMAR COMPRA
                 </button>
              </div>

              <button onClick={() => setShowAdd(false)} className="absolute top-8 right-8 text-gray-300 hover:text-primary transition-colors">
                <X size={24} />
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default InvoicesView;