
import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit2, Filter, ChevronLeft, ChevronRight, FileDown, X } from 'lucide-react';
import { db } from '../db';
import { Sale, PaymentMethod, DueRecord } from '../types';

const Sales: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState<Partial<Sale>>({
    serviceName: '',
    customerName: '',
    amount: 0,
    cost: 0,
    profit: 0,
    saved: 0,
    paymentMethod: 'Cash'
  });

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    const data = await db.getAll<Sale>('sales');
    setSales(data.sort((a, b) => b.date - a.date));
  };

  const calculateProfit = (amount: number, cost: number) => {
    return Math.max(0, amount - cost);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const numValue = (name === 'amount' || name === 'cost' || name === 'saved') ? parseFloat(value) || 0 : value;
    
    setFormData(prev => {
      const updated = { ...prev, [name]: numValue };
      if (name === 'amount' || name === 'cost') {
        const amount = name === 'amount' ? (numValue as number) : (prev.amount || 0);
        const cost = name === 'cost' ? (numValue as number) : (prev.cost || 0);
        updated.profit = calculateProfit(amount, cost);
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newSale: Sale = {
      id: crypto.randomUUID(),
      date: Date.now(),
      serviceName: formData.serviceName || '',
      customerName: formData.customerName || '',
      amount: formData.amount || 0,
      cost: formData.cost || 0,
      profit: formData.profit || 0,
      saved: formData.saved || 0,
      paymentMethod: formData.paymentMethod as PaymentMethod || 'Cash',
      notes: formData.notes
    };

    await db.add('sales', newSale);

    // Automation: If payment is Due, add to Baki System
    if (newSale.paymentMethod === 'Due') {
      const allDues = await db.getAll<DueRecord>('dues');
      const existing = allDues.find(d => d.customerName.toLowerCase() === newSale.customerName.toLowerCase());
      
      if (existing) {
        const updatedDue: DueRecord = {
          ...existing,
          totalDue: existing.totalDue + newSale.amount,
          history: [...existing.history, {
            id: crypto.randomUUID(),
            date: Date.now(),
            amount: newSale.amount,
            type: 'Partial',
            note: `Auto-added from sale: ${newSale.serviceName}`
          }],
          updatedAt: Date.now()
        };
        await db.update('dues', updatedDue);
      } else {
        const newDue: DueRecord = {
          id: crypto.randomUUID(),
          customerName: newSale.customerName,
          phone: 'N/A',
          totalDue: newSale.amount,
          paidAmount: 0,
          history: [{
            id: crypto.randomUUID(),
            date: Date.now(),
            amount: newSale.amount,
            type: 'Initial',
            note: `Initial due from sale: ${newSale.serviceName}`
          }],
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
        await db.add('dues', newDue);
      }
    }

    await loadSales();
    setIsModalOpen(false);
    setFormData({
      serviceName: '',
      customerName: '',
      amount: 0,
      cost: 0,
      profit: 0,
      saved: 0,
      paymentMethod: 'Cash'
    });
  };

  const deleteSale = async (id: string) => {
    if (confirm('Are you sure you want to delete this record?')) {
      await db.delete('sales', id);
      await loadSales();
    }
  };

  const filteredSales = sales.filter(s => 
    s.serviceName.toLowerCase().includes(search.toLowerCase()) || 
    s.customerName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Daily Sales</h2>
          <p className="text-slate-400">Track and manage your daily transactions.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg transition-all" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            <span className="font-semibold">Add New Sale</span>
          </button>
        </div>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search sales or customers..." 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-white/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <button className="p-2 text-slate-400 hover:bg-white/5 rounded-lg"><Filter size={18}/></button>
            <button className="p-2 text-slate-400 hover:bg-white/5 rounded-lg"><FileDown size={18}/></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/40 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Profit</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4 whitespace-now8">
                    <p className="text-sm text-slate-300">{new Date(sale.date).toLocaleDateString()}</p>
                    <p className="text-[10px] text-slate-500">{new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-slate-200">{sale.serviceName}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-300">{sale.customerName}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-white">৳{sale.amount}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-emerald-400">৳{sale.profit}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${
                      sale.paymentMethod === 'Cash' ? 'bg-emerald-500/10 text-emerald-400' :
                      sale.paymentMethod === 'Due' ? 'bg-rose-500/10 text-rose-400' : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"><Edit2 size={16}/></button>
                      <button onClick={() => deleteSale(sale.id)} className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors"><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 italic">No sales found matching your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Sale Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Record New Sale</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-white/10 rounded-xl"><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Service Name</label>
                  <input required name="serviceName" type="text" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={formData.serviceName} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Customer Name</label>
                  <input required name="customerName" type="text" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={formData.customerName} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sale Amount (৳)</label>
                  <input required name="amount" type="number" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={formData.amount} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Our Cost (৳)</label>
                  <input required name="cost" type="number" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={formData.cost} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Profit (৳)</label>
                  <input disabled className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-emerald-400 font-bold" value={formData.profit} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Payment Method</label>
                  <select name="paymentMethod" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={formData.paymentMethod} onChange={handleInputChange}>
                    <option value="Cash">Cash</option>
                    <option value="Bkash">Bkash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Bank">Bank Transfer</option>
                    <option value="Due">Baki (Due)</option>
                  </select>
                </div>
              </div>
              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 px-6 glass text-slate-300 rounded-xl font-semibold hover:bg-white/5 transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 transition-all">Save Transaction</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
