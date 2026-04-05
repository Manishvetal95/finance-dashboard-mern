import { useState, useEffect } from 'react';
import api from '../services/api';
import { TrendingUp, TrendingDown, Wallet, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

// Custom colors for Donut Chart Categories
const COLORS = ['#6366f1', '#10b981', '#f43f5e', '#f59e0b', '#3b82f6', '#8b5cf6'];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/analytics/dashboard');
        setData(res.data.data);
      } catch (error) {
        console.error('Failed to load dashboard', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] gap-4">
        <Activity className="w-10 h-10 text-indigo-600 animate-spin" />
        <h2 className="text-xl font-bold text-slate-700 animate-pulse">Calculating Analytics...</h2>
      </div>
    );
  }

  if (!data) return <div className="text-center py-20 text-red-500 font-bold">Failed to load data.</div>;

  const { totalIncome, totalExpense, netBalance } = data.summary;

  // Flatten logic for the Recharts AreaChart (Combining income and expense to a single Month string)
  const formatTrendsForChart = () => {
    const map = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    data.monthlyTrends.forEach(item => {
      const monthName = monthNames[item.month - 1];
      const key = `${monthName} ${item.year}`;
      if (!map[key]) map[key] = { name: key, income: 0, expense: 0 };
      if (item.type === 'income') map[key].income += item.amount;
      if (item.type === 'expense') map[key].expense += item.amount;
    });
    return Object.values(map);
  };
  const structuredTrends = formatTrendsForChart();

  // Combine Income/Expense specific categories if needed. We'll plot Expenses in PieChart.
  const expenseCategories = data.categoryBreakdown
    .filter(c => c.type === 'expense')
    .slice(0, 6) // Top 6 for cleaner pie chart
    .map(c => ({ name: c.category, value: c.amount }));

  const StatCard = ({ title, amount, icon: Icon, colorClass, gradientClass, subtext }) => (
    <div className={`relative overflow-hidden rounded-2xl shadow-xl p-6 ${gradientClass} transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl border border-white/20`}>
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
      <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
      
      <div className="relative z-10 flex justify-between items-start">
        <div className={`p-4 rounded-xl backdrop-blur-md bg-white/20 shadow-inner`}>
          <Icon className={`w-8 h-8 text-white drop-shadow-md`} />
        </div>
      </div>
      <div className="relative z-10 mt-6 md:mt-8">
        <p className="text-sm font-medium text-white/80 uppercase tracking-wider">{title}</p>
        <div className="flex items-end gap-3 mt-1">
          <p className="text-4xl font-extrabold text-white drop-shadow-sm tracking-tight">
            ${amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">FinDashboard <span className="text-indigo-600">Analytics</span></h1>
      </div>

      {/* Top Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Income" 
          amount={totalIncome} 
          icon={TrendingUp} 
          gradientClass="bg-gradient-to-br from-emerald-400 to-emerald-600"
        />
        <StatCard 
          title="Total Expense" 
          amount={totalExpense} 
          icon={TrendingDown} 
          gradientClass="bg-gradient-to-br from-rose-400 to-rose-600"
        />
        <StatCard 
          title="Net Balance" 
          amount={netBalance} 
          icon={Wallet} 
          gradientClass={netBalance >= 0 ? "bg-gradient-to-br from-indigo-500 to-purple-600" : "bg-gradient-to-br from-orange-400 to-red-500"}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Area Chart: Income vs Expense Over Time */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800">Cashflow Timeline</h3>
            <p className="text-sm text-slate-500">Compare your income against your expenses visually.</p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={structuredTrends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} tickFormatter={(value) => `$${value}`} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`$${value.toLocaleString()}`, <span>{value}</span>]}
                />
                <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expense" name="Expense" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Top Expenses */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 flex flex-col items-center">
           <div className="mb-2 w-full text-left">
            <h3 className="text-lg font-bold text-slate-800">Top Expenses</h3>
            <p className="text-sm text-slate-500">Category breakdown</p>
          </div>
          <div className="flex-1 w-full flex items-center justify-center">
            {expenseCategories.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expenseCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {expenseCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                     formatter={(value) => `$${value.toLocaleString()}`}
                     contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '14px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 italic">No significant expenses mapped yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="mt-8 bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
           <h3 className="text-xl font-bold text-slate-800">Recent Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-white border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Amount</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-50">
              {data.recentTransactions.map((tx) => (
                <tr key={tx._id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 font-medium">
                    {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">
                    {tx.category}
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full border ${
                      tx.type === 'income' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'
                    }`}>
                      {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm text-right font-extrabold flex items-center justify-end gap-1">
                    {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4 text-emerald-500" /> : <ArrowDownRight className="w-4 h-4 text-rose-500" />}
                    <span className={tx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'}>
                       ${Math.abs(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                </tr>
              ))}
              {data.recentTransactions.length === 0 && (
                <tr>
                   <td colSpan="4" className="px-6 py-12 text-center text-slate-400 font-medium">No recent transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
