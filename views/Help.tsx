import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  DollarSign, 
  CreditCard, 
  FileText, 
  ArrowRightLeft, 
  BookOpen, 
  TrendingUp, 
  PiggyBank, 
  UserCog,
  HelpCircle,
  ChevronRight,
  Plus
} from 'lucide-react';

const HelpView: React.FC = () => {
  const helpItems = [
    {
      id: 'dashboard',
      icon: LayoutDashboard,
      title: 'Visão Geral',
      description: 'O coração do seu app. Aqui você vê o saldo total, o resumo do mês, o progresso das suas contas e um gráfico rápido das suas finanças.',
      features: ['Saldo Consolidado', 'Resumo Mensal', 'Gráfico de Despesas', 'Atalhos Rápidos']
    },
    {
      id: 'daily',
      icon: Plus,
      title: 'Gasto do Dia a Dia',
      description: 'A aba mais rápida do app. Use para registrar seus gastos imediatos de forma simples e direta.',
      features: ['Lançamento Rápido', 'Foco em Despesas', 'Feedback Instantâneo']
    },
    {
      id: 'bills',
      icon: Receipt,
      title: 'Minhas Contas',
      description: 'Gerencie seus compromissos mensais. Separe entre contas fixas (que se repetem todo mês) e variáveis.',
      features: ['Contas Fixas/Recorrentes', 'Contas Únicas', 'Calendário Mensal', 'Gerenciamento de Modelos']
    },
    {
      id: 'salary',
      icon: DollarSign,
      title: 'Salário',
      description: 'Planeje como seu salário será distribuído. Defina porcentagens para gastos fixos, lazer e investimentos.',
      features: ['Divisão por Porcentagem', 'Cálculo Automático', 'Sugestões de Alocação']
    },
    {
      id: 'cards',
      icon: CreditCard,
      title: 'Cartões',
      description: 'Cadastre seus cartões de crédito para acompanhar limites e datas de vencimento de forma organizada.',
      features: ['Múltiplos Cartões', 'Controle de Limite', 'Personalização de Cores']
    },
    {
      id: 'invoices',
      icon: FileText,
      title: 'Faturas',
      description: 'Onde você lança as compras feitas no cartão. O sistema organiza por mês e mostra o quanto você já comprometeu do limite.',
      features: ['Lançamento de Compras', 'Parcelamento', 'Visão por Cartão', 'Fechamento de Fatura']
    },
    {
      id: 'transactions',
      icon: ArrowRightLeft,
      title: 'Extrato',
      description: 'O histórico completo de tudo o que entra e sai da sua conta. Agora você pode editar ou excluir qualquer lançamento diretamente aqui.',
      features: ['Histórico Detalhado', 'Filtros por Categoria', 'Edição e Exclusão de Itens']
    },
    {
      id: 'cashbook',
      icon: BookOpen,
      title: 'Livro Caixa',
      description: 'Ferramenta Fluxo Geral e todo dinheiro que entrou do seus mês. Lançamentos passados são todos os seus gastos que você teve no passado (Exemplo: Um gasto que você teve no ano passado e tiver valor que entrou ou saiu), ideal para quem precisa de um controle de fluxo de caixa mais direto.',
      features: ['Fluxo Geral Mensal', 'Lançamentos Passados', 'Controle Direto']
    },
    {
      id: 'loans',
      icon: TrendingUp,
      title: 'Empréstimos',
      description: 'Controle suas dívidas parceladas ou empréstimos feitos, acompanhando quantas parcelas faltam para quitar.',
      features: ['Controle de Parcelas', 'Saldo Devedor', 'Data de Vencimento']
    },
    {
      id: 'piggy',
      icon: PiggyBank,
      title: 'Meu Cofrinho',
      description: 'Sua reserva financeira. Guarde dinheiro para objetivos específicos e veja seu patrimônio crescer.',
      features: ['Depósitos e Resgates', 'Histórico de Economia', 'Saldo Acumulado']
    },
    {
      id: 'profile',
      icon: UserCog,
      title: 'Meu Perfil',
      description: 'Personalize sua experiência. Altere seu nome, sua renda base e escolha o tema que mais combina com você.',
      features: ['Edição de Nome', 'Renda Mensal', 'Temas (Dark, Emerald, etc)']
    },
    {
      id: 'settings',
      icon: UserCog,
      title: 'Configurações',
      description: 'Ajustes técnicos do aplicativo e opções de segurança para seus dados.',
      features: ['Backup Local', 'Reset de Dados', 'Versão do App']
    }
  ];

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-500">
      {/* Header */}
      <div className="bg-surface p-8 rounded-[2.5rem] shadow-sm border border-border relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10">
          <div className="bg-primary/10 text-primary p-4 rounded-2xl">
            <HelpCircle size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-black italic text-dark tracking-tight">Central de Ajuda</h2>
            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">
              Entenda como cada parte do AltBank Pro funciona
            </p>
          </div>
        </div>
      </div>

      {/* Grid de Itens */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {helpItems.map((item) => (
          <div key={item.id} className="bg-surface p-6 rounded-[2rem] border border-border hover:border-primary/30 transition-all group">
            <div className="flex items-start gap-4 mb-4">
              <div className="bg-background p-3 rounded-xl text-secondary group-hover:text-primary transition-colors">
                <item.icon size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-dark uppercase tracking-tighter">{item.title}</h3>
                <p className="text-sm text-secondary leading-relaxed mt-1">
                  {item.description}
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-[9px] font-black text-primary uppercase tracking-widest mb-2">Principais Funções:</p>
              <div className="flex flex-wrap gap-2">
                {item.features.map((feature, idx) => (
                  <span key={idx} className="bg-background px-3 py-1.5 rounded-lg text-[10px] font-bold text-secondary flex items-center gap-1.5">
                    <ChevronRight size={10} className="text-primary" />
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dica Extra */}
      <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 text-center">
        <p className="text-xs font-bold text-primary italic">
          "O AltBank Pro foi desenhado para ser simples e poderoso. Explore cada aba para dominar suas finanças!"
        </p>
      </div>
    </div>
  );
};

export default HelpView;
