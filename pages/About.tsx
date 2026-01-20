
import React from 'react';
import { ShieldCheck, Zap, Globe, Github, Mail, Globe2 } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-block p-4 rounded-[2rem] bg-gradient-to-tr from-blue-600/20 to-cyan-400/20 border border-blue-500/20 mb-4">
          <ShieldCheck size={48} className="text-blue-400" />
        </div>
        <h2 className="text-4xl font-bold text-white">Madina Aviation & IT Point</h2>
        <p className="text-slate-400 max-w-lg mx-auto leading-relaxed">
          The ultimate offline-first management solution for premium Aviation and IT service centers. Designed for speed, stability, and elegance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-8 rounded-[2.5rem] text-center space-y-4">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto">
            <Zap size={24} />
          </div>
          <h4 className="font-bold text-white">High Performance</h4>
          <p className="text-sm text-slate-500">Powered by IndexedDB for lightning fast local data operations.</p>
        </div>
        <div className="glass-card p-8 rounded-[2.5rem] text-center space-y-4">
          <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center mx-auto">
            <ShieldCheck size={24} />
          </div>
          <h4 className="font-bold text-white">Offline Ready</h4>
          <p className="text-sm text-slate-500">Work without internet. Data syncs locally and remains secure on your device.</p>
        </div>
        <div className="glass-card p-8 rounded-[2.5rem] text-center space-y-4">
          <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-2xl flex items-center justify-center mx-auto">
            <Globe2 size={24} />
          </div>
          <h4 className="font-bold text-white">Cloud Sync</h4>
          <p className="text-sm text-slate-500">Manual and automatic backups to Google Drive for total peace of mind.</p>
        </div>
      </div>

      <div className="glass-card p-8 rounded-[2.5rem] space-y-8">
        <h3 className="text-xl font-bold text-white text-center">Version & Support</h3>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-3xl bg-white/5">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-slate-400">
               v1.2.0
            </div>
            <div>
              <p className="font-bold text-slate-200">Current Stable Build</p>
              <p className="text-xs text-slate-500">Production ready environment</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all"><Github size={20}/></button>
            <button className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all"><Mail size={20}/></button>
            <button className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20">Contact Dev</button>
          </div>
        </div>
      </div>

      <p className="text-center text-slate-600 text-[10px] uppercase tracking-widest font-bold">
        © 2024 Madina Aviation & IT Point. All rights reserved.
      </p>
    </div>
  );
};

export default About;
