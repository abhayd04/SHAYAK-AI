"use client";
import { useState, useEffect } from "react";
import { Tractor, HeartPulse, Home, Volume2, ArrowRightCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [activeSpeech, setActiveSpeech] = useState<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Mock Data (Abhay backend se baad mein asli data layega!)
  const userProfile = { name: "समर्थ शर्मा", age: 40, occupation: "किसान" };
  const eligibleSchemes = [
    {
      id: "kisan",
      title: "PM Kisan Samman Nidhi",
      hindiTitle: "पीएम किसान सम्मान निधि",
      benefit: "₹6,000 / वर्ष",
      icon: <Tractor size={48} />,
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      buttonColor: "bg-green-600 hover:bg-green-700",
      voiceText: "आपको पीएम किसान सम्मान निधि के तहत हर साल 6 हजार रुपये मिल सकते हैं।"
    },
    {
      id: "ayushman",
      title: "Ayushman Bharat",
      hindiTitle: "आयुष्मान भारत योजना",
      benefit: "₹5 लाख तक मुफ्त इलाज",
      icon: <HeartPulse size={48} />,
      color: "text-red-500",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      buttonColor: "bg-red-500 hover:bg-red-600",
      voiceText: "आयुष्मान भारत योजना से आपको 5 लाख रुपये तक का मुफ्त इलाज मिल सकता है।"
    },
    {
      id: "awas",
      title: "PM Awas Yojana",
      hindiTitle: "पीएम आवास योजना",
      benefit: "पक्का घर बनाने हेतु मदद",
      icon: <Home size={48} />,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      buttonColor: "bg-blue-600 hover:bg-blue-700",
      voiceText: "पीएम आवास योजना के तहत आपको पक्का घर बनाने के लिए आर्थिक मदद मिल सकती है।"
    }
  ];

  // Sarthi Voice Assistant
  const speakOutLoud = async (hindiText: string) => {
    if (activeSpeech) activeSpeech.pause();
    setIsPlaying(true);
    try {
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: hindiText }),
      });
      if (!res.ok) throw new Error("Voice failed");
      const blob = await res.blob();
      const audio = new Audio(URL.createObjectURL(blob));
      setActiveSpeech(audio);
      audio.onended = () => setIsPlaying(false);
      audio.play();
    } catch (err) {
      console.error(err);
      setIsPlaying(false);
    }
  };

  // Welcome audio jab page open ho
  useEffect(() => {
    // Timeout isliye taaki page load hone ke baad aaram se aawaz aaye
    setTimeout(() => {
      speakOutLoud("बधाई हो! आपकी जानकारी के अनुसार आप इन 3 योजनाओं के लिए पात्र हैं।");
    }, 1000);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4 pb-24">
      <div className="max-w-md w-full">
        
        {/* User Profile Header */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-extrabold text-gray-800">{userProfile.name}</h1>
            <p className="text-sm text-gray-500 font-medium">उम्र: {userProfile.age} | पेशा: {userProfile.occupation}</p>
          </div>
          <div className="bg-green-100 text-green-700 font-bold px-3 py-1 rounded-full text-sm">
            ✓ Verified
          </div>
        </div>

        {/* Big Audio Guide Button */}
        <button 
          onClick={() => speakOutLoud("आपके लिए पीएम किसान, आयुष्मान भारत, और आवास योजना उपलब्ध हैं। किसी भी योजना पर दबाकर आवेदन करें।")}
          className={`w-full mb-6 p-4 rounded-2xl font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
            isPlaying ? "bg-blue-600 text-white animate-pulse" : "bg-blue-100 text-blue-800 hover:bg-blue-200"
          }`}
        >
          <Volume2 size={28} />
          {isPlaying ? "बोल रहा है..." : "योजनाएं सुनें (Listen to Schemes)"}
        </button>

        <h2 className="text-lg font-bold text-gray-700 mb-4 px-2">आपकी पात्र योजनाएं (Eligible Schemes)</h2>

        {/* Schemes List */}
        <div className="space-y-4">
          {eligibleSchemes.map((scheme) => (
            <div key={scheme.id} className={`bg-white border-2 ${scheme.borderColor} rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow`}>
              
              <div className={`p-5 flex gap-4 items-center ${scheme.bgColor}`}>
                <div className={`p-3 rounded-2xl bg-white shadow-sm ${scheme.color}`}>
                  {scheme.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{scheme.hindiTitle}</h3>
                  <p className="text-sm text-gray-600 font-medium mb-1">{scheme.title}</p>
                  <div className="inline-block bg-white px-3 py-1 rounded-full text-sm font-extrabold text-gray-800 shadow-sm border border-gray-100">
                    🎁 {scheme.benefit}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-white flex gap-2">
                <button 
                  onClick={() => speakOutLoud(scheme.voiceText)}
                  className="p-3 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                  aria-label="Listen to scheme details"
                >
                  <Volume2 size={24} />
                </button>
                <button 
                  onClick={() => router.push('/apply')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-lg shadow-sm transition-transform hover:-translate-y-1 ${scheme.buttonColor}`}
                >
                  आवेदन करें (Apply) <ArrowRightCircle size={24} />
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </main>
  );
}