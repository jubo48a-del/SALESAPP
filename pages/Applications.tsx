
import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, ClipboardList, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { db } from '../db';
import { ApplicationRecord, ApplicationType } from '../types';

const ApplicationPage: React.FC = () => {
  const [apps, setApps] = useState<ApplicationRecord[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState<Partial<ApplicationRecord>>({
    type: 'Birth Registration',
    customerName: '',
    phone: '',
    status: 'Pending',
    fee: 0,
    cost: 0,
    profit: 0
  });

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = async () => {
    const data = await db.getAll<ApplicationRecord>('applications');
    setApps(data.sort((a, b) => b.date - a.date));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const numValue = (name === 'fee' || name === 'cost') ? parseFloat(value) || 0 : value;
    
    setFormData(prev => {
      const updated = { ...prev, [name]: numValue };
      if (name === 'fee' || name === 'cost') {
        const fee = name === 'fee' ? (numValue as number) : (prev.fee || 0);
        const cost = name === 'cost' ? (numValue as number) : (prev.cost || 0);
        updated.profit = Math.max(0, fee - cost);
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newApp: ApplicationRecord = {
      id: crypto.randomUUID(),
      date: Date.now(),
      type: formData.type as ApplicationType,
      customerName: formData.customerName || '',
      phone: formData.phone || '',
      status: formData.status as any || 'Pending',
      fee: formData.fee || 0,
      cost: formData.cost || 0,
      profit: formData.profit || 0
    };

    await db.add('applications', newApp);
    await loadApps();
    setIsModalOpen(false);
    setFormData({ type: 'Birth Registration', customerName: '', phone: '', status: 'Pending', fee: 0, cost: 0, profit: 0 });
  };

  const updateStatus = async (id: string, status: ApplicationRecord['status']) => {
    const app = apps.find(a => a.id === id);
    if (app) {
      const updated = { ...app, status };
      await db.update('applications', updated);
      await loadApps();
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Pending': return <Clock className="text-amber-500" size={16} />;
      case 'In-Progress': return <ClipboardList className="text-blue-500" size={16} />;
      case 'Completed': return <CheckCircle2 className="text-emerald-500" size={16} />;
      case 'Rejected': return <XCircle className="text-rose-500" size={16} />;
      default: return null;
    }
  };

  const filteredApps = apps.filter(a => 
    a.customerName.toLowerCase().includes(search.toLowerCase()) || 
    a.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Application Management</h2>
          <p className="text-slate-400">Track registration processes and status.</p>
        </div>
        <button className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg transition-all" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} />
          <span className="font-semibold">New Application</span>
        </button>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or phone..." 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/40 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Application Type</th>
                <th className="px-6 py-4">Fee</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredApps.map((app) => (
                <tr key={app.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(app.status)}
                      <span className={`text-xs font-bold uppercase tracking-tight ${
                        app.status === 'Completed' ? 'text-emerald-400' : 
                        app.status === 'Pending' ? 'text-amber-400' :
                        app.status === 'In-Progress' ? 'text-blue-400' : 'text-rose-400'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-200">{app.customerName}</p>
                    <p className="text-[10px] text-slate-500">{app.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-300 font-medium">{app.type}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-white">৳{app.fee}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-slate-400">{new Date(app.date).toLocaleDateString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center space-x-2">
                      <select 
                        className="bg-slate-800 text-xs rounded border border-white/10 px-2 py-1 outline-none"
                        value={app.status}
                        onChange={(e) => updateStatus(app.id, e.target.value as any)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In-Progress">In-Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">New Application Entry</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-white/10 rounded-xl"><Plus className="rotate-45" size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Application Type</label>
                  <select name="type" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl" value={formData.type} onChange={handleInputChange}>
                    <option value="Birth Registration">Birth Registration</option>
                    <option value="NID">National ID (NID)</option>
                    <option value="Kharij">Land Record (Kharij)</option>
                    <option value="BMET">BMET Registration</option>
                    <option value="PDO">PDO Training</option>
                    <option value="Other">Other Services</option>
                  </select>
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Customer Name</label>
                  <input required name="customerName" type="text" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl" value={formData.customerName} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Phone Number</label>
                  <input required name="phone" type="tel" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl" value={formData.phone} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Fee (৳)</label>
                  <input required name="fee" type="number" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl" value={formData.fee} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Application Cost (৳)</label>
                  <input required name="cost" type="number" className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl" value={formData.cost} onChange={handleInputChange} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Profit (৳)</label>
                  <input disabled className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl text-emerald-400 font-bold" value={formData.profit} />
                </div>
              </div>
              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 px-6 glass text-slate-300 rounded-xl font-semibold">Cancel</button>
                <button type="submit" className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold">Save Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationPage;
