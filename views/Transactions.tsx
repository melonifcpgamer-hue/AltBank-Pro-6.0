import React, { useState, useEffect } from 'react';
import { AppState, Transaction, TransactionType, PaymentMethod } from '../types';
import { Plus, Download, Filter, Calendar, Tag, CreditCard as CardIcon } from 'lucide-react';

interface TransactionsViewProps {
  state: AppState;
  onAdd: (t: Transaction) => void;
}

export default function TransactionsView({ state, onAdd }: TransactionsViewProps) {
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('ALL'); // ALL, INCOME, EXPENSE

  // Form State
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.DEBIT);
  const [category, setCategory] = useState('Outros');
  const [cardId, setCardId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [nextInvoice, setNextInvoice] = useState(false);
  const [installments, setInstallments] = useState('1');

  // Automatic Logic for Next Invoice
  useEffect(() => {
    if (method === PaymentMethod.CREDIT && cardId && date) {
        const card = state.cards.find(c => c.id === cardId);
        if (card) {
            const transactionDate = new Date(date);
            const day = transactionDate.getDate() + 1; // Fix timezone offset for calculation (YYYY-MM-DD is UTC 0 usually)
            // Actually, splitting ISO string gives local date part usually, but let's be safe.
            // Better: parseInt(date.split('-')[2])
            const dayOfMonth = parseInt(date.split('-')[2]);
            
            // Logic: Closing date is approx 7 days before due date
            // If Due Day is 15, Closing is 8.
            // If Day is 12. 12 >= 8 -> Next Invoice.
            let closingDay = card.dueDay - 7;
            
            // Handle early month due dates (e.g. Due 5th -> Closing ~28th prev month)
            // If closingDay <= 0, it wraps to previous month, effectively meaning "early in the month is already next invoice"
            // But for simplicity of the requested logic:
            if (closingDay <= 0) closingDay = 1; // Fallback for very early dates
            
            if (dayOfMonth >= closingDay) {
                setNextInvoice(true);
            } else {
                setNextInvoice(false);
            }
        }
    }
  }, [cardId, date, method, state.cards]);

  // FILTER: Only show NON-CREDIT transactions in the Extract.
  // Credit transactions belong in the Invoice view until paid.
  const filteredTransactions = state.transactions.filter(t => {
    if (t.paymentMethod === PaymentMethod.CREDIT) return false;
    
    if (filter === 'ALL') return true;
    return t.type === filter;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc || !amount) return;

    const numInstallments = parseInt(installments) || 1;
    const totalAmount = parseFloat(amount);
    const installmentValue = totalAmount / numInstallments;

    if (method === PaymentMethod.CREDIT && numInstallments > 1) {
        // Create multiple transactions for installments
        for (let i = 0; i < numInstallments; i++) {
            const installmentDate = new Date(date + 'T12:00:00');
            installmentDate.setMonth(installmentDate.getMonth() + i);
            
            const newTransaction: Transaction = {
                id: Date.now().toString() + i,
                description: `${desc} (${i + 1}/${numInstallments})`,
                amount: installmentValue,
                type,
                date: installmentDate.toISOString(),
                category,
                paymentMethod: method,
                cardId: cardId,
                nextInvoice: nextInvoice,
                installments: { current: i + 1, total: numInstallments }
            };
            onAdd(newTransaction);
        }
    } else {
        const newTransaction: Transaction = {
            id: Date.now().toString(),
            description: desc,
            amount: totalAmount,
            type,
            date: new Date(date + 'T12:00:00').toISOString(),
            category,
            paymentMethod: method,
            cardId: method === PaymentMethod.CREDIT ? cardId : undefined,
            nextInvoice: method === PaymentMethod.CREDIT ? nextInvoice : undefined
        };
        onAdd(newTransaction);
    }

    setShowModal(false);
    // Reset
    setDesc('');
    setAmount('');
    setType(TransactionType.EXPENSE);
    setDate(new Date().toISOString().split('T')[0]);
    setNextInvoice(false);
    setInstallments('1');
  };

  const handleExport = () => {
      // Export should also respect the view's logic (excluding raw credit card purchases)
      const text = filteredTransactions.map(t => 
        `${new Date(t.date).toLocaleDateString()} | ${t.description} | ${t.type} | R$ ${t.amount.toFixed(2)}`
      ).join('\n');
      
      const element = document.createElement("a");
      const file = new Blob([text], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = "extrato-altbank.txt";
      document.body.appendChild(element);
      element.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Extrato & Lançamentos</h2>
        <div className="flex gap-2 w-full md:w-auto">
            <button 
                onClick={handleExport}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors border border-slate-300 font-medium"
            >
                <Download size={18} /> Exportar
            </button>
            <button 
                onClick={() => setShowModal(true)}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-sky-600 text-white px-4 py-2 rounded-lg transition-colors shadow-md font-bold"
            >
                <Plus size={18} /> Novo
            </button>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-slate-100 flex gap-2 overflow-x-auto bg-slate-50">
          {['ALL', 'INCOME', 'EXPENSE'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-sm border ${
                filter === f 
                  ? 'bg-white text-primary border-primary ring-1 ring-primary' 
                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {f === 'ALL' ? 'Todos' : f === 'INCOME' ? 'Entradas' : 'Saídas'}
            </button>
          ))}
        </div>

        {/* List - Responsive Card Layout */}
        <div className="divide-y divide-slate-100">
          {filteredTransactions.map((t) => (
            <div key={t.id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Left Side: Icon & Info */}
              <div className="flex items-start gap-4">
                 {/* Date Box */}
                 <div className="bg-slate-100 text-slate-600 rounded-lg p-2 text-center min-w-[3.5rem] border border-slate-200">
                    <div className="text-xs font-bold uppercase">{new Date(t.date).toLocaleDateString('pt-BR', { month: 'short' })}</div>
                    <div className="text-xl font-bold leading-none">{new Date(t.date).getDate()}</div>
                 </div>

                 <div>
                    <h3 className="text-lg font-bold text-slate-800">{t.description}</h3>
                    <div className="flex flex-wrap gap-2 mt-1 text-sm text-slate-500">
                        <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-xs font-medium">
                            <Tag size={12}/> {t.category}
                        </span>
                        <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-xs font-medium">
                            <CardIcon size={12}/> {t.paymentMethod}
                        </span>
                        {t.installments && (
                            <span className="flex items-center gap-1 bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs font-bold border border-blue-100">
                                {t.installments.current}/{t.installments.total}
                            </span>
                        )}
                    </div>
                 </div>
              </div>

              {/* Right Side: Amount */}
              <div className="flex items-center justify-between md:justify-end gap-4 mt-2 md:mt-0">
                  <span className={`text-xl md:text-lg font-bold ${t.type === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                    {t.type === 'INCOME' ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
              </div>
            </div>
          ))}

          {filteredTransactions.length === 0 && (
             <div className="p-12 text-center text-slate-400">
                 <p className="text-lg">Nenhum lançamento no extrato.</p>
                 <p className="text-sm">Compras no Crédito aparecem na aba Faturas.</p>
             </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl p-6 border border-slate-200 animation-fade-in">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Novo Lançamento</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Tipo</label>
                    <div className="flex mt-1 rounded-lg overflow-hidden border border-slate-200">
                        <button 
                            type="button"
                            onClick={() => setType(TransactionType.EXPENSE)}
                            className={`flex-1 py-3 text-sm font-bold ${type === TransactionType.EXPENSE ? 'bg-danger text-white' : 'bg-slate-50 text-slate-500'}`}
                        >
                            Saída
                        </button>
                        <button 
                            type="button"
                            onClick={() => setType(TransactionType.INCOME)}
                            className={`flex-1 py-3 text-sm font-bold ${type === TransactionType.INCOME ? 'bg-success text-white' : 'bg-slate-50 text-slate-500'}`}
                        >
                            Entrada
                        </button>
                    </div>
                 </div>
                 <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Valor</label>
                    <input 
                        type="number" step="0.01" required
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                        placeholder="0.00"
                    />
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Data</label>
                    <input 
                        type="date" required
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                </div>
                <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Descrição</label>
                    <input 
                        type="text" required
                        value={desc}
                        onChange={e => setDesc(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                        placeholder="Ex: Mercado"
                    />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Categoria</label>
                    <select 
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                    >
                        <option>Alimentação</option>
                        <option>Transporte</option>
                        <option>Lazer</option>
                        <option>Saúde</option>
                        <option>Salário</option>
                        <option>Outros</option>
                    </select>
                </div>
                <div>
                    <label className="text-xs text-slate-500 uppercase font-bold">Pagamento</label>
                    <select 
                        value={method}
                        onChange={e => setMethod(e.target.value as PaymentMethod)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                    >
                        <option value={PaymentMethod.DEBIT}>Débito/Dinheiro</option>
                        <option value={PaymentMethod.CREDIT}>Crédito</option>
                        <option value={PaymentMethod.PIX}>Pix</option>
                    </select>
                </div>
              </div>

              {method === PaymentMethod.CREDIT && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-slate-500 uppercase font-bold">Cartão</label>
                            <select 
                                required
                                value={cardId}
                                onChange={e => setCardId(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                            >
                                <option value="">Selecione o Cartão</option>
                                {state.cards.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-slate-500 uppercase font-bold">Parcelas</label>
                            <select 
                                value={installments}
                                onChange={e => setInstallments(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-800 mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                            >
                                {[1,2,3,4,5,6,7,8,9,10,12,18,24,36].map(n => (
                                    <option key={n} value={n.toString()}>{n}x</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="text-xs text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100 font-medium">
                        Atenção: Lançamentos no crédito aparecerão na aba Faturas e não descontarão do saldo atual até o pagamento da fatura.
                    </div>
                  </div>
              )}

              <div className="flex gap-4 mt-6 pt-4 border-t border-slate-100">
                <button 
                    type="button" 
                    onClick={() => setShowModal(false)}
                    className="flex-1 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 py-3 rounded-lg font-bold transition-colors"
                >
                    Cancelar
                </button>
                <button 
                    type="submit" 
                    className="flex-1 bg-primary hover:bg-sky-600 text-white font-bold py-3 rounded-lg shadow-lg transition-colors"
                >
                    Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}