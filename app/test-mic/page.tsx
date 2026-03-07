"use client";
import { useState, useRef } from "react";

export default function TestMic() {
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder.current = new MediaRecorder(stream);
    
    mediaRecorder.current.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunks.current.push(e.data);
    };

    mediaRecorder.current.onstop = async () => {
      const audioBlob = new Blob(audioChunks.current, { type: "audio/webm" });
      audioChunks.current = []; // reset
      
      const formData = new FormData();
      formData.append("audio", audioBlob);

      setText("Sending to AWS Transcribe...");
      const res = await fetch("/api/transcribe", { method: "POST", body: formData });
      const data = await res.json();
      
      if (data.success) setText(`AI Heard: ${data.text}`);
      else setText(`Error: ${data.error}`);
    };

    audioChunks.current = [];
    mediaRecorder.current.start();
    setRecording(true);
    setText("Listening... Speak Hindi now!");
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    setRecording(false);
  };
const testBedrockBrain = async () => {
    setText("Sahayak is thinking...");
    try {
      const res = await fetch("/api/bedrock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: 40,
          gender: "Male",
          voiceInput: text // The transcribed text from your mic!
        }),
      });
      const data = await res.json();
      
      if (data.success) {
        setText(`Sahayak Says: ${data.reply}`);
        
        // INSTANTLY SPEAK IT OUT LOUD WITH POLLY!
        const speakRes = await fetch("/api/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: data.reply }),
        });
        
        if (speakRes.ok) {
          const blob = await speakRes.blob();
          const audio = new Audio(URL.createObjectURL(blob));
          audio.play();
        }
      } else {
        setText(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <div className="p-10 flex flex-col items-center">
      <h1 className="text-2xl mb-4 font-bold">Backend Voice Test</h1>
      <button 
        onMouseDown={startRecording} 
        onMouseUp={stopRecording}
        className="bg-blue-600 text-white p-6 rounded-full font-bold shadow-lg"
      >
        {recording ? "Release to Send" : "Hold to Speak"}
      </button>
      <p className="mt-6 text-xl text-gray-800 font-medium">{text}</p>
      {text && text.includes("AI Heard") && (
        <button onClick={testBedrockBrain} className="mt-4 bg-purple-600 text-white p-3 rounded-lg shadow font-bold">
          Send to Bedrock Brain
        </button>
      )}
    </div>
  );
}