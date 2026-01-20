
import React, { useState, useEffect } from 'react';
import { User, Shield, Database, Cloud, Save, Download, Upload, CheckCircle2 } from 'lucide-react';
import { db } from '../db';

const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  const [profile, setProfile] = useState({
    businessNameEn: 'Madina Aviation & IT Point',
    businessNameBn: 'মদিনা এভিয়েশন এন্ড আইটি পয়েন্ট',
    email: 'contact@madina-aviation.com',
    phone: '+880123456789',
    autoBackup: true,
    darkMode: true
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const savedProfile = await db.getByKey<any>('settings', 'business_profile');
    if (savedProfile) {
      setProfile(savedProfile.value);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await db.update('settings', { key: 'business_profile', value: profile });
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const handleExport = async () => {
    const data = await db.exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `madina_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (confirm('Importing data will overwrite your current local database. Are you sure?')) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const json = event.target?.result as string;
          await db.importData(json);
          alert('Data imported successfully! The page will reload.');
          window.location.reload();
        } catch (err) {
          alert('Failed to import data. Please ensure the file is a valid backup.');
        }
      };
      reader.readAsText(file);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <section className="space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-white/5 pb-4">Business Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Business Name (English)</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all" 
                    value={profile.businessNameEn}
                    onChange={(e) => setProfile({...profile, businessNameEn: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Business Name (Bengali)</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all" 
                    value={profile.businessNameBn}
                    onChange={(e) => setProfile({...profile, businessNameBn: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Support Email</label>
                  <input 
                    type="email" 
                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all" 
                    value={profile.email}
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Contact Number</label>
                  <input 
                    type="tel" 
                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none transition-all" 
                    value={profile.phone}
                    onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  />
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-white/5 pb-4">System Preferences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5">
                  <div>
                    <p className="font-bold text-slate-200">Auto-backup to Cloud</p>
                    <p className="text-xs text-slate-500">Sync database to Google Drive daily</p>
                  </div>
                  <button 
                    onClick={() => setProfile({...profile, autoBackup: !profile.autoBackup})}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${profile.autoBackup ? 'bg-blue-600' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${profile.autoBackup ? 'right-1' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            </section>
          </div>
        );
      case 'data':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <section className="space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-white/5 pb-4">Database Operations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-[2rem] bg-blue-500/5 border border-blue-500/20 space-y-4">
                  <div className="flex items-center space-x-3 text-blue-400">
                    <Download size={24} />
                    <h4 className="font-bold">Export Backup</h4>
                  </div>
                  <p className="text-sm text-slate-400">Download a full JSON backup of all your sales, applications, and customer data.</p>
                  <button 
                    onClick={handleExport}
                    className="w-full py-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 font-bold rounded-xl transition-all"
                  >
                    Generate Backup File
                  </button>
                </div>
                <div className="p-6 rounded-[2rem] bg-rose-500/5 border border-rose-500/20 space-y-4">
                  <div className="flex items-center space-x-3 text-rose-400">
                    <Upload size={24} />
                    <h4 className="font-bold">Restore Data</h4>
                  </div>
                  <p className="text-sm text-slate-400">Upload a previously generated backup file to restore your database. This will overwrite local data.</p>
                  <label className="block">
                    <span className="sr-only">Choose backup file</span>
                    <input 
                      type="file" 
                      accept=".json"
                      onChange={handleImport}
                      className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-rose-500/20 file:text-rose-400 hover:file:bg-rose-500/30 transition-all cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </section>
          </div>
        );
      default:
        return <div className="p-20 text-center text-slate-500 italic">This section is under maintenance.</div>;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white">Settings</h2>
        <p className="text-slate-400">Configure your workspace and manage your local data.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          {[
            { id: 'general', label: 'General Profile', icon: User },
            { id: 'security', label: 'Security & Login', icon: Shield },
            { id: 'cloud', label: 'Cloud Sync', icon: Cloud },
            { id: 'data', label: 'Data & Backup', icon: Database }
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 p-4 rounded-2xl border transition-all duration-300 ${
                activeTab === item.id 
                  ? 'bg-blue-600/10 text-blue-400 border-blue-500/20 shadow-lg shadow-blue-500/10' 
                  : 'text-slate-400 border-transparent hover:bg-white/5'
              }`}
            >
              <item.icon size={20} />
              <span className="font-bold">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 glass-card p-8 rounded-[2rem] space-y-8 min-h-[500px] flex flex-col">
          <div className="flex-1">
            {renderContent()}
          </div>

          {activeTab === 'general' && (
            <div className="pt-8 border-t border-white/5 flex justify-end">
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center space-x-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-2xl shadow-xl shadow-blue-600/20 transition-all active:scale-[0.98]"
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : saveSuccess ? (
                  <CheckCircle2 size={20} />
                ) : (
                  <Save size={20} />
                )}
                <span>{saveSuccess ? 'Settings Saved' : isSaving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
