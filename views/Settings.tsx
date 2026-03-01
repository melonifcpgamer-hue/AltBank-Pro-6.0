import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Settings as SettingsIcon, Palette, Folder, Info, Check, Eye } from 'lucide-react';
import { getContrastClass } from '../colorUtils';

interface Props {
  user: UserProfile;
  onUpdate: (user: UserProfile) => void;
}

const SettingsView: React.FC<Props> = ({ user, onUpdate }) => {
  const [testColor, setTestColor] = useState('#2563eb');
  const themes = [
    { id: 'default', name: 'Padrão (Azul)', color: 'bg-[#0ea5e9]' },
    { id: 'dark', name: 'Modo Escuro', color: 'bg-[#1e293b]' },
    { id: 'midnight', name: 'Meia-noite', color: 'bg-[#020617]' },
    { id: 'emerald', name: 'Esmeralda', color: 'bg-[#10b981]' },
    { id: 'rose', name: 'Rosa', color: 'bg-[#f43f5e]' },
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
                  : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full ${theme.color} shadow-sm border border-white/20`}></div>
                <span className={`font-bold text-sm ${ (user.theme || 'default') === theme.id ? 'text-primary' : 'text-slate-600'}`}>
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

      {/* Contrast Checker Section */}
      <div className="bg-surface p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Eye size={18} />
          </div>
          <h3 className="font-bold text-dark uppercase tracking-wider text-sm">Acessibilidade: Contraste Inteligente</h3>
        </div>

        <div className="space-y-6">
          <p className="text-xs text-slate-500 leading-relaxed">
            O AltBank Pro ajusta automaticamente a cor do texto com base na cor de fundo para garantir a melhor legibilidade possível. Teste abaixo:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Escolha uma cor de fundo</label>
              <input 
                type="color" 
                value={testColor}
                onChange={(e) => setTestColor(e.target.value)}
                className="w-full h-12 rounded-xl cursor-pointer border-none p-0 overflow-hidden"
              />
            </div>

            <div 
              className={`p-8 rounded-3xl transition-all duration-500 shadow-lg flex flex-col items-center justify-center text-center ${getContrastClass(testColor)}`}
              style={{ backgroundColor: testColor }}
            >
              <p className="text-lg font-black italic mb-1">Texto de Exemplo</p>
              <p className="text-xs font-bold opacity-70">A cor deste texto mudará automaticamente para {getContrastClass(testColor) === 'text-white' ? 'BRANCO' : 'ESCURO'} para manter o contraste.</p>
            </div>
          </div>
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
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Diretório de Instalação</p>
            <code className="text-xs font-mono text-primary break-all">
              {getAppDirectory()}
            </code>
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
            <Info size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-primary uppercase tracking-tight">Nota Técnica</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Este aplicativo utiliza tecnologias de PWA (Progressive Web App) e Capacitor para armazenamento local. 
                Seus dados são salvos de forma criptografada no banco de dados interno do dispositivo, garantindo privacidade e acesso offline.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* App Info */}
      <div className="flex flex-col items-center justify-center py-8 opacity-40">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">AltBank Pro v5.0.2</p>
        <p className="text-[9px] font-bold text-slate-400 mt-1">Desenvolvido com ❤️ para sua liberdade financeira</p>
      </div>
    </div>
  );
};

export default SettingsView;
