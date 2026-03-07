"use client";
import { useState, useRef, useEffect } from "react";
import RpaEngine from "./RpaEngine";

type Scheme = { titleHi: string; titleEn: string; benefitHi: string; color: 'green' | 'red' | 'blue'; voiceDetails: string; detailsHi?: string;youtubeLink?: string; };

export default function SarthiChat({ profile }: { profile: any }) {
  const [step, setStep] = useState<'idle' | 'listening' | 'review' | 'typing'>('idle');
  const [transcript, setTranscript] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeAudio, setActiveAudio] = useState<string | null>(null);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeRpaScheme, setActiveRpaScheme] = useState<string | null>(null); 
  const [expandedScheme, setExpandedScheme] = useState<number | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true; recognition.interimResults = true; recognition.lang = 'hi-IN';
        recognition.onresult = (event: any) => {
          let current = "";
          for (let i = event.resultIndex; i < event.results.length; i++) { current += event.results[i][0].transcript; }
          setTranscript(current);
        };
        recognition.onerror = () => { setStep('typing'); };
        recognitionRef.current = recognition;
      }
    }
  }, []);

  const startListening = () => { setErrorMessage(null); setTranscript(""); setStep('listening'); try { recognitionRef.current?.start(); } catch (e) { setStep('typing'); } };
  const stopListening = () => { setStep('review'); recognitionRef.current?.stop(); };
  const cancelRecording = () => { setStep('idle'); setTranscript(""); recognitionRef.current?.stop(); };
  const handleSend = () => { if (!transcript.trim()) return; setStep('idle'); fetchSchemes(transcript); };

 const fetchSchemes = async (voiceQuery: string) => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/get-schemes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, voiceQuery })
      });
      const data = await res.json();
      
      if (data.success && data.schemes && data.schemes.length > 0) {
        setSchemes(data.schemes);
        
        try {
          const schemeNames = data.schemes.map((s: Scheme) => s.titleHi).join(", ");
          await fetch("/api/save-ticket", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "scheme",
              query: voiceQuery,
              response: `Sahayak AI Response: ${schemeNames}`
            })
          });
        } catch (dbErr) {
          console.error("Failed to save DB ticket:", dbErr);
        }

        // THE FIX: BULLETPROOF AUDIO INTRO LOGIC
        // Check both English and Hindi titles just to be safe
        const titleEn = data.schemes[0].titleEn.toLowerCase();
        const titleHi = data.schemes[0].titleHi.toLowerCase();
        const isGuide = titleEn.includes("guide") || titleHi.includes("ज्ञान") || titleHi.includes("सहायक");
        
        if (isGuide) {
          // Plays when they ask a general/educational question
          playAudio("Namaste! Aapke sawal ka jawab yahan hai. Dhyan se sune."); 
        } else {
          // Plays ONLY when they get actual schemes
          playAudio("Namaste! Aapki jankari ke anusaar, aap in yojanaon ke paatra hain."); 
        }

      } else {
        setErrorMessage("जानकारी नहीं मिली (Could not find information)");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("सिस्टम त्रुटि (System error)");
    } finally {
      setIsProcessing(false);
    }
  };

  const playAudio = async (text: string, titleEn?: string) => {
    setActiveAudio(titleEn || 'main');
    try {
      const res = await fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (res.ok) { const audio = new Audio(URL.createObjectURL(await res.blob())); audio.play(); audio.onended = () => setActiveAudio(null); }
    } catch (err) { setActiveAudio(null); }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {!schemes.length && (
        <div className="flex flex-col items-center bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 w-full mb-4">
          <p className="text-slate-400 font-black uppercase tracking-widest text-[10px] mb-4 text-center">वॉइस इंजन <br/> Voice Engine</p>
          {errorMessage && <div className="bg-red-50 text-red-600 text-[10px] px-3 py-2 rounded-lg mb-4 text-center border border-red-100 w-full">{errorMessage}</div>}

          {step === 'idle' && !isProcessing && (
            <>
            {/* USER GUIDE TEXT */}
          <div className="text-center mb-3 animate-pulse">
            <p className="text-blue-800 font-bold text-sm bg-blue-50 inline-block px-4 py-1.5 rounded-full border border-blue-100 shadow-sm">
              यहाँ अपना सवाल बोलकर पूछें 👇
            </p>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">
              Tap the mic to ask your question
            </p>
          </div>
          
          {/* YOUR EXISTING MIC BUTTON GOES HERE */}
              <button onClick={startListening} className="w-20 h-20 rounded-full flex items-center justify-center text-3xl bg-[#2D3A8C] text-white shadow-lg hover:scale-105 transition-all">🎙️</button>
              <p className="text-slate-700 text-sm font-black mt-4">बोलने के लिए माइक दबाएं</p>
              <p className="text-slate-400 text-[10px] font-bold uppercase mt-1">Tap mic to start speaking</p>
              <button onClick={() => setStep('typing')} className="mt-4 text-[10px] font-bold text-slate-400 underline">या यहाँ टाइप करें (Or type manually)</button>
            </>
          )}

          {step === 'listening' && (
            <>
              <button onClick={stopListening} className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl bg-red-500 text-white shadow-lg animate-pulse transition-all">⏹️</button>
              <p className="text-red-500 text-sm font-black mt-4 animate-pulse">सुन रहा हूँ (Listening...)</p>
              <div className="mt-4 p-3 bg-slate-50 rounded-xl w-full text-center border border-slate-100 min-h-[60px] text-sm font-medium text-slate-700">{transcript || "बोलना शुरू करें..."}</div>
            </>
          )}

          {(step === 'review' || step === 'typing') && (
            <div className="w-full flex flex-col items-center animate-in zoom-in-95">
              <textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="अपनी जानकारी यहाँ लिखें (Type here)..." className="mb-4 p-3 bg-blue-50/50 rounded-xl w-full text-center border border-blue-200 text-sm font-medium outline-none h-24" />
              <div className="flex gap-2 w-full">
                <button onClick={cancelRecording} className="flex-1 py-3 rounded-xl text-xs font-bold bg-slate-100 text-slate-600">रद्द करें (Cancel)</button>
                <button onClick={handleSend} disabled={!transcript.trim()} className="flex-[2] py-3 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md disabled:opacity-50">✨ खोजें (Analyze)</button>
              </div>
            </div>
          )}

          {isProcessing && (
            <div className="flex flex-col items-center py-4">
               <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin mb-3"></div>
               <p className="text-blue-600 font-bold text-sm">योजनाएं खोजी जा रही हैं...</p>
               <p className="text-blue-400 font-bold text-[10px] uppercase mt-1">Searching Schemes...</p>
            </div>
          )}
        </div>
      )}

      {schemes.length > 0 && (
        <div className="w-full animate-in slide-in-from-bottom-8 flex flex-col gap-4">
          <button onClick={() => playAudio("In yojanaon ki jaankari dhyaan se sune.")} className="w-full bg-[#E8EDFF] text-[#2D3A8C] font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 border border-blue-100 shadow-sm">
            <span className="text-lg">🔊</span> योजनाएं सुनें (Listen to Schemes)
          </button>
          
          <h3 className="text-slate-800 font-black text-sm px-1">आपकी पात्र योजनाएं <span className="text-slate-400 font-bold text-[10px] uppercase">(Eligible Schemes)</span></h3>

          {schemes.map((scheme, idx) => {
            const isGreen = scheme.color === 'green' || idx % 2 === 0; 
            const isSpeaking = activeAudio === scheme.titleEn;
            const isExpanded = expandedScheme === idx;
            return (
              <div key={idx} className={`bg-white rounded-2xl p-4 shadow-sm border transition-all duration-300 ${isGreen ? 'border-[#00B050]/20' : 'border-[#FF3B30]/20'} ${isExpanded ? 'shadow-md' : ''}`}>
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border flex-shrink-0 ${isGreen ? 'bg-[#F0FDF4] border-[#00B050]/20 text-[#00B050]' : 'bg-[#FEF2F2] border-[#FF3B30]/20 text-[#FF3B30]'}`}>
                    {isGreen ? '🚜' : '❤️‍🩹'}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-extrabold text-slate-800 text-base leading-tight mb-0.5">{scheme.titleHi}</h4>
                    <p className="text-slate-400 text-[10px] font-bold mb-2 uppercase tracking-wide">{scheme.titleEn}</p>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-100/50">
                      <span>🎁</span> {scheme.benefitHi}
                    </div>
                  </div>
                </div>
                {scheme.detailsHi && (
                  <button onClick={() => setExpandedScheme(isExpanded ? null : idx)} className="w-full flex items-center justify-between py-2 px-1 mb-2 text-[11px] font-bold text-slate-400 hover:text-slate-600 border-t border-slate-50">
                    <span>{isExpanded ? 'विवरण छुपाएं (Hide Details)' : 'विवरण देखें (View Details)'}</span>
                    <span className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
                  </button>
                )}
                {isExpanded && scheme.detailsHi && <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 leading-relaxed font-medium">{scheme.detailsHi}</div>}
                <div className="flex gap-2 pt-2">
                  <button onClick={() => playAudio(scheme.voiceDetails, scheme.titleEn)} className={`h-11 w-11 rounded-xl flex items-center justify-center text-lg transition-all border ${isSpeaking ? 'bg-blue-100 border-blue-300 text-blue-600 animate-pulse' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                    🔊
                  </button>
                  
                  {/* THE FIX: SMART BUTTON RENDERING */}
                  {(scheme.titleEn.toLowerCase().includes("guide") || scheme.youtubeLink) ? (
                    <a 
                      href={scheme.youtubeLink || `https://www.youtube.com/results?search_query=${encodeURIComponent(scheme.titleHi)}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex-1 text-white font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-sm text-sm bg-[#FF0000] hover:bg-red-700 transition-colors"
                    >
                      ▶️ वीडियो देखें (Watch Video)
                    </a>
                  ) : (
                    <button onClick={() => setActiveRpaScheme(scheme.titleEn)} className={`flex-1 text-white font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-sm text-sm ${isGreen ? 'bg-[#00B050]' : 'bg-[#FF3B30]'}`}>
                      आवेदन करें (Apply) <span className="text-lg leading-none">➔</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          <button onClick={() => setSchemes([])} className="mt-2 text-slate-400 text-[10px] font-black uppercase tracking-widest underline w-full text-center">
            शुरुआत में लौटें (Start Over)
          </button>
        </div>
      )}
      {activeRpaScheme && <RpaEngine schemeName={activeRpaScheme} profile={profile} onClose={() => setActiveRpaScheme(null)} />}
    </div>
  );
}