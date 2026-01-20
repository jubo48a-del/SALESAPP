
import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Calendar, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { db } from '../db';
import { Sale, ApplicationRecord } from '../types';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Reports: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [apps, setApps] = useState<ApplicationRecord[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [allSales, allApps] = await Promise.all([
      db.getAll<Sale>('sales'),
      db.getAll<ApplicationRecord>('applications')
    ]);
    setSales(allSales);
    setApps(allApps);
  };

  const appTypeData = Object.values(apps.reduce((acc, app) => {
    acc[app.type] = acc[app.type] || { name: app.type, value: 0 };
    acc[app.type].value += 1;
    return acc;
  }, {} as Record<string, { name: string, value: number }>));

  const paymentMethodData = Object.values(sales.reduce((acc, sale) => {
    acc[sale.paymentMethod] = acc[sale.paymentMethod] || { name: sale.paymentMethod, value: 0 };
    acc[sale.paymentMethod].value += 1;
    return acc;
  }, {} as Record<string, { name: string, value: number }>));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Reports & Analysis</h2>
          <p className="text-slate-400">Deep dive into your business performance.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-2 px-4 py-2 glass text-slate-300 rounded-xl hover:bg-white/10">
            <Calendar size={18} />
            <span>Month: May 2024</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-6 rounded-3xl">
          <h3 className="text-lg font-bold text-white mb-8">Application Type Distribution</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={appTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {appTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl">
          <h3 className="text-lg font-bold text-white mb-8">Payment Methods Usage</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentMethodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-card p-8 rounded-3xl">
        <h3 className="text-xl font-bold text-white mb-6">Data Export</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button className="flex flex-col items-center justify-center p-8 rounded-3xl bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-all group">
            <FileSpreadsheet className="text-blue-500 mb-4 group-hover:scale-110 transition-transform" size={40} />
            <span className="font-bold text-slate-200">Export Excel (.xlsx)</span>
            <span className="text-[10px] text-slate-500 mt-1 uppercase">Complete Database</span>
          </button>
          <button className="flex flex-col items-center justify-center p-8 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all group">
            <FileText className="text-emerald-500 mb-4 group-hover:scale-110 transition-transform" size={40} />
            <span className="font-bold text-slate-200">Export Daily PDF</span>
            <span className="text-[10px] text-slate-500 mt-1 uppercase">Today's Transactions</span>
          </button>
          <button className="flex flex-col items-center justify-center p-8 rounded-3xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 transition-all group">
            <Download className="text-amber-500 mb-4 group-hover:scale-110 transition-transform" size={40} />
            <span className="font-bold text-slate-200">Database Backup</span>
            <span className="text-[10px] text-slate-500 mt-1 uppercase">JSON Format</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
