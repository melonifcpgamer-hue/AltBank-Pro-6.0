import React, { useState } from 'react';
import { AppState, TransactionType, PaymentMethod } from '../types';
import { PiggyBank, ArrowDown, ArrowUp, History, Wallet } from 'lucide-react';

interface PiggyBankProps {
    state: AppState;
    onUpdate: (amount: number, type: 'DEPOSIT' | 'WITHDRAW') => void;
}

export default function PiggyBankView({ state, onUpdate }: PiggyBankProps) {
    const [amount, setAmount] = useState('');
    const [mode, setMode] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');

    // Calculate current available balance from transactions (same logic as dashboard)
    // IGNORE Credit Card transactions as they haven't been paid yet.
    const availableBalance = state.transactions.reduce((acc, t) => {
        if (t.paymentMethod === PaymentMethod.CREDIT) return acc;
        return t.type === TransactionType.INCOME ? acc + t.amount : acc - t.amount;
    }, 0);

    const handleTransaction = (e: React.FormEvent) => {
        e.preventDefault();
        const val = parseFloat(amount);
        if (val > 0) {
            onUpdate(val, mode);
            setAmount('');
        }
    };

    const isDeposit = mode === 'DEPOSIT';
    // Validate if user has enough money to deposit
    const canDeposit = isDeposit ? (parseFloat(amount || '0') <= availableBalance) : true;
    // Validate if user has enough money to withdraw from piggy bank
    const canWithdraw = !isDeposit ? (parseFloat(amount || '0') <= state.piggyBank.balance) : true;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Meu Cofrinho</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Card */}
                <div className="md:col-span-2 space-y-6">
                    {/* Free Balance Display */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                                <Wallet size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 font-bold uppercase">Saldo Livre em Conta</p>
                                <p className="text-xl font-black text-slate-800">R$ {availableBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                            </div>
                        </div>
                        <div className="text-xs text-slate-400 max-w-[150px] text-right hidden sm:block">
                            Disponível para guardar no cofrinho.
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-blue-500 to-cyan-400 p-8 rounded-2xl shadow-lg text-white flex justify-between items-center">
                        <div>
                            <p className="text-blue-50 font-medium mb-1">Total Guardado</p>
                            <h1 className="text-5xl font-bold">R$ {state.piggyBank.balance.toLocaleString('pt-BR')}</h1>
                        </div>
                        <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm">
                            <PiggyBank size={48} />
                        </div>
                    </div>

                    <div className="bg-surface p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold mb-6 flex items-center gap-2 text-slate-800">
                            {mode === 'DEPOSIT' ? <ArrowDown className="text-success" /> : <ArrowUp className="text-danger" />}
                            {mode === 'DEPOSIT' ? 'Guardar Dinheiro' : 'Resgatar Dinheiro'}
                        </h3>
                        
                        <div className="flex gap-2 mb-6">
                            <button 
                                onClick={() => setMode('DEPOSIT')}
                                className={`flex-1 py-3 rounded-lg font-bold transition-all ${mode === 'DEPOSIT' ? 'bg-success text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                            >
                                Guardar
                            </button>
                            <button 
                                onClick={() => setMode('WITHDRAW')}
                                className={`flex-1 py-3 rounded-lg font-bold transition-all ${mode === 'WITHDRAW' ? 'bg-danger text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                            >
                                Resgatar
                            </button>
                        </div>

                        <form onSubmit={handleTransaction} className="flex gap-4">
                            <div className="flex-1 relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">R$</span>
                                <input 
                                    type="number" step="0.01" required
                                    value={amount}
                                    onChange={e => setAmount(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-3 pl-10 pr-4 text-slate-800 focus:ring-2 focus:ring-primary focus:outline-none focus:bg-white transition-colors font-bold text-lg"
                                    placeholder="0.00"
                                />
                            </div>
                            <button 
                                type="submit"
                                disabled={!canDeposit || !canWithdraw || !amount}
                                className={`px-8 font-bold rounded-lg text-white transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
                                    mode === 'DEPOSIT' ? 'bg-success hover:bg-emerald-600' : 'bg-danger hover:bg-red-600'
                                }`}
                            >
                                Confirmar
                            </button>
                        </form>
                        
                        {/* Error Messages */}
                        {mode === 'WITHDRAW' && !canWithdraw && (
                            <p className="text-red-500 text-sm mt-2 font-medium">Saldo insuficiente no cofrinho para este resgate.</p>
                        )}
                        {mode === 'DEPOSIT' && !canDeposit && (
                            <p className="text-red-500 text-sm mt-2 font-medium">Saldo livre insuficiente para guardar este valor.</p>
                        )}
                        {mode === 'DEPOSIT' && canDeposit && amount && (
                             <p className="text-emerald-600 text-sm mt-2 font-medium">
                                Será debitado do seu saldo livre.
                             </p>
                        )}
                    </div>
                </div>

                {/* History */}
                <div className="bg-surface p-6 rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
                    <h3 className="font-bold mb-4 flex items-center gap-2 text-slate-800">
                        <History size={18} className="text-slate-400" />
                        Histórico
                    </h3>
                    <div className="space-y-4 overflow-y-auto flex-1 max-h-[400px]">
                        {state.piggyBank.history.map(h => (
                            <div key={h.id} className="flex justify-between items-center p-3 bg-slate-50 border border-slate-100 rounded-lg">
                                <div>
                                    <p className={`font-bold text-sm ${h.type === 'DEPOSIT' ? 'text-success' : 'text-danger'}`}>
                                        {h.type === 'DEPOSIT' ? 'Guardou' : 'Resgatou'}
                                    </p>
                                    <p className="text-xs text-slate-500">{new Date(h.date).toLocaleDateString()}</p>
                                </div>
                                <span className="font-mono font-medium text-slate-700">R$ {h.amount.toLocaleString('pt-BR')}</span>
                            </div>
                        ))}
                        {state.piggyBank.history.length === 0 && (
                            <p className="text-center text-slate-400 text-sm mt-10">Nenhum histórico ainda.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}