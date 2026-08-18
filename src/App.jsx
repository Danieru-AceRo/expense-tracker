import React, { useState, useEffect } from 'react';
import { PlusCircle, Wallet, Calendar, PieChart, Trash2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function App() {
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [view, setView] = useState('daily'); // 'daily', 'weekly', 'monthly'
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Comida');

  const categories = ['Comida', 'Transporte', 'Servicios', 'Ocio', 'Salud', 'Otros'];

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (e) => {
    e.preventDefault();
    if (!amount || !description) return;

    const newExpense = {
      id: Date.now(),
      amount: parseFloat(amount),
      description,
      category,
      date: new Date().toISOString(),
    };

    setExpenses([newExpense, ...expenses]);
    setAmount('');
    setDescription('');
  };

  const deleteExpense = (id) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  // Helper functions for dates
  const isToday = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const isThisWeek = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    return date >= firstDayOfWeek;
  };

  const isThisMonth = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    return date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const getFilteredExpenses = () => {
    if (view === 'daily') return expenses.filter(exp => isToday(exp.date));
    if (view === 'weekly') return expenses.filter(exp => isThisWeek(exp.date));
    if (view === 'monthly') return expenses.filter(exp => isThisMonth(exp.date));
    return expenses;
  };

  const filteredExpenses = getFilteredExpenses();
  const totalAmount = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  // Data for chart
  const getChartData = () => {
    const data = {};
    filteredExpenses.forEach(exp => {
      if (!data[exp.category]) data[exp.category] = 0;
      data[exp.category] += exp.amount;
    });
    return Object.keys(data).map(key => ({ name: key, total: data[key] }));
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <Wallet className="w-6 h-6 text-blue-600" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">Mis Gastos</h1>
          </div>
        </header>

        {/* View Toggles */}
        <div className="flex bg-white rounded-lg shadow-sm p-1 border border-gray-100">
          {['daily', 'weekly', 'monthly'].map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                view === v ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {v === 'daily' && 'Hoy'}
              {v === 'weekly' && 'Esta Semana'}
              {v === 'monthly' && 'Este Mes'}
            </button>
          ))}
        </div>

        {/* Summary Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold mb-1">
            Total {view === 'daily' ? 'Hoy' : view === 'weekly' ? 'Semanal' : 'Mensual'}
          </p>
          <p className="text-5xl font-bold text-gray-900">${totalAmount.toFixed(2)}</p>
        </div>

        {/* Chart (Show on weekly/monthly) */}
        {view !== 'daily' && filteredExpenses.length > 0 && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700 mb-6 flex items-center gap-2">
              <PieChart className="w-4 h-4" /> Distribución
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getChartData()} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#6b7280'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#6b7280'}} />
                  <Tooltip 
                    cursor={{fill: '#f3f4f6'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Add Expense Form */}
        <form onSubmit={addExpense} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <PlusCircle className="w-4 h-4" /> Nuevo Gasto
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3">
              <input
                type="number"
                placeholder="Monto ($)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white transition-colors"
                required
                min="0.01"
                step="0.01"
              />
            </div>
            <div className="md:col-span-5">
              <input
                type="text"
                placeholder="¿En qué gastaste?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white transition-colors"
                required
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white transition-colors"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="w-full bg-gray-900 text-white font-medium py-2.5 rounded-lg hover:bg-gray-800 transition-colors shadow-sm">
            Añadir Gasto
          </button>
        </form>

        {/* Expenses List */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 ml-1">
            <Calendar className="w-4 h-4" /> Movimientos
          </h3>
          {filteredExpenses.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
              <p className="text-gray-500 text-sm">No hay gastos registrados para este periodo.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {filteredExpenses.map((exp, i) => (
                <div key={exp.id} className={`flex items-center justify-between p-4 hover:bg-gray-50 transition-colors ${i !== filteredExpenses.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div>
                    <p className="font-medium text-gray-900">{exp.description}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{exp.category} • {new Date(exp.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-semibold text-gray-900">${exp.amount.toFixed(2)}</p>
                    <button onClick={() => deleteExpense(exp.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1" title="Eliminar gasto">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
