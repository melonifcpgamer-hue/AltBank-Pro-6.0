import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { User, DollarSign, Save, CheckCircle, Trash2, AlertTriangle, Camera } from 'lucide-react';

interface Props {
  user: UserProfile;
  onUpdate: (data: Partial<UserProfile>) => void;
  onReset: () => void;
}

const ProfileView: React.FC<Props> = ({ user, onUpdate, onReset }) => {
  const [name, setName] = useState(user.name);
  const [income, setIncome] = useState(user.estimatedIncome.toString());
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl || '');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    setName(user.name);
    setIncome(user.estimatedIncome.toString());
    setPhotoUrl(user.photoUrl || '');
  }, [user]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for safety in localStorage
        alert('A imagem é muito grande. Por favor, escolha uma imagem menor que 1MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPhotoUrl(base64String);
        // Auto-save photo immediately for better UX
        onUpdate({ photoUrl: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      name,
      estimatedIncome: parseFloat(income) || 0,
      photoUrl
    });
    
    // Show feedback
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-20">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-dark">Meu Perfil</h2>
        <p className="text-secondary mt-2">Atualize suas informações pessoais e metas financeiras.</p>
      </div>

      <div className="bg-surface rounded-2xl shadow-xl border border-border overflow-hidden">
        <div className="bg-primary/10 p-8 flex flex-col items-center justify-center border-b border-border">
            <div className="relative group">
               <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center shadow-md mb-4 text-primary overflow-hidden border-2 border-white">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User size={48} />
                  )}
               </div>
               <label className="absolute bottom-4 right-0 bg-primary text-white p-2 rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform border-2 border-white">
                  <Camera size={16} />
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handlePhotoChange}
                  />
               </label>
            </div>
            <h3 className="text-xl font-bold text-dark">{user.name}</h3>
        </div>

        <form onSubmit={handleSave} className="p-8 space-y-6">
          
          {/* Section: Personal Info */}
          <div className="space-y-4">
             <h4 className="text-sm font-bold text-secondary opacity-60 uppercase tracking-widest border-b border-border/50 pb-2">Dados Pessoais</h4>
             
             <div className="space-y-6">
                <div>
                   <label className="block text-sm font-bold text-dark mb-2">Nome Completo</label>
                   <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
                      <input 
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary focus:outline-none transition-colors text-dark font-medium"
                      />
                   </div>
                </div>
             </div>
          </div>

          {/* Section: Financial Info */}
          <div className="space-y-4 pt-4">
             <h4 className="text-sm font-bold text-secondary opacity-60 uppercase tracking-widest border-b border-border/50 pb-2">Configuração Financeira</h4>
             
             <div>
               <label className="block text-sm font-bold text-dark mb-2">Renda Mensal (Salário)</label>
               <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary font-bold text-lg">R$</span>
                  <input 
                    type="number"
                    value={income}
                    onChange={e => setIncome(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-success/10 border border-success/20 rounded-xl focus:ring-2 focus:ring-success/40 focus:outline-none transition-colors text-dark font-black text-2xl"
                  />
               </div>
               <p className="text-xs text-secondary mt-2 ml-1">
                 Este valor é usado para calcular suas metas de economia e barra de progresso no Dashboard.
               </p>
             </div>
          </div>

          <div className="pt-6">
             <button 
               type="submit"
               className="w-full bg-[#0ea5e9] hover:opacity-90 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
             >
               {showSuccess ? <CheckCircle size={20} /> : <Save size={20} />}
               {showSuccess ? 'Dados Atualizados!' : 'Salvar Alterações'}
             </button>
          </div>

        </form>
      </div>

      {/* Danger Zone */}
      <div className="bg-danger/5 rounded-2xl border border-danger/10 p-6">
        <div className="flex items-start gap-4">
            <div className="bg-danger/10 p-3 rounded-full text-danger shrink-0">
                <AlertTriangle size={24} />
            </div>
            <div className="flex-1">
                <h4 className="text-lg font-bold text-danger mb-1">Zona de Perigo</h4>
                <p className="text-sm text-danger opacity-80 mb-4">
                    Esta ação apagará todos os seus dados, transações e configurações deste dispositivo. Esta ação é irreversível.
                </p>
                <button 
                    type="button"
                    onClick={onReset}
                    className="bg-surface border border-danger/20 text-danger hover:bg-danger hover:text-white font-bold py-3 px-6 rounded-xl transition-colors text-sm flex items-center gap-2 shadow-sm"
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