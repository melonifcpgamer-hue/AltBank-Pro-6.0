import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { User, DollarSign, Save, CheckCircle, Trash2, AlertTriangle } from 'lucide-react';

interface Props {
  user: UserProfile;
  onUpdate: (data: Partial<UserProfile>) => void;
  onReset: () => void;
}

const ProfileView: React.FC<Props> = ({ user, onUpdate, onReset }) => {
  const [name, setName] = useState(user.name);
  const [income, setIncome] = useState(user.estimatedIncome.toString());
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    setName(user.name);
    setIncome(user.estimatedIncome.toString());
  }, [user]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      name,
      estimatedIncome: parseFloat(income) || 0
    });
    
    // Show feedback
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Meu Perfil</h2>
        <p className="text-slate-500 mt-2">Atualize suas informações pessoais e metas financeiras.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-primary/10 p-8 flex flex-col items-center justify-center border-b border-slate-200">
           <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-md mb-4 text-primary">
              <User size={48} />
           </div>
           <h3 className="text-xl font-bold text-slate-800">{user.name}</h3>
           <p className="text-slate-500">{user.email}</p>
        </div>

        <form onSubmit={handleSave} className="p-8 space-y-6">
          
          {/* Section: Personal Info */}
          <div className="space-y-4">
             <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Dados Pessoais</h4>
             
             <div className="space-y-6">
                <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">Nome Completo</label>
                   <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none focus:bg-white transition-colors text-slate-800 font-medium"
                      />
                   </div>
                </div>
             </div>
          </div>

          {/* Section: Financial Info */}
          <div className="space-y-4 pt-4">
             <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Configuração Financeira</h4>
             
             <div>
               <label className="block text-sm font-bold text-slate-700 mb-2">Renda Mensal (Salário)</label>
               <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-lg">R$</span>
                  <input 
                    type="number"
                    value={income}
                    onChange={e => setIncome(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-emerald-50 border border-emerald-100 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-none transition-colors text-slate-800 font-black text-2xl"
                  />
               </div>
               <p className="text-xs text-slate-500 mt-2 ml-1">
                 Este valor é usado para calcular suas metas de economia e barra de progresso no Dashboard.
               </p>
             </div>
          </div>

          <div className="pt-6">
             <button 
               type="submit"
               className="w-full bg-primary hover:bg-sky-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2"
             >
               {showSuccess ? <CheckCircle size={20} /> : <Save size={20} />}
               {showSuccess ? 'Dados Atualizados!' : 'Salvar Alterações'}
             </button>
          </div>

        </form>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 rounded-2xl border border-red-100 p-6">
        <div className="flex items-start gap-4">
            <div className="bg-red-100 p-3 rounded-full text-red-500 shrink-0">
                <AlertTriangle size={24} />
            </div>
            <div className="flex-1">
                <h4 className="text-lg font-bold text-red-800 mb-1">Zona de Perigo</h4>
                <p className="text-sm text-red-600 mb-4">
                    Esta ação apagará todos os seus dados, transações e configurações deste dispositivo. Esta ação é irreversível.
                </p>
                <button 
                    type="button"
                    onClick={onReset}
                    className="bg-white border border-red-200 text-red-600 hover:bg-red-600 hover:text-white font-bold py-3 px-6 rounded-xl transition-colors text-sm flex items-center gap-2 shadow-sm"
                >
                    <Trash2 size={16} />
                    Apagar Tudo e Reiniciar
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;