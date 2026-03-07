"use client";
import { useState, useRef } from "react";

export default function DocuScanner({ onProfileScanned }: { onProfileScanned: (data: any) => void }) {
  const [isScanning, setIsScanning] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/scan-document", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile);
        onProfileScanned(data.profile);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[140px] transition-all relative overflow-hidden">
      <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleScan} />
      {/* USER GUIDE TEXT */}
        <div className="text-center mb-6">
          <p className="text-green-800 font-bold text-sm bg-green-50 inline-block px-4 py-1.5 rounded-full border border-green-100 shadow-sm">
            योजनाओं की जांच के लिए अपने दस्तावेज़ यहाँ अपलोड करें 👇
          </p>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">
            Upload documents to check eligibility
          </p>
        </div>
        
        {/* YOUR EXISTING UPLOAD BUTTON/DROPZONE GOES HERE */}
      {!profile && !isScanning && (
        <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-3 w-full hover:opacity-80 transition-opacity">
          <span className="text-4xl grayscale opacity-50">📄</span>
          <div className="text-center">
             <p className="text-slate-700 font-black text-sm">आधार / राशन कार्ड अपलोड करें</p>
             <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">Tap to Upload Aadhar / Ration</p>
          </div>
        </button>
      )}

      {isScanning && (
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-100 border-t-green-500 rounded-full animate-spin"></div>
          <div className="text-center">
            <p className="text-green-600 font-bold text-sm">दस्तावेज़ स्कैन हो रहा है...</p>
            <p className="text-slate-400 font-bold text-[10px] uppercase mt-1">Scanning Document...</p>
          </div>
        </div>
      )}

      {profile && !isScanning && (
        <div className="w-full animate-in zoom-in-95">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-green-100 text-green-700 text-[10px] px-2 py-1 rounded font-black uppercase">✅ Verified</span>
            <span className="text-slate-800 font-black text-sm">{profile.name}</span>
          </div>
          <div className="flex gap-2">
            <div className="flex-1 bg-slate-50 border border-slate-100 p-2 rounded-xl">
              <p className="text-[10px] text-slate-400 font-bold uppercase">आयु (Age)</p>
              <p className="font-black text-slate-700">{profile.age} Yrs</p>
            </div>
            <div className="flex-1 bg-slate-50 border border-slate-100 p-2 rounded-xl">
              <p className="text-[10px] text-slate-400 font-bold uppercase">लिंग (Gender)</p>
              <p className="font-black text-slate-700">{profile.gender === 'Female' ? 'महिला (F)' : profile.gender === 'Male' ? 'पुरुष (M)' : profile.gender}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}