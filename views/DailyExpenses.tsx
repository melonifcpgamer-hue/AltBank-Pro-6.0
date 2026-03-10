import React, { useState, useEffect } from 'react';
import { AppState, Transaction, TransactionType, PaymentMethod } from '../types';
import { Plus, CreditCard as CardIcon, Calendar, Tag, DollarSign } from 'lucide-react';

interface DailyExpensesProps {
  state: AppState;
  onAdd: (t: Transaction) => void;
}

export default function DailyExpenses({ state, onAdd }: DailyExpensesProps) {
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
  const [success, setSuccess] = useState(false);

  // Automatic Logic for Next Invoice
  useEffect(() => {
    if (method === PaymentMethod.CREDIT && cardId && date) {
        const card = state.cards.find(c => c.id === cardId);
        if (card) {
            const dayOfMonth = parseInt(date.split('-')[2]);
            let closingDay = card.dueDay - 7;
            if (closingDay <= 0) closingDay = 1;
            
            if (dayOfMonth >= closingDay) {
                setNextInvoice(true);
            } else {
                setNextInvoice(false);
            }
        }
    }
  }, [cardId, date, method, state.cards]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc || !amount) return;

    const numInstallments = parseInt(installments) || 1;
    const totalAmount = parseFloat(amount);
    const installmentValue = totalAmount / numInstallments;

    if (method === PaymentMethod.CREDIT && numInstallments > 1) {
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

    // Success feedback
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);

    // Reset
    setDesc('');
    setAmount('');
    setType(TransactionType.EXPENSE);
    setDate(new Date().toISOString().split('T')[0]);
    setNextInvoice(false);
    setInstallments('1');
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black text-dark tracking-tight italic">Gasto do Dia a Dia</h2>
        <p className="text-secondary font-bold text-xs uppercase tracking-widest mt-1">Registre seus lançamentos rápidos</p>
      </div>

      <div className="bg-surface rounded-[2.5rem] shadow-xl border border-border p-8 relative overflow-hidden">
        {success && (
          <div className="absolute inset-0 bg-success/10 backdrop-blur-sm flex items-center justify-center z-10 animate-in fade-in duration-300">
            <div className="bg-success text-white px-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2">
              <Plus size={20} /> Lançamento Realizado!
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Valor do Gasto</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary font-black text-lg">R$</span>
              <input 
                type="number" step="0.01" required
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full bg-background border-none rounded-2xl p-4 pl-12 text-dark font-black text-xl focus:ring-2 focus:ring-primary focus:outline-none transition-all placeholder:text-secondary/20"
                placeholder="0,00"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Descrição</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={20} />
                <input 
                  type="text" required
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  className="w-full bg-background border-none rounded-2xl p-4 pl-12 text-dark font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                  placeholder="Ex: Almoço, Uber..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Data</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={20} />
                <input 
                  type="date" required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-background border-none rounded-2xl p-4 pl-12 text-dark font-bold focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Categoria</label>
              <div className="relative">
                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={20} />
                <select 
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-background border-none rounded-2xl p-4 pl-12 text-dark font-bold appearance-none focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                >
                  <option>Alimentação</option>
                  <option>Transporte</option>
                  <option>Lazer</option>
                  <option>Saúde</option>
                  <option>Salário</option>
                  <option>Educação</option>
                  <option>Moradia</option>
                  <option>Outros</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Forma de Pagamento</label>
              <div className="relative">
                <CardIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={20} />
                <select 
                  value={method}
                  onChange={e => setMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-background border-none rounded-2xl p-4 pl-12 text-dark font-bold appearance-none focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                >
                  <option value={PaymentMethod.DEBIT}>Débito/Dinheiro</option>
                  <option value={PaymentMethod.CREDIT}>Crédito</option>
                  <option value={PaymentMethod.PIX}>Pix</option>
                </select>
              </div>
            </div>
          </div>

          {method === PaymentMethod.CREDIT && (
            <div className="space-y-4 p-6 bg-background rounded-[1.5rem] border border-border animate-in slide-in-from-top duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Cartão</label>
                  <select 
                    required
                    value={cardId}
                    onChange={e => setCardId(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl p-3 text-dark font-bold focus:ring-2 focus:ring-primary focus:outline-none"
                  >
                    <option value="">Selecione o Cartão</option>
                    {state.cards.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest ml-1">Parcelas</label>
                  <select 
                    value={installments}
                    onChange={e => setInstallments(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl p-3 text-dark font-bold focus:ring-2 focus:ring-primary focus:outline-none"
                  >
                    {[1,2,3,4,5,6,7,8,9,10,12,18,24,36].map(n => (
                      <option key={n} value={n.toString()}>{n}x</option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-[10px] text-amber-600 font-bold uppercase tracking-widest italic">
                * Lançamentos no crédito aparecem na aba Faturas.
              </p>
            </div>
          )}

          <button 
            type="submit" 
            className="w-full bg-primary hover:opacity-90 text-white font-black py-5 rounded-[1.5rem] shadow-[0_15px_40px_rgba(14,165,233,0.3)] hover:shadow-[0_20px_50px_rgba(14,165,233,0.4)] transition-all uppercase tracking-[0.2em] text-sm flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            <Plus size={20} /> Confirmar Lançamento
          </button>
        </form>
      </div>

    </div>
  );
}
