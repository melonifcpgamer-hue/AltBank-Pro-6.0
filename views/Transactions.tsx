import React, { useState } from 'react';
import { AppState, Transaction, TransactionType, PaymentMethod } from '../types';
import { Download, Tag, CreditCard as CardIcon, Trash2, Edit2, X, Check } from 'lucide-react';

interface TransactionsViewProps {
  state: AppState;
  onUpdate: (id: string, t: Partial<Transaction>) => void;
  onDelete: (id: string) => void;
}

export default function TransactionsView({ state, onUpdate, onDelete }: TransactionsViewProps) {
  const [filter, setFilter] = useState('ALL'); // ALL, INCOME, EXPENSE
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Edit Form State
  const [editDesc, setEditDesc] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editCategory, setEditCategory] = useState('');

  const handleEdit = (t: Transaction) => {
    setEditingId(t.id);
    setEditDesc(t.description);
    setEditAmount(t.amount.toString());
    setEditDate(t.date.split('T')[0]);
    setEditCategory(t.category);
  };

  const handleSaveEdit = (id: string) => {
    onUpdate(id, {
      description: editDesc,
      amount: parseFloat(editAmount),
      date: new Date(editDate + 'T12:00:00').toISOString(),
      category: editCategory
    });
    setEditingId(null);
  };

  // FILTER: Only show NON-CREDIT transactions in the Extract.
  const filteredTransactions = state.transactions.filter(t => {
    if (t.paymentMethod === PaymentMethod.CREDIT) return false;
    
    if (filter === 'ALL') return true;
    return t.type === filter;
  });

  const handleExport = () => {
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
        <h2 className="text-2xl font-bold text-dark">Extrato de Lançamentos</h2>
        <div className="flex gap-2 w-full md:w-auto">
            <button 
                onClick={handleExport}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-surface hover:opacity-80 text-secondary px-4 py-2 rounded-lg transition-colors border border-border font-medium"
            >
                <Download size={18} /> Exportar
            </button>
        </div>
      </div>

      <div className="bg-surface rounded-xl border border-border shadow-sm overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-border/50 flex gap-2 overflow-x-auto bg-background/50">
          {['ALL', 'INCOME', 'EXPENSE'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-sm border ${
                filter === f 
                  ? 'bg-[#0ea5e9] text-white border-[#0ea5e9] ring-1 ring-[#0ea5e9]' 
                  : 'bg-surface text-secondary border-border hover:bg-background'
              }`}
            >
              {f === 'ALL' ? 'Todos' : f === 'INCOME' ? 'Entradas' : 'Saídas'}
            </button>
          ))}
        </div>

        {/* List - Responsive Card Layout */}
        <div className="divide-y divide-border/50">
          {filteredTransactions.map((t) => (
            <div key={t.id} className="p-4 hover:bg-background/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3">
              {editingId === t.id ? (
                <div className="flex-1 space-y-4 bg-background p-4 rounded-xl border border-primary/20">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">Descrição</label>
                      <input 
                        value={editDesc} 
                        onChange={e => setEditDesc(e.target.value)}
                        className="w-full bg-surface border border-border p-2 rounded-lg text-sm font-bold text-dark outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">Valor (R$)</label>
                      <input 
                        type="number" step="0.01"
                        value={editAmount} 
                        onChange={e => setEditAmount(e.target.value)}
                        className="w-full bg-surface border border-border p-2 rounded-lg text-sm font-bold text-dark outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">Data</label>
                      <input 
                        type="date"
                        value={editDate} 
                        onChange={e => setEditDate(e.target.value)}
                        className="w-full bg-surface border border-border p-2 rounded-lg text-sm font-bold text-dark outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">Categoria</label>
                      <select 
                        value={editCategory} 
                        onChange={e => setEditCategory(e.target.value)}
                        className="w-full bg-surface border border-border p-2 rounded-lg text-sm font-bold text-dark outline-none focus:ring-1 focus:ring-primary"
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
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setEditingId(null)} className="flex items-center gap-1 bg-surface text-secondary px-3 py-1.5 rounded-lg text-xs font-bold border border-border">
                      <X size={14} /> Cancelar
                    </button>
                    <button onClick={() => handleSaveEdit(t.id)} className="flex items-center gap-1 bg-primary text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md">
                      <Check size={14} /> Salvar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Left Side: Icon & Info */}
                  <div className="flex items-start gap-4">
                    {/* Date Box */}
                    <div className="bg-background text-secondary rounded-lg p-2 text-center min-w-[3.5rem] border border-border">
                        <div className="text-xs font-bold uppercase">{new Date(t.date).toLocaleDateString('pt-BR', { month: 'short' })}</div>
                        <div className="text-xl font-bold leading-none text-dark">{new Date(t.date).getDate()}</div>
                    </div>

                    <div>
                        <h3 className="text-lg font-bold text-dark">{t.description}</h3>
                        <div className="flex flex-wrap gap-2 mt-1 text-sm text-secondary">
                            <span className="flex items-center gap-1 bg-background px-2 py-0.5 rounded text-xs font-medium">
                                <Tag size={12}/> {t.category}
                            </span>
                            <span className="flex items-center gap-1 bg-background px-2 py-0.5 rounded text-xs font-medium">
                                <CardIcon size={12}/> {t.paymentMethod}
                            </span>
                            {t.installments && (
                                <span className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-bold border border-primary/20">
                                    {t.installments.current}/{t.installments.total}
                                </span>
                            )}
                        </div>
                    </div>
                  </div>

                  {/* Right Side: Amount & Actions */}
                  <div className="flex items-center justify-between md:justify-end gap-6 mt-2 md:mt-0">
                      <span className={`text-xl md:text-lg font-bold ${t.type === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                        {t.type === 'INCOME' ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(t)}
                          className="p-2 text-secondary hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                          title="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => {
                            if (window.confirm('Deseja realmente excluir este lançamento?')) {
                              onDelete(t.id);
                            }
                          }}
                          className="p-2 text-secondary hover:text-danger hover:bg-danger/10 rounded-lg transition-all"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                  </div>
                </>
              )}
            </div>
          ))}

          {filteredTransactions.length === 0 && (
             <div className="p-12 text-center text-secondary opacity-50">
                 <p className="text-lg">Nenhum lançamento no extrato.</p>
                 <p className="text-sm">Compras no Crédito aparecem na aba Faturas.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
