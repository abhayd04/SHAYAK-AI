"use client";
import { useState, useEffect } from "react";

export default function RpaEngine({ schemeName, profile, onClose }: { schemeName: string, profile: any, onClose: () => void }) {
  const [logs, setLogs] = useState<string[]>(["[SYSTEM] Initializing Agentic RPA..."]);
  const [formState, setFormState] = useState({ name: "", age: "", gender: "", aadhar: "" });
  const [step, setStep] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);

  // Dynamic Profile Data
  const targetData = {
    name: profile?.name ? `${profile.name} (Verified)` : "Aadhar Beneficiary (Verified)",
    age: profile?.age?.toString() || "40",
    gender: profile?.gender || "Male",
    aadhar: profile?.aadhar || "XXXX-XXXX-8992"
  };

  const addLog = (msg: string) => setLogs(prev => [...prev, msg]);

  useEffect(() => {
    // We removed the hasStarted lock! 
    // This isMounted flag alone is enough to stop the audio echo without breaking the animation.
    let isMounted = true; 

    const sequence = async () => {
      await new Promise(r => setTimeout(r, 1000));
      if (!isMounted) return;
      addLog(`[NETWORK] Connecting to ${schemeName} Govt Portal...`);
      setStep(1);

      await new Promise(r => setTimeout(r, 1500));
      if (!isMounted) return;
      addLog("[VISION] Locating form input fields...");
      
      await new Promise(r => setTimeout(r, 1000));
      if (!isMounted) return;
      addLog("[ACTION] Injecting Aadhar Data -> Name Field");
      setFormState(prev => ({ ...prev, name: targetData.name }));
      setStep(2);

      await new Promise(r => setTimeout(r, 1200));
      if (!isMounted) return;
      addLog("[ACTION] Injecting Demographics...");
      setFormState(prev => ({ ...prev, age: targetData.age, gender: targetData.gender }));
      setStep(3);

      await new Promise(r => setTimeout(r, 1200));
      if (!isMounted) return;
      addLog("[ACTION] Injecting Secure ID...");
      setFormState(prev => ({ ...prev, aadhar: targetData.aadhar }));
      setStep(4);

      await new Promise(r => setTimeout(r, 1500));
      if (!isMounted) return;
      addLog("[ACTION] Submitting form & Bypassing Captcha...");
      setStep(5);

      await new Promise(r => setTimeout(r, 2000));
      if (!isMounted) return;
      addLog("[SUCCESS] Application Approved! Generating Trust Ledger Audio Receipt...");
      setIsSuccess(true);
      
      // Generate the Trust Ledger Audio
      try {
        const res = await fetch("/api/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: `Badhai ho. Aapka ${schemeName} ka aavedan safalta purvak jama ho gaya hai. Yeh aapki audio receipt hai.` })
        });
        if (res.ok && isMounted) {
          const audio = new Audio(URL.createObjectURL(await res.blob()));
          audio.play();
        }
      } catch (e) {}
    };

    sequence();

    return () => { isMounted = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex flex-col justify-end animate-in fade-in">
      <div className="w-full max-w-md mx-auto h-[85dvh] bg-slate-50 rounded-t-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-full duration-500 relative">
        
        {/* Persistent Back/Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-50 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold border border-white/20 shadow-sm transition-all"
        >
          ✕ Go Back
        </button>

        {/* Top Half: Sahayak Agent Terminal */}
        <div className="h-1/3 bg-slate-900 p-6 pt-10 flex flex-col relative">
          <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">Sahayak RPA Agent</h3>
          <div className="flex-1 overflow-y-auto font-mono text-[11px] text-green-400 flex flex-col gap-1.5 custom-scrollbar">
            {logs.map((log, i) => <div key={i}>{log}</div>)}
            {!isSuccess && <div className="animate-pulse">_</div>}
          </div>
        </div>

        {/* Bottom Half: Mock Govt Portal */}
        <div className="flex-1 p-6 relative flex flex-col">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm flex-1 flex flex-col">
            
            <div className="border-b-2 border-slate-100 pb-3 mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏛️</span>
                <div>
                  <h4 className="font-black text-slate-800 text-sm leading-tight uppercase">National Portal</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">{schemeName}</p>
                </div>
              </div>
              <span className="bg-blue-50 text-blue-600 text-[9px] font-black px-2 py-1 rounded border border-blue-100 uppercase">Official</span>
            </div>

            {/* The Auto-Filling Form */}
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Full Name (As per Aadhar)</label>
                <div className={`w-full bg-slate-50 border-2 rounded-lg p-2.5 text-sm font-bold h-10 transition-all ${step >= 2 ? 'border-blue-400 text-slate-800' : 'border-slate-200 text-transparent'}`}>
                  {formState.name}
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Age</label>
                  <div className={`w-full bg-slate-50 border-2 rounded-lg p-2.5 text-sm font-bold h-10 transition-all ${step >= 3 ? 'border-blue-400 text-slate-800' : 'border-slate-200 text-transparent'}`}>
                    {formState.age}
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Gender</label>
                  <div className={`w-full bg-slate-50 border-2 rounded-lg p-2.5 text-sm font-bold h-10 transition-all ${step >= 3 ? 'border-blue-400 text-slate-800' : 'border-slate-200 text-transparent'}`}>
                    {formState.gender}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Aadhar ID (Encrypted)</label>
                <div className={`w-full bg-slate-50 border-2 rounded-lg p-2.5 text-sm font-bold h-10 font-mono transition-all ${step >= 4 ? 'border-green-400 text-green-700 bg-green-50' : 'border-slate-200 text-transparent'}`}>
                  {formState.aadhar}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className={`mt-auto pt-4 w-full py-3 rounded-xl font-black text-center text-sm transition-all ${step >= 5 ? 'bg-slate-300 text-slate-500' : 'bg-blue-600 text-white'}`}>
              {step >= 5 ? "PROCESSING..." : "SUBMIT APPLICATION"}
            </div>
          </div>

          {/* Success Overlay & Trust Ledger */}
          {isSuccess && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-8 animate-in zoom-in-95 duration-500 rounded-t-[2.5rem]">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mb-4 shadow-[0_0_40px_rgba(74,222,128,0.4)]">✅</div>
              <h2 className="text-2xl font-black text-slate-800 mb-2 text-center">Application Sent!</h2>
              <p className="text-center text-sm font-bold text-slate-500 mb-8">Sahayak has successfully secured your benefits.</p>
              
              <div className="w-full bg-blue-50 border-2 border-blue-200 rounded-xl p-4 flex items-center gap-3 mb-6 shadow-sm">
                <span className="text-3xl">💽</span>
                <div>
                  <h4 className="font-black text-blue-900 text-sm">Trust Ledger Receipt</h4>
                  <p className="text-blue-600 font-bold text-[10px] uppercase">Audio Saved to Device</p>
                </div>
              </div>

              <button onClick={onClose} className="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-4 rounded-xl shadow-lg active:scale-95 transition-all">
                BACK TO SCHEMES
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}