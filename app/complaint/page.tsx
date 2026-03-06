"use client";
import { useState } from "react";
import { Camera, Mic, StopCircle, CheckCircle, AlertTriangle } from "lucide-react";

export default function GramDrishtiPage() {
  const [photo, setPhoto] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioSaved, setAudioSaved] = useState(false);

  // Simulating photo upload for the UI
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const imageUrl = URL.createObjectURL(e.target.files[0]);
      setPhoto(imageUrl);
    }
  };

  // Simulating Voice Recording UI toggle
  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setAudioSaved(true);
    } else {
      setIsRecording(true);
      setAudioSaved(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4">
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl max-w-md w-full border border-gray-100">
        
        {/* Header section */}
        <div className="flex items-center gap-3 mb-8 border-b pb-4">
          <div className="bg-red-100 p-3 rounded-full text-red-600">
            <AlertTriangle size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-800">ग्राम-दृष्टि</h1>
            <p className="text-sm text-gray-500 font-medium">(Voice Complaint Registration)</p>
          </div>
        </div>

        <p className="text-center text-gray-600 mb-6 font-medium">
          समस्या का फोटो लें और अपनी आवाज में बताएं।
          <br/> <span className="text-xs">(Take a photo and speak your problem)</span>
        </p>

        {/* Action Grid */}
        <div className="space-y-6">
          
          {/* 1. PHOTO SECTION */}
          <div className="relative">
            {photo ? (
              <div className="relative rounded-2xl overflow-hidden border-4 border-blue-100 shadow-sm">
                <img src={photo} alt="Complaint preview" className="w-full h-48 object-cover" />
                <button onClick={() => setPhoto(null)} className="absolute top-2 right-2 bg-white/90 p-2 rounded-full text-red-500 shadow-md font-bold text-xs">
                  X
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 bg-blue-50 hover:bg-blue-100 border-2 border-dashed border-blue-300 rounded-2xl cursor-pointer transition-colors group">
                <div className="bg-blue-200 text-blue-700 p-4 rounded-full mb-3 group-hover:scale-110 transition-transform">
                  <Camera size={40} />
                </div>
                <span className="text-blue-800 font-bold text-lg">फोटो खींचें (Take Photo)</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoUpload} />
              </label>
            )}
          </div>

          {/* 2. VOICE RECORDING SECTION */}
          <div className={`flex flex-col items-center justify-center w-full p-6 border-2 rounded-2xl transition-all ${isRecording ? 'border-red-400 bg-red-50' : audioSaved ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
            <button 
              onClick={toggleRecording}
              className={`p-6 rounded-full shadow-lg mb-4 transition-all transform ${isRecording ? 'bg-red-500 text-white animate-pulse scale-110' : audioSaved ? 'bg-green-500 text-white' : 'bg-gray-800 text-white hover:scale-105'}`}
            >
              {isRecording ? <StopCircle size={48} /> : audioSaved ? <CheckCircle size={48} /> : <Mic size={48} />}
            </button>
            
            <span className={`font-bold text-lg ${isRecording ? 'text-red-600' : audioSaved ? 'text-green-700' : 'text-gray-700'}`}>
              {isRecording ? "रिकॉर्ड हो रहा है... (Recording...)" : audioSaved ? "आवाज़ दर्ज हो गई (Voice Saved)" : "बोलने के लिए दबाएं (Tap to Speak)"}
            </span>
          </div>

          {/* 3. SUBMIT BUTTON */}
          <button 
            disabled={!photo || (!isRecording && !audioSaved)}
            className={`w-full py-4 rounded-2xl font-extrabold text-lg shadow-md transition-all flex items-center justify-center gap-2 ${
              photo && audioSaved 
                ? "bg-green-600 hover:bg-green-700 text-white hover:shadow-lg transform hover:-translate-y-1" 
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            <CheckCircle size={24} />
            शिकायत दर्ज करें (Submit)
          </button>
          
        </div>
      </div>
    </main>
  );
}