
import React, { useState, useEffect } from 'react';
import { Search, Plus, UserPlus, History, DollarSign, User as UserIcon, Phone, Calendar, X } from 'lucide-react';
import { db } from '../db';
import { DueRecord, DueHistoryItem } from '../types';

const BakiSystem: React.FC = () => {
  const [dues, setDues] = useState<DueRecord[]>([]);
  const [search, setSearch] = useState('');
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isNewDueModalOpen, setIsNewDueModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<DueRecord | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payNote, setPayNote] = useState('');

  const [newDueData, setNewDueData] = useState({
    customerName: '',
    phone: '',
    amount: 0,
    note: ''
  });

  useEffect(() => {
    loadDues();
  }, []);

  const loadDues = async () => {
    const data = await db.getAll<DueRecord>('dues');
    setDues(data.sort((a, b) => b.updatedAt - a.updatedAt));
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;

    const newPayment: DueHistoryItem = {
      id: crypto.randomUUID(),
      date: Date.now(),
      amount: payAmount,
      type: (selectedRecord.paidAmount + payAmount >= selectedRecord.totalDue) ? 'Settled' : 'Partial',
      note: payNote
    };

    const updatedRecord: DueRecord = {
      ...selectedRecord,
      paidAmount: selectedRecord.paidAmount + payAmount,
      history: [...selectedRecord.history, newPayment],
      updatedAt: Date.now()
    };

    await db.update('dues', updatedRecord);
    await loadDues();
    setIsPayModalOpen(false);
    setSelectedRecord(null);
    setPayAmount(0);
    setPayNote('');
  };

  const handleCreateNewDue = async (e: React.FormEvent) => {
    e.preventDefault();
    const newDue: DueRecord = {
      id: crypto.randomUUID(),
      customerName: newDueData.customerName,
      phone: newDueData.phone,
      totalDue: newDueData.amount,
      paidAmount: 0,
      history: [{
        id: crypto.randomUUID(),
        date: Date.now(),
        amount: newDueData.amount,
        type: 'Initial',
        note: newDueData.note
      }],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    await db.add('dues', newDue);
    await loadDues();
    setIsNewDueModalOpen(false);
    setNewDueData({ customerName: '', phone: '', amount: 0, note: '' });
  };

  const filteredDues = dues.filter(d => 
    d.customerName.toLowerCase().includes(search.toLowerCase()) || 
    d.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Baki (Due) System</h2>
          <p className="text-slate-400">Manage customer dues and payment history.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setIsNewDueModalOpen(true)}
            className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg transition-all"
          >
            <UserPlus size={18} />
            <span className="font-semibold text-sm">Add New Baki</span>
          </button>
          <div className="glass px-6 py-2.5 rounded-xl border border-white/5 flex items-center space-x-3">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Total Pending</p>
            <p className="text-rose-400 font-bold text-lg">
              ৳{dues.reduce((acc, curr) => acc + (curr.totalDue - curr.paidAmount), 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-3xl overflow-hidden h-fit">
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text" 
                placeholder="Find customer..." 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900/50 border border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-900/40 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Total Due</th>
                  <th className="px-6 py-4">Remaining</th>
                  <th className="px-6 py-4">Last Update</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredDues.map((due) => (
                  <tr 
                    key={due.id} 
                    className={`cursor-pointer hover:bg-white/5 transition-colors ${selectedRecord?.id === due.id ? 'bg-blue-500/5' : ''}`} 
                    onClick={() => setSelectedRecord(due)}
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-200">{due.customerName}</p>
                      <p className="text-[10px] text-slate-500">{due.phone}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-400">৳{due.totalDue}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className={`text-sm font-bold ${due.totalDue - due.paidAmount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        ৳{due.totalDue - due.paidAmount}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs text-slate-500">{new Date(due.updatedAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        disabled={due.totalDue - due.paidAmount <= 0}
                        onClick={(e) => { e.stopPropagation(); setSelectedRecord(due); setIsPayModalOpen(true); }}
                        className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase rounded-lg hover:bg-emerald-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        Receive Pay
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredDues.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-20 text-center text-slate-500 italic">No baki records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        