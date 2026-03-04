import React, { useState } from 'react';
import { CreditCard as CreditCardType } from '../types';
import { CreditCard, Plus, Info, X, Trash2 } from 'lucide-react';

interface Props {
  cards: CreditCardType[];
  addCard: (c: any) => void;
  deleteCard: (id: string) => void;
}

import { getContrastClass } from '../colorUtils';

const INSTITUTIONS = [
  'PicPay', 'Next', 'PagBank', 'Mercado Pago', 'Banco Will', 'Caixa', 'Nubank', 'Inter', 'Itaú', 'Bradesco', 'C6 Bank', 'Santander', 'Outro'
];

const COLORS = [
  { name: 'Azul', hex: '#2563eb' },
  { name: 'Ciano', hex: '#06b6d4' },
  { name: 'Roxo', hex: '#9333ea' },
  { name: 'Verde', hex: '#10b981' },
  { name: 'Laranja', hex: '#f97316' },
  { name: 'Preto', hex: '#1e293b' },
  { name: 'Vermelho', hex: '#dc2626' },
  { name: 'Amarelo', hex: '#eab308' },
  { name: 'Rosa', hex: '#ec4899' },
  { name: 'Dourado', hex: '#d97706' },
  { name: 'Cinza', hex: '#64748b' },
];

