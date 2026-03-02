"use client";
import { useState } from "react";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string[] | null>(null);

  // Upgraded function to safely handle backend errors
  const playAudio = async (text: string) => {
    try {
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      
      // If the backend fails, read the actual error message and show an alert
      if (!res.ok) {
        const errorData = await res.json();
        console.error("Backend Polly Error:", errorData);
        alert(`AWS Voice Error: ${errorData.error}`);
        return; // Stop running so we don't crash!
      }
      
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.play();
    } catch (err) {
      console.error("Audio playback error:", err);
    }
  };

  // ... Keep the playAudio function exact same as before ...

  // Update the state to hold the new analysis data
  const [analysis, setAnalysis] = useState<{ age: number, gender: string, schemes: string[] } | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setLoading(true);
    setResult(null);
    setAnalysis(null);
    
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/scan-document", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      
      if (data.success) {
        setResult(data.data);
        setAnalysis(data.analysis);
        
        // Announce the scheme dynamically!
        playAudio(`बधाई हो! आपका आधार कार्ड स्कैन हो गया है। आप ${data.analysis.schemes.length} सरकारी योजनाओं के लिए पात्र हैं।`);
      } else {
        alert("Error: " + data.error);
        playAudio("क्षमा करें, कार्ड स्कैन करने में समस्या आई।"); 
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center text-blue-600">Sahayak.AI</h1>
        <p className="text-gray-600 mb-6 text-center text-sm">Docu-Match Eligibility Scanner</p>
        
        <div className="flex items-center justify-center w-full mb-6">
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-blue-400 rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <p className="text-sm text-blue-600 font-semibold">{loading ? "Analyzing Document & Eligibility..." : "Upload Aadhar / Ration Card"}</p>
            </div>
            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} disabled={loading} />
          </label>
        </div>

        {analysis && (
          <div className="bg-green-50 p-4 rounded-lg mb-4 border border-green-200">
            <h3 className="font-bold text-green-800 mb-2">🎉 Eligible Schemes Found!</h3>
            <p className="text-xs text-green-700 mb-2">Based on extracted profile (Age: {analysis.age}, {analysis.gender})</p>
            <ul className="text-sm text-gray-800 space-y-2">
              {analysis.schemes.map((scheme, idx) => (
                <li key={idx} className="bg-white px-3 py-2 rounded-md border border-green-300 shadow-sm font-medium text-green-900">
                  ✅ {scheme}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result && (
          <div className="bg-gray-100 p-4 rounded-lg mt-4">
            <h3 className="font-semibold text-gray-700 mb-2 text-xs uppercase">Raw Extracted Text:</h3>
            <ul className="text-xs text-gray-500 space-y-1 h-32 overflow-y-auto">
              {result.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}