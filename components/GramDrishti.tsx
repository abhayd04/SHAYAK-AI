"use client";
import { useState, useRef } from "react";

type ReportData = { title: string; severity: string; description: string; voiceScript: string; };
type VerifyData = { isFixed: boolean; statusTitle: string; description: string; voiceScript: string; };

export default function GramDrishti() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  
  const [mode, setMode] = useState<'report' | 'verify'>('report');
  const [status, setStatus] = useState("पंचायत स्कैनर तैयार है (Scanner Ready)");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const [report, setReport] = useState<ReportData | null>(null);
  const [verification, setVerification] = useState<VerifyData | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null); 

  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerAudio = async (text: string) => {
    setIsSpeaking(true);
    try {
      const res = await fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (res.ok) {
        const audio = new Audio(URL.createObjectURL(await res.blob()));
        audio.play();
        audio.onended = () => setIsSpeaking(false);
      }
    } catch (err) { setIsSpeaking(false); }
  };

  const captureImageAndLocation = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setIsProcessing(true);
    setStatus(mode === 'report' ? "जीपीएस लॉक हो रहा है (Locking GPS)..." : "सत्यापन की तैयारी (Preparing Verification)...");
    
    if (mode === 'report') {
      setReport(null);
      setTicketId(null);
    } else {
      setVerification(null);
    }

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
          setStatus("स्थान सुरक्षित। स्कैन दबाएं (Target Secured. Tap AI Scan).");
          setIsProcessing(false);
        },
        () => { setStatus("GPS विफल (GPS Failed)."); setIsProcessing(false); },
        { enableHighAccuracy: true }
      );
    }
  };

  const handleAIAction = async () => {
    if (!imageFile || !location) return;
    setIsProcessing(true);
    
    if (mode === 'report') {
      setStatus("AI विश्लेषण कर रहा है (AI is analyzing the hazard)...");
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("lat", location.lat.toString());
      formData.append("lng", location.lng.toString());

      try {
        const res = await fetch("/api/analyze-issue", { method: "POST", body: formData });
        const json = await res.json();
        if (json.success) {
          setReport(json.data);
          setStatus("विश्लेषण पूरा हुआ (Hazard analysis complete).");
          
          // --- REAL DYNAMODB SAVE ---
          try {
            const dbRes = await fetch("/api/save-civic-ticket", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                lat: location.lat,
                lng: location.lng,
                report: json.data.description
              })
            });
            const dbData = await dbRes.json();
            if (dbData.success) {
              setTicketId(dbData.ticketId); 
            }
          } catch (dbErr) {
            console.error("Failed to save civic ticket:", dbErr);
          }
          // --------------------------

          triggerAudio(json.data.voiceScript);
        }
      } catch (err) { setStatus("विश्लेषण विफल (Analysis Failed)"); }
    } 
    else {
      setStatus("AI मरम्मत की जाँच कर रहा है (Inspector AI verifying repair)...");
      const formData = new FormData();
      formData.append("image", imageFile);

      try {
        const res = await fetch("/api/verify-fix", { method: "POST", body: formData });
        const json = await res.json();
        if (json.success) {
          setVerification(json.data);
          setStatus(json.data.isFixed ? "मरम्मत सत्यापित! (Repair Verified!)" : "मरम्मत अधूरी (Repair Incomplete).");
          triggerAudio(json.data.voiceScript);
        }
      } catch (err) { setStatus("सत्यापन विफल (Verification Failed)"); }
    }
    setIsProcessing(false);
  };

  const prepareVerifyMode = () => {
    setMode('verify');
    setImagePreview(null);
    setImageFile(null);
    setStatus("मरम्मत की गई जगह स्कैन करें (Scan the repaired area).");
  };

  const handleNotifyEscalation = () => {
    if (!report || !location || !ticketId) return;
    const subject = encodeURIComponent(`URGENT: ${report.severity} Hazard - ${report.title}`);
    const body = encodeURIComponent(`Ticket ID: ${ticketId}\nLocation: Lat ${location.lat}, Lng ${location.lng}\n\nDescription:\n${report.description}`);
    window.location.href = `mailto:dm-office@gov.in?subject=${subject}&body=${body}`;
  };

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* 1. Immersive Edge-to-Edge Header */}
      <div className="w-full bg-gradient-to-br from-indigo-700 via-blue-800 to-blue-900 rounded-b-[3rem] p-8 pt-6 shadow-xl relative overflow-hidden text-white mb-6">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
        
        <div className="flex justify-between items-center mb-6 relative z-10">
          <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase backdrop-blur-sm border border-white/20">
            कमांड सेंटर (Command Center)
          </span>
          {isSpeaking && <span className="text-3xl animate-pulse">🔊</span>}
        </div>

        <h2 className="text-4xl font-black tracking-tight mb-2">
          {mode === 'report' ? 'ग्राम सुरक्षा स्कैन' : 'मरम्मत सत्यापन'}<br/>
          <span className="text-blue-300">{mode === 'report' ? '(Village Safety Scan)' : '(Repair Verification)'}</span>
        </h2>
        <p className="text-white/70 text-sm font-medium">
          {mode === 'report' ? 'बुनियादी ढांचे की तुरंत रिपोर्ट करें।' : `Ticket #${ticketId} स्कैन हो रहा है`}
        </p>
      </div>

      {/* 2. Perfectly Centered Scanner Card */}
      <div className="w-full px-4 relative z-10 flex flex-col items-center">
        <div className="bg-white rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-8 w-full flex flex-col items-center border border-slate-100">
          <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={captureImageAndLocation} />
          {/* USER GUIDE TEXT */}
          {!imagePreview && (
            <div className="text-center mb-6">
              <p className="text-indigo-800 font-bold text-sm bg-indigo-50 inline-block px-4 py-1.5 rounded-full border border-indigo-100 shadow-sm">
                टूटी सड़क या कचरे की फोटो यहाँ से खींचें 👇
              </p>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">
                Tap below to photograph a hazard
              </p>
            </div>
          )}

          {/* YOUR EXISTING SCANNER BUTTON */}
          <div 
            onClick={() => !isProcessing && fileInputRef.current?.click()}
            className={`relative w-48 h-48 rounded-full flex flex-col items-center justify-center cursor-pointer transition-all duration-500 shadow-xl active:scale-95 group ${
              imagePreview ? 'border-[4px] border-blue-100' : 'border-4 border-blue-50 bg-gradient-to-b from-slate-50 to-white'
            }`}
          >
            {/* Animated Glow Rings */}
            {!imagePreview && (
              <>
                <div className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-10"></div>
                <div className="absolute -inset-4 rounded-full border border-blue-100 animate-spin-slow"></div>
              </>
            )}

            {imagePreview ? (
               <img src={imagePreview} className="object-cover w-full h-full rounded-full" alt="Preview" />
            ) : (
              <div className="relative z-10 flex flex-col items-center gap-2">
                 {/* PERFECT SVG CAMERA ICON */}
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-blue-600 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                   <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.822 1.316z" />
                   <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                 </svg>
                 <span className="text-blue-800 font-black tracking-widest text-[11px] uppercase">स्कैन करें (Tap to Scan)</span>
              </div>
            )}
          </div>

          <div className="bg-slate-50 px-6 py-2 rounded-full mt-8 border border-slate-100 flex items-center gap-2">
            {isProcessing && <span className="animate-spin text-blue-500">⚙️</span>}
            <span className="text-slate-500 font-bold text-xs tracking-wide">{status}</span>
          </div>
        </div>

        {/* Action Button */}
        {imagePreview && location && ((mode === 'report' && !report) || (mode === 'verify' && !verification)) && (
          <button onClick={handleAIAction} disabled={isProcessing} className="mt-6 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-200 hover:scale-[1.02] active:scale-95 transition-all text-lg flex justify-center gap-2">
            {isProcessing ? "विश्लेषण हो रहा है (Analyzing)..." : (mode === 'report' ? "✨ रिपोर्ट बनाएं (Generate Report)" : "✅ जाँच करें (Verify Quality)")}
          </button>
        )}
      </div>

      {/* 3. REPORT RESULT CARD */}
      {mode === 'report' && report && (
        <div className="w-full px-4 mt-6 animate-in slide-in-from-bottom-8">
          <div className="bg-white rounded-[2rem] p-6 shadow-xl border border-slate-100">
            <div className="flex justify-between items-center mb-4">
               <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest ${report.severity === 'High' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                 {report.severity} Hazard
               </span>
               <span className="text-slate-400 font-mono text-xs font-bold">#{ticketId}</span>
            </div>
            
            <h4 className="text-slate-800 font-black text-2xl leading-tight mb-4">{report.title}</h4>
            <div className="bg-slate-50 p-4 rounded-2xl text-sm text-slate-700 leading-relaxed border border-slate-100 mb-6">
              {report.description}
            </div>

            <div className="flex gap-3">
                <button onClick={prepareVerifyMode} className="flex-1 bg-white border-2 border-slate-200 text-slate-700 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-sm hover:border-blue-300 transition-colors">
                  <span>🛠️</span> जाँच करें (Verify)
                </button>
                <button onClick={handleNotifyEscalation} className="flex-1 bg-red-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-md hover:bg-red-600 shadow-red-200 active:scale-95">
                  <span>🚨</span> सूचित करें (Escalate)
                </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. VERIFICATION RESULT CARD */}
      {mode === 'verify' && verification && (
        <div className="w-full px-4 mt-6 animate-in slide-in-from-bottom-8 pb-10">
          <div className={`rounded-[2rem] p-6 shadow-xl border ${verification.isFixed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">{verification.isFixed ? '✅' : '❌'}</span>
              <h4 className={`font-black text-2xl ${verification.isFixed ? 'text-green-800' : 'text-red-800'}`}>
                {verification.statusTitle}
              </h4>
            </div>
            <p className={`text-sm font-medium leading-relaxed ${verification.isFixed ? 'text-green-700' : 'text-red-700'}`}>
              {verification.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}