const CardsView: React.FC<Props> = ({ cards, addCard, deleteCard }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [inst, setInst] = useState(INSTITUTIONS[0]);
  const [manualInst, setManualInst] = useState('');
  const [limit, setLimit] = useState('');
  const [addon, setAddon] = useState('');
  const [day, setDay] = useState('10');
  const [color, setColor] = useState(COLORS[0].hex);

  const handleSave = () => {
    addCard({
      institution: inst === 'Outro' ? manualInst : inst,
      limit: parseFloat(limit) || 0,
      additionalLimit: parseFloat(addon) || 0,
      dueDate: parseInt(day),
      color: color
    });
    setShowAdd(false);
    setLimit('');
    setAddon('');
    setManualInst('');
    setDay('10');
  };

  return (
    <div className="space-y-6 pb-32 lg:pb-24">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black text-dark italic">Meus Cartões</h2>
          <p className="text-secondary font-bold text-[8px] lg:text-[10px] uppercase tracking-[0.2em] mt-1">
            Cadastre e gerencie suas ferramentas de crédito.
          </p>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-surface p-6 lg:p-10 rounded-[2.5rem] shadow-2xl border border-border max-w-2xl w-full mx-auto relative">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                <Plus size={18} />
              </div>
              <h3 className="text-xl font-bold uppercase tracking-tighter text-dark">Novo Cartão</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:gap-6">
              <div className="col-span-2 lg:col-span-1">
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">BANCO</label>
                <select 
                  value={inst}
                  onChange={e => setInst(e.target.value)}
                  className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold outline-none text-sm text-dark"
                >
                  {INSTITUTIONS.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>

              {inst === 'Outro' && (
                <div className="col-span-2 lg:col-span-1">
                  <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">NOME DO BANCO</label>
                  <input 
                    value={manualInst}
                    onChange={e => setManualInst(e.target.value)}
                    placeholder="Nome do Banco"
                    className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold outline-none text-sm text-dark"
                  />
                </div>
              )}

              <div className="col-span-2 lg:col-span-1">
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">LIMITE TOTAL</label>
                <input 
                  type="number"
                  value={limit}
                  onChange={e => setLimit(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold outline-none text-sm text-dark"
                />
              </div>
              <div className="col-span-2 lg:col-span-1">
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">VENCIMENTO (DIA)</label>
                <input 
                  type="number"
                  value={day}
                  onChange={e => setDay(e.target.value)}
                  className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold outline-none text-sm text-dark"
                />
              </div>
              <div className="col-span-2 lg:col-span-1">
                <label className="text-[10px] font-bold text-secondary uppercase tracking-widest">COR DO CARD</label>
                <select 
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  className="w-full bg-background border-none p-4 rounded-xl mt-1 font-bold outline-none text-sm text-dark"
                >
                  {COLORS.map(c => <option key={c.hex} value={c.hex}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="mt-8 p-4 lg:p-6 border-2 border-dashed border-primary/20 rounded-3xl flex items-center gap-4">
               <div className="w-10 h-10 lg:w-12 lg:h-12 bg-surface border border-border rounded-xl shadow-sm flex items-center justify-center text-primary shrink-0">
                  <Plus size={20} />
               </div>
               <div className="flex-1 min-w-0">
                  <label className="text-[8px] lg:text-[9px] font-black text-primary uppercase tracking-[0.2em]">LIMITE ADICIONAL PIX/BOLETO</label>
                  <div className="flex items-center gap-1">
                    <span className="text-secondary font-bold text-xs shrink-0">R$</span>
                    <input 
                      type="number"
                      value={addon}
                      onChange={e => setAddon(e.target.value)}
                      className="bg-transparent border-none p-0 font-black text-primary focus:ring-0 w-full text-lg lg:text-2xl"
                      placeholder="0"
                    />
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-8">
              <button onClick={() => setShowAdd(false)} className="py-4 bg-background text-secondary rounded-2xl font-black text-xs uppercase hover:opacity-80 transition-colors">CANCELAR</button>
              <button onClick={handleSave} className="py-4 bg-[#0ea5e9] text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:opacity-90 transition-colors">SALVAR</button>
            </div>
            <button onClick={() => setShowAdd(false)} className="absolute top-6 right-6 text-secondary hover:text-danger transition-colors"><X size={24} /></button>
          </div>
        </div>
      )}

      {cards.length === 0 && !showAdd ? (
        <div className="flex flex-col items-center justify-center py-20 bg-surface rounded-[2.5rem] border-2 border-dashed border-border opacity-60">
          <CreditCard size={64} className="mb-4 text-secondary" />
          <h3 className="text-xl font-bold text-secondary">Nenhum cartão cadastrado</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map(card => {
            const textColorClass = getContrastClass(card.color);
            const isDark = textColorClass === 'text-white';
            
            return (
              <div 
                key={card.id} 
                style={{ backgroundColor: card.color }}
                className={`p-8 rounded-[2rem] ${textColorClass} shadow-xl relative overflow-hidden group`}
              >
                <div className="relative z-10 flex flex-col h-full justify-between min-h-[160px]">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xl font-black italic">{card.name}</h4>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteCard(card.id); }}
                      className={`w-10 h-10 ${isDark ? 'bg-white/10 hover:bg-white/30' : 'bg-black/10 hover:bg-black/30'} rounded-full flex items-center justify-center transition-colors`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="space-y-1">
                      <p className={`text-[9px] font-bold ${isDark ? 'text-white/60' : 'text-black/60'} tracking-widest uppercase`}>Limite Principal</p>
                      <p className="text-xl font-black">R$ {(card.limit || 0).toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className={`text-[9px] font-bold ${isDark ? 'text-white/60' : 'text-black/60'} tracking-widest uppercase`}>Vencimento</p>
                      <p className="text-xl font-black italic">Dia {card.dueDay}</p>
                    </div>
                  </div>
                  <div className={`mt-4 pt-4 border-t ${isDark ? 'border-white/10' : 'border-black/10'} flex justify-between items-center`}>
                    <div>
                      <p className={`text-[8px] font-bold ${isDark ? 'text-white/50' : 'text-black/50'} tracking-widest uppercase`}>Limite Adicional</p>
                      <p className="text-sm font-black">R$ {(card.additionalLimit || 0).toLocaleString('pt-BR')}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-[8px] font-bold ${isDark ? 'text-white/50' : 'text-black/50'} tracking-widest uppercase`}>Total</p>
                      <p className="text-lg font-black">R$ {((card.limit || 0) + (card.additionalLimit || 0)).toLocaleString('pt-BR')}</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <CreditCard size={120} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button onClick={() => setShowAdd(true)} className="fixed bottom-8 right-8 z-30 bg-[#0ea5e9] text-white p-5 rounded-full font-black flex items-center gap-2 shadow-2xl hover:scale-110 active:scale-95 transition-all">
        <Plus size={24} />
        <span className="hidden lg:inline text-sm pr-2 uppercase tracking-widest">NOVO CARTÃO</span>
      </button>

      <div className="bg-primary/10 p-6 rounded-3xl flex gap-4 items-center text-primary border border-primary/20">
        <Info size={20} className="shrink-0" />
        <p className="text-[10px] lg:text-xs leading-relaxed font-medium">O Limite Adicional é somado automaticamente ao limite principal do cartão para controle preciso do seu poder de compra.</p>
      </div>
    </div>
  );
};

export default CardsView;