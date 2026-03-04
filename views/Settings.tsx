import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Settings as SettingsIcon, Palette, Folder, Info, Check } from 'lucide-react';

interface Props {
  user: UserProfile;
  onUpdate: (user: UserProfile) => void;
}

const SettingsView: React.FC<Props> = ({ user, onUpdate }) => {
  const themes = [
    { id: 'default', name: 'Claro (Branco e Azul)', color: 'bg-[#0ea5e9]' },
    { id: 'dark', name: 'Escuro (Preto e Branco)', color: 'bg-[#000000]' },
  ];

  const handleThemeChange = (themeId: any) => {
    onUpdate({ ...user, theme: themeId });
  };

  // Mock directory info for mobile/PWA context
  const getAppDirectory = () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    
    if (isIOS) return '/var/mobile/Containers/Data/Application/AltBankPro/Documents';
    if (isAndroid) return '/data/user/0/com.altbank.pro/files';
    return 'Navegador (LocalStorage / IndexedDB)';
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-dark tracking-tight">Configurações</h2>
          <p className="text-secondary">Personalize sua experiência e veja detalhes técnicos</p>
        </div>
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
          <SettingsIcon size={24} />
        </div>
      </div>

      {/* Theme Section */}
      <div className="bg-surface p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Palette size={18} />
          </div>
          <h3 className="font-bold text-dark uppercase tracking-wider text-sm">Temas e Cores</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => handleThemeChange(theme.id)}
              className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                (user.theme || 'default') === theme.id
                  ? 'border-primary bg-primary/5'
                  : 'border-slate-100 hover:border-slate-200 bg-background/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full ${theme.color} shadow-sm border border-white/20`}></div>
                <span className={`font-bold text-sm ${ (user.theme || 'default') === theme.id ? 'text-primary' : 'text-secondary'}`}>
                  {theme.name}
                </span>
              </div>
              {(user.theme || 'default') === theme.id && (
                <Check size={16} className="text-primary" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Section */}
      <div className="bg-surface p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Folder size={18} />
          </div>
          <h3 className="font-bold text-dark uppercase tracking-wider text-sm">Localização dos Arquivos</h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-background rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black text-secondary opacity-60 uppercase tracking-widest mb-1">Diretório de Instalação</p>
            <code className="text-xs font-mono text-primary break-all">
              {getAppDirectory()}
            </code>
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-2xl border border-primary/10">
            <Info size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-primary uppercase tracking-tight">Nota Técnica</p>
              <p className="text-xs text-secondary opacity-80 leading-relaxed">
                Este aplicativo utiliza tecnologias de PWA (Progressive Web App) e Capacitor para armazenamento local. 
                Seus dados são salvos de forma criptografada no banco de dados interno do dispositivo, garantindo privacidade e acesso offline.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* App Info */}
      <div className="flex flex-col items-center justify-center py-8 opacity-40">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary">AltBank Pro v5.0.2</p>
        <p className="text-[9px] font-bold text-secondary opacity-80 mt-1">Desenvolvido com ❤️ para sua liberdade financeira</p>
      </div>
    </div>
  );
};

export default SettingsView;
