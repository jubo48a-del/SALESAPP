
import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Wallet, 
  ClipboardCheck, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { db } from '../db';
import { Sale, ApplicationRecord, DueRecord } from '../types';

const StatCard = ({ label, value, icon: Icon, trend, trendValue, color }: any) => (
  <div className="glass-card p-6 rounded-3xl group transition-all duration-300 hover:bg-slate-800/80">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl bg-${color}-500/10 text-${color}-400 group-hover:scale-110 transition-transform`}>
        <Icon size={24} />
      </div>
      {trend && (
        <div className={`flex items-center space-x-1 text-xs font-medium ${trend === 'up' ? 'text-emerald-400' : 'text-rose-400'}`}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          <span>{trendValue}%</span>
        </div>
      )}
    </div>
    <div className="space-y-1">
      <p className="text-slate-400 text-sm font-medium">{label}</p>
      <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [apps, setApps] = useState<ApplicationRecord[]>([]);
  const [dues, setDues] = useState<DueRecord[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [allSales, allApps, allDues] = await Promise.all([
      db.getAll<Sale>('sales'),
      db.getAll<ApplicationRecord>('applications'),
      db.getAll<DueRecord>('dues')
    ]);
    setSales(allSales);
    setApps(allApps);
    setDues(allDues);
  };

  const todayStr = new Date().toDateString();
  const todaySales = sales.filter(s => new Date(s.date).toDateString() === todayStr);
  const todayProfit = todaySales.reduce((acc, curr) => acc + curr.profit, 0);
  const todayRevenue = todaySales.reduce((acc, curr) => acc + curr.amount, 0);
  const todaySaved = todaySales.reduce((acc, curr) => acc + curr.saved, 0);
  const pendingApps = apps.filter(a => a.status === 'Pending').length;
  const totalBaki = dues.reduce((acc, curr) => acc + (curr.totalDue - curr.paidAmount), 0);

  // Prepare chart data (last 7 days)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dStr = d.toDateString();
    const daySales = sales.filter(s => new Date(s.date).toDateString() === dStr);
    return {
      name: d.toLocaleDateString('en-US', { weekday: 'short' }),
      sales: daySales.reduce((acc, curr) => acc + curr.amount, 0),
      profit: daySales.reduce((acc, curr) => acc + curr.profit, 0)
    };
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Dashboard Overview</h2>
          <p className="text-slate-400">Welcome back, here's what's happening today.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="px-4 py-2 glass text-slate-300 rounded-xl hover:bg-white/10 transition-colors">Export Report</button>
          <button className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95">
            <Plus size={18} />
            <span className="font-semibold">New Sale</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Today's Sales" value={`৳${todayRevenue.toLocaleString()}`} icon={TrendingUp} trend="up" trendValue="12" color="blue" />
        <StatCard label="Today's Profit" value={`৳${todayProfit.toLocaleString()}`} icon={DollarSign} trend="up" trendValue="8" color="emerald" />
        <StatCard label="Total Baki (Due)" value={`৳${totalBaki.toLocaleString()}`} icon={Wallet} color="rose" />
        <StatCard label="Pending Apps" value={pendingApps} icon={ClipboardCheck} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white">Sales & Profit Trends</h3>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-xs text-slate-400">Sales</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-xs text-slate-400">Profit</span>
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(val) => `৳${val}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSales)" strokeWidth={3} />
                <Area type="monotone" dataKey="profit" stroke="#10b981" fillOpacity={1} fill="url(#colorProfit)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl">
          <h3 className="text-lg font-bold text-white mb-6">Recent Applications</h3>
          <div className="space-y-4">
            {apps.slice(-5).reverse().map(app => (
              <div key={app.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${app.status === 'Completed' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{app.customerName}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">{app.type}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-100">৳{app.fee}</p>
                  <p className="text-[10px] text-slate-500">{new Date(app.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {apps.length === 0 && (
              <div className="py-8 text-center text-slate-500 italic">No applications found</div>
            )}
          </div>
          <button className="w-full mt-6 py-2.5 text-blue-400 font-semibold text-sm hover:text-blue-300 transition-colors">View All Applications</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
