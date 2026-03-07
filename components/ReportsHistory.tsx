"use client";
import { useState, useEffect, useRef } from "react";

type Ticket = { 
  ticketId: string; 
  createdAt: string; 
  type?: string; 
  status?: string; 
  report?: string; 
  location?: { lat: number; lng: number }; 
  conversation?: { query: string; response: string }; 
};

export default function ReportsHistory() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'civic' | 'schemes'>('civic');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [verificationResults, setVerificationResults] = useState<Record<string, any>>({});

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/get-tickets", { cache: 'no-store' });
        const data = await res.json();
        
        if (data.success && data.tickets) { 
          // THE NUCLEAR SORTING OPTION
          let sortedData = [...data.tickets].sort((a: Ticket, b: Ticket) => {
            let timeA = new Date(a.createdAt || 0).getTime();
            let timeB = new Date(b.createdAt || 0).getTime();
            
            // If the date is totally broken string, treat it as 0
            if (isNaN(timeA)) timeA = 0;
            if (isNaN(timeB)) timeB = 0;
            
            return timeB - timeA;
          });

          // EMERGENCY FALLBACK: If all dates failed to parse, just flip the array 
          // because DynamoDB usually returns newer items near the end.
          if (sortedData.length > 0 && isNaN(new Date(sortedData[0].createdAt).getTime())) {
            sortedData = [...data.tickets].reverse();
          }

          setTickets(sortedData); 
        }
      } catch (err) { console.error(err); } 
      finally { setLoading(false); }
    };
    fetchTickets();
  }, []);

  const civicTickets = tickets.filter(t => !!t.report);
  const schemeTickets = tickets.filter(t => !!t.conversation);
  
  let displayTickets = activeCategory === 'civic' ? civicTickets : schemeTickets;
  
  // Secondary sort for the UI
  displayTickets = [...displayTickets].sort((a, b) => {
    const aStatus = a.status || "";
    const bStatus = b.status || "";
    const aResolved = aStatus.includes('Resolved');
    const bResolved = bStatus.includes('Resolved');
    
    // 1. Keep resolved items at the absolute bottom
    if (aResolved && !bResolved) return 1;
    if (!aResolved && bResolved) return -1;
    
    // 2. Normal time sort
    let timeA = new Date(a.createdAt || 0).getTime();
    let timeB = new Date(b.createdAt || 0).getTime();
    if (isNaN(timeA)) timeA = 0;
    if (isNaN(timeB)) timeB = 0;
    
    // 3. If times are identical or broken, just leave their relative order
    if (timeA === timeB) return 0;
    
    return timeB - timeA;
  });

  const triggerCamera = (ticketId: string) => {
    setActiveTicketId(ticketId);
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleCameraCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeTicketId) { setActiveTicketId(null); return; }
    const formData = new FormData(); formData.append("image", file);

    try {
      const res = await fetch("/api/verify-fix", { method: "POST", body: formData });
      const json = await res.json();
      if (json.success) {
        setVerificationResults(prev => ({ ...prev, [activeTicketId]: json.data }));
        if (json.data.isFixed) {
          try {
            await fetch("/api/update-ticket-status", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ticketId: activeTicketId, status: "Resolved - Verified by AI" })
            });
            setTickets(prev => prev.map(t => t.ticketId === activeTicketId ? { ...t, status: "Resolved - Verified by AI" } : t));
          } catch (dbErr) { console.error("Failed DB update", dbErr); }
        }
        const speakRes = await fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: json.data.voiceScript }) });
        if (speakRes.ok) {
          const audio = new Audio(URL.createObjectURL(await speakRes.blob())); audio.play();
        }
      }
    } catch (err) { console.error(err); } 
    finally { setActiveTicketId(null); if (fileInputRef.current) fileInputRef.current.value = ''; }
  };

  const handleNotify = (ticket: Ticket) => {
    const subject = encodeURIComponent(`URGENT ESCALATION: Ticket #${ticket.ticketId}`);
    const body = encodeURIComponent(`Respected Authority,\nA civic hazard remains unresolved.\nTicket ID: ${ticket.ticketId}\nLocation: Lat ${ticket.location?.lat}, Lng ${ticket.location?.lng}\nDescription:\n${ticket.report}\nPlease take immediate action.\nRegards,\nSahayak.AI`);
    window.location.href = `mailto:dm-office@gov.in?subject=${subject}&body=${body}`;
  };

  return (
    <div className="w-full flex flex-col gap-6 pb-12 font-sans">
      <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleCameraCapture} />

      <div className="bg-[#2D3A8C] rounded-b-[2.5rem] p-8 pt-6 text-white shadow-xl relative overflow-hidden -mt-4">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
        <h2 className="text-3xl font-black tracking-tight mb-1">मेरी रिपोर्ट्स</h2>
        <p className="text-blue-200 text-xs font-bold uppercase tracking-widest">My Reports & History</p>
      </div>

      <div className="px-4 -mt-10 relative z-10 w-full">
        <div className="bg-white p-1.5 rounded-2xl shadow-md border border-slate-100 flex w-full mb-6">
          <button onClick={() => setActiveCategory('civic')} className={`flex-1 py-2 rounded-xl text-center transition-all ${activeCategory === 'civic' ? 'bg-[#2D3A8C] text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}>
            <span className="text-xs font-black block leading-tight">📸 नागरिक समस्याएं</span>
            <span className="text-[9px] font-bold uppercase block opacity-70">Civic Hazards</span>
          </button>
          <button onClick={() => setActiveCategory('schemes')} className={`flex-1 py-2 rounded-xl text-center transition-all ${activeCategory === 'schemes' ? 'bg-[#2D3A8C] text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}>
            <span className="text-xs font-black block leading-tight">🎙️ योजना पूछताछ</span>
            <span className="text-[9px] font-bold uppercase block opacity-70">Scheme Inquiries</span>
          </button>
        </div>

        <div className="flex flex-col gap-5">
          {loading ? (
            <div className="text-center p-10 text-slate-400 font-bold animate-pulse">
              <span className="text-3xl block mb-2">🔄</span> सर्वर से जुड़ रहे हैं (Syncing...)
            </div>
          ) : displayTickets.length === 0 ? (
            <div className="bg-white p-10 rounded-3xl border border-slate-100 text-center shadow-sm">
              <span className="text-5xl mb-4 block opacity-50">📭</span>
              <h3 className="text-slate-700 font-bold text-lg">कोई रिकॉर्ड नहीं (No records)</h3>
            </div>
          ) : (
            displayTickets.map((ticket, index) => {
              // Graceful fallback if date is broken so the UI doesn't crash
              let dateString = "Recent";
              try {
                const parsedDate = new Date(ticket.createdAt);
                if (!isNaN(parsedDate.getTime())) {
                  dateString = parsedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
                }
              } catch (e) {}
              
              if (activeCategory === 'schemes') {
                return (
                  <div key={index} className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500"></div>
                    <div className="flex justify-between items-start mb-3 pl-2">
                      <span className="bg-blue-50 text-blue-600 text-[10px] font-black px-3 py-1.5 rounded-md uppercase tracking-wider">पूछताछ (Query)</span>
                      <span className="text-slate-400 text-xs font-bold">{dateString}</span>
                    </div>
                    <div className="pl-2 flex flex-col gap-3">
                      <div className="bg-slate-50 p-3 rounded-xl rounded-tr-sm text-sm text-slate-600 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">आपने पूछा (You asked):</span>
                        "{ticket.conversation?.query}"
                      </div>
                      <div className="bg-blue-50/50 p-3 rounded-xl rounded-tl-sm text-sm text-slate-800 border border-blue-100 shadow-inner">
                         <span className="text-[10px] font-bold text-blue-400 uppercase block mb-1">Sahayak AI:</span>
                        {ticket.conversation?.response}
                      </div>
                    </div>
                  </div>
                );
              }

              const verifyData = verificationResults[ticket.ticketId];
              const isCurrentlyVerifying = activeTicketId === ticket.ticketId;
              const isResolved = (ticket.status || '').includes('Resolved');

              return (
                <div key={index} className={`bg-white rounded-[1.5rem] p-5 shadow-sm border relative overflow-hidden transition-all ${isResolved ? 'border-green-100 bg-green-50/20' : 'border-slate-100'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <span className={`text-[10px] font-black px-3 py-1.5 rounded-md uppercase tracking-wider border ${isResolved ? 'bg-green-50 text-green-600 border-green-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                      {ticket.status === 'Pending Review' ? 'लंबित (Action Required)' : (ticket.status || 'Active')}
                    </span>
                    <span className="text-slate-400 text-xs font-bold">{dateString}</span>
                  </div>

                  <h4 className="text-slate-800 font-extrabold text-lg leading-tight mb-2">
                    बुनियादी ढांचे की समस्या <span className="block text-xs text-slate-400 uppercase">(Hazard Reported)</span>
                  </h4>
                  
                  {ticket.location && (
                    <p className="text-slate-500 text-xs flex items-center gap-1.5 mb-4">
                      <span className="text-slate-300">📍</span> {ticket.location.lat.toFixed(4)}, {ticket.location.lng.toFixed(4)}
                    </p>
                  )}

                  <div className="bg-slate-50 p-3 rounded-xl text-sm text-slate-700 leading-relaxed border border-slate-100 mb-5 whitespace-pre-wrap">
                    {ticket.report}
                  </div>

                  {isResolved ? (
                    <div className="mt-2 p-3 rounded-xl border bg-green-50 border-green-200 flex items-center gap-3">
                       <span className="text-2xl">✅</span>
                       <div>
                         <span className="font-black text-green-800 text-sm block">समस्या हल हो गई (Issue Resolved)</span>
                         <span className="text-xs font-medium text-green-700">Verified permanently by AI</span>
                       </div>
                    </div>
                  ) : verifyData ? (
                    <div className={`mt-2 p-4 rounded-xl border ${verifyData.isFixed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                       <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{verifyData.isFixed ? '✅' : '❌'}</span>
                          <span className={`font-black ${verifyData.isFixed ? 'text-green-800' : 'text-red-800'}`}>{verifyData.statusTitle}</span>
                       </div>
                       <p className={`text-sm font-medium ${verifyData.isFixed ? 'text-green-700' : 'text-red-700'}`}>{verifyData.description}</p>
                    </div>
                  ) : (
                    <div className="flex gap-3 mt-2">
                       <button onClick={() => triggerCamera(ticket.ticketId)} disabled={isCurrentlyVerifying} className={`flex-1 bg-white border-2 border-slate-200 text-slate-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors text-xs ${isCurrentlyVerifying ? 'opacity-70' : 'hover:border-blue-300 hover:text-blue-700'}`}>
                         {isCurrentlyVerifying ? <span className="animate-spin text-lg">⚙️</span> : <span className="text-lg">📷</span>}
                         {isCurrentlyVerifying ? "ANALYZING..." : "जाँच करें (VERIFY FIX)"}
                       </button>
                       <button onClick={() => handleNotify(ticket)} className="flex-1 bg-[#FF5252] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md hover:bg-red-600 transition-all text-xs">
                         <span className="text-lg">✉️</span> सूचित करें (NOTIFY)
                       </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}