import React, { useState } from 'react';
import { UserProfile, AppState } from '../types';
import { Settings as SettingsIcon, Palette, Folder, Info, Check, Download, Upload, FileJson, Copy, Share2 } from 'lucide-react';

interface Props {
  user: UserProfile;
  state: AppState;
  onUpdate: (user: UserProfile) => void;
  onImport: (data: any) => void;
}

const SettingsView: React.FC<Props> = ({ user, state, onUpdate, onImport }) => {
  const themes = [
    { id: 'default', name: 'Claro (Branco e Azul)', color: 'bg-[#0ea5e9]' },
    { id: 'dark', name: 'Escuro (Preto e Branco)', color: 'bg-[#000000]' },
  ];

  const handleThemeChange = (themeId: any) => {
    onUpdate({ ...user, theme: themeId });
  };

  const handleExport = () => {
    const exportData = {
      user: user,
      state: state,
      version: '6.0',
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `altbank_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: any) => {
          try {
            const data = JSON.parse(event.target.result);
            if (data.user && data.state) {
              if (confirm('Isso irá substituir todos os dados atuais. Deseja continuar?')) {
                onImport(data);
              }
            } else {
              alert('Arquivo de backup inválido.');
            }
          } catch (err) {
            alert('Erro ao ler o arquivo de backup.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleCopyCode = () => {
    const exportData = {
      user: user,
      state: state,
      version: '6.0'
    };
    const code = btoa(JSON.stringify(exportData));
    navigator.clipboard.writeText(code).then(() => {
      alert('Código de transferência copiado para a área de transferência!');
    });
  };

  const handleImportCode = () => {
    const code = prompt('Cole o código de transferência aqui:');
    if (code) {
      try {
        const data = JSON.parse(atob(code));
        if (data.user && data.state) {
          if (confirm('Isso irá substituir todos os dados atuais. Deseja continuar?')) {
            onImport(data);
          }
        } else {
          alert('Código de transferência inválido.');
        }
      } catch (err) {
        alert('Erro ao processar o código de transferência.');
      }
    }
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

      {/* Backup Section */}
      <div className="bg-surface p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Share2 size={18} />
          </div>
          <h3 className="font-bold text-dark uppercase tracking-wider text-sm">Backup e Transferência</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 bg-background rounded-2xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Download size={20} />
              </div>
              <div>
                <h4 className="font-bold text-dark text-sm">Exportar Dados</h4>
                <p className="text-[10px] text-secondary">Baixe um arquivo com todas as suas informações</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleExport}
                className="flex-1 bg-primary text-white text-xs font-bold py-3 rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <FileJson size={14} />
                Baixar JSON
              </button>
              <button 
                onClick={handleCopyCode}
                className="flex-1 bg-surface border border-slate-200 text-dark text-xs font-bold py-3 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <Copy size={14} />
                Copiar Código
              </button>
            </div>
          </div>

          <div className="p-5 bg-background rounded-2xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-600">
                <Upload size={20} />
              </div>
              <div>
                <h4 className="font-bold text-dark text-sm">Importar Dados</h4>
                <p className="text-[10px] text-secondary">Restaure seus dados de outro dispositivo</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleImportClick}
                className="flex-1 bg-emerald-500 text-white text-xs font-bold py-3 rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <FileJson size={14} />
                Carregar JSON
              </button>
              <button 
                onClick={handleImportCode}
                className="flex-1 bg-surface border border-slate-200 text-dark text-xs font-bold py-3 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <Copy size={14} />
                Colar Código
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
          <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[10px] text-amber-800 leading-relaxed">
            <strong>Atenção:</strong> Ao importar dados, todas as informações atuais deste dispositivo serão substituídas. Recomendamos baixar um backup antes de realizar esta operação.
          </p>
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
