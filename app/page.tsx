"use client";
import { useState } from "react";
import DocuScanner from "@/components/DocuScanner";
import SarthiChat from "@/components/SarthiChat";
import GramDrishti from "@/components/GramDrishti";
import ReportsHistory from "@/components/ReportsHistory";

type AppTab = 'schemes' | 'civic' | 'reports';

export default function Home() {
  const [userProfile, setUserProfile] = useState<{ name?: string; age?: number; gender?: string; aadhar?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>('schemes');

  return (
    <main className="h-[100dvh] w-full bg-[#f4f7ff] flex flex-col font-sans overflow-hidden relative">
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
      
      {/* 100% BILINGUAL HEADER */}
      <header className="w-full bg-white/70 backdrop-blur-2xl px-6 py-4 shadow-sm z-20 flex items-center justify-between border-b border-white">
        <div>
          <h1 className="text-2xl font-black text-blue-800 tracking-tight">
            Sahayak<span className="text-blue-500">.AI</span>
          </h1>
          <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-0.5">
            आपका डिजिटल साथी <span className="text-slate-400 normal-case">(Your Digital Saathi)</span>
          </p>
        </div>
        <button onClick={() => window.location.reload()} className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-md border border-blue-100 active:scale-90">
          <span className="text-xl">🔄</span> 
        </button>
      </header>

      <div className="flex-1 w-full max-w-md mx-auto flex flex-col overflow-y-auto z-10 custom-scrollbar pb-32 px-4 pt-4">
        {activeTab === 'schemes' && (
          <div className="flex flex-col justify-start gap-6 pb-20">
            <DocuScanner onProfileScanned={setUserProfile} />
            <SarthiChat profile={userProfile} />
          </div>
        )}
        {activeTab === 'civic' && <GramDrishti />}
        {activeTab === 'reports' && <ReportsHistory />}
      </div>

      {/* 100% BILINGUAL NAV DOCK */}
      <div className="fixed bottom-0 w-full left-0 bg-gradient-to-t from-[#f4f7ff] via-[#f4f7ff]/95 to-transparent pt-20 pb-6 px-4 z-50 pointer-events-none">
        <div className="max-w-md mx-auto w-full pointer-events-auto">
          <div className="flex justify-between items-center px-4 py-3 bg-white/90 backdrop-blur-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] rounded-[2rem] border border-white">
            
            <button onClick={() => setActiveTab('schemes')} className={`flex flex-col items-center justify-center gap-1 w-1/3 py-2 rounded-2xl transition-all duration-300 ${activeTab === 'schemes' ? 'bg-blue-50 text-blue-600 scale-105 shadow-inner' : 'text-slate-400 hover:text-slate-600'}`}>
              <span className="text-2xl">🎙️</span>
              <span className="text-[9px] font-black uppercase tracking-wider text-center leading-tight">जन-साथी<br/>Jan-Sathi</span>
            </button>
            
            <button onClick={() => setActiveTab('civic')} className={`flex flex-col items-center justify-center gap-1 w-1/3 py-2 rounded-2xl transition-all duration-300 ${activeTab === 'civic' ? 'bg-orange-50 text-orange-600 scale-105 shadow-inner' : 'text-slate-400 hover:text-slate-600'}`}>
              <span className="text-2xl">📸</span>
              <span className="text-[9px] font-black uppercase tracking-wider text-center leading-tight">ग्राम-दृष्टि<br/>Gram-Drishti</span>
            </button>

            <button onClick={() => setActiveTab('reports')} className={`flex flex-col items-center justify-center gap-1 w-1/3 py-2 rounded-2xl transition-all duration-300 ${activeTab === 'reports' ? 'bg-indigo-50 text-indigo-600 scale-105 shadow-inner' : 'text-slate-400 hover:text-slate-600'}`}>
              <span className="text-2xl">📋</span>
              <span className="text-[9px] font-black uppercase tracking-wider text-center leading-tight">रिपोर्ट्स<br/>Reports</span>
            </button>

          </div>
        </div>
      </div>
    </main>
  );
}