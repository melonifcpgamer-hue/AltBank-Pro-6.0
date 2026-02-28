import React, { useState, useEffect } from 'react';
import { AppState, TransactionType, PaymentMethod } from '../types';
import { DollarSign, ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const SummaryCard = ({ title, value, icon: Icon, color, subValue }: any) => (
  <div className="bg-surface p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 mt-1">
          R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </h3>
      </div>
      <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
        <Icon className={color.replace('bg-', 'text-')} size={24} />
      </div>
    </div>
    {subValue && <p className="text-xs text-slate-400 font-medium">{subValue}</p>}
  </div>
);

export default function DashboardView({ state }: { state: AppState }) {
  const { transactions, bills, loans, piggyBank, user } = state;
  const [isMounted, setIsMounted] = useState(false);

  // Fix for Recharts "width -1" error: wait for component to mount/calculate layout
  useEffect(() => {
    // Small timeout to ensure layout is ready
    const timer = setTimeout(() => {
        setIsMounted(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // FILTER: Exclude Credit Card purchases from cash flow calculations
  // Real cash flow only happens when the invoice is paid (which is a DEBIT transaction)
  const cashTransactions = transactions.filter(t => t.paymentMethod !== PaymentMethod.CREDIT);

  const monthlyTrans = cashTransactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const income = monthlyTrans
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((acc, t) => acc + t.amount, 0);

  const expenses = monthlyTrans
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = cashTransactions.reduce((acc, t) => 
    t.type === TransactionType.INCOME ? acc + t.amount : acc - t.amount, 0);

  const pendingBills = bills.filter(b => !b.isPaid).reduce((acc, b) => acc + b.amount, 0);
  
  // Chart Data
  const categories = monthlyTrans
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc: any, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
  
  const chartData = Object.keys(categories).map(key => ({
    name: key,
    value: categories[key]
  }));

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Olá, {user?.name} 👋</h2>
          <p className="text-slate-500">Aqui está o resumo financeiro deste mês.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Saldo Atual" 
          value={balance} 
          icon={DollarSign} 
          color="bg-primary"
          subValue="Considerando todas as contas"
        />
        <SummaryCard 
          title="Entradas (Mês)" 
          value={income} 
          icon={ArrowUpCircle} 
          color="bg-success"
          subValue={`${monthlyTrans.filter(t => t.type === 'INCOME').length} transações`}
        />
        <SummaryCard 
          title="Saídas (Mês)" 
          value={expenses} 
          icon={ArrowDownCircle} 
          color="bg-danger"
          subValue={`+ R$ ${pendingBills} em contas pendentes`}
        />
        <SummaryCard 
          title="Meu Cofrinho" 
          value={piggyBank.balance} 
          icon={Wallet} 
          color="bg-blue-500"
          subValue="Reserva acumulada"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-surface p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Despesas por Categoria</h3>
          {/* Explicitly set dimensions to prevent Recharts width(-1) error */}
          <div className="w-full h-[300px]" style={{ width: '100%', height: 300, minHeight: 300 }}>
            {isMounted && chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                    >
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Pie>
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#1e293b', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: '#1e293b' }}
                    />
                    <Legend verticalAlign="bottom" height={36} formatter={(value) => <span className="text-slate-600">{value}</span>}/>
                </PieChart>
                </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    {isMounted ? 'Nenhuma despesa registrada este mês.' : 'Carregando gráfico...'}
                </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-surface p-6 rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Últimas Transações</h3>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
            {cashTransactions.slice(0, 5).map(t => (
              <div key={t.id} className="flex justify-between items-center border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-10 rounded-full ${t.type === 'INCOME' ? 'bg-success' : 'bg-danger'}`}></div>
                  <div>
                    <p className="font-medium text-slate-800">{t.description}</p>
                    <p className="text-xs text-slate-500">{new Date(t.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`font-bold ${t.type === 'INCOME' ? 'text-success' : 'text-danger'}`}>
                  {t.type === 'INCOME' ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR')}
                </span>
              </div>
            ))}
             {cashTransactions.length === 0 && (
                <p className="text-center text-slate-400 text-sm py-4">Nenhuma movimentação recente.</p>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}