# Sahayak.AI - System Design Document

## Project Overview

**Project:** Sahayak.AI - Voice-First Bilingual Digital Companion  
**Target:** Amazon AI for Bharat Hackathon  
**Architecture:** Serverless, mobile-first web application with multimodal AI  
**Deployment:** Vercel Edge Network + AWS Services

---

## 1. High-Level Architecture

### System Overview

Sahayak.AI is built as a modern serverless web application optimized for mobile devices. The architecture prioritizes simplicity, reliability, and cost-effectiveness while delivering a sophisticated multimodal AI experience.

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Mobile-First)                 │
├─────────────────────────────────────────────────────────────────┤
│  Next.js 15 Progressive Web App                                │
│  ├── React 19 Components (TypeScript)                          │
│  │   ├── SarthiChat.tsx (Voice + Scheme Discovery)            │
│  │   ├── GramDrishti.tsx (Vision + Civic Reporting)           │
│  │   ├── DocuScanner.tsx (OCR + Profile Extraction)           │
│  │   └── RpaEngine.tsx (Form Automation)                      │
│  ├── Web Speech API (Hindi Voice Recognition)                  │
│  ├── Geolocation API (GPS Tracking)                            │
│  ├── File API (Camera/Document Capture)                        │
│  └── Tailwind CSS (Responsive UI)                              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API LAYER (Next.js Routes)                   │
├─────────────────────────────────────────────────────────────────┤
│  /api/get-schemes          │  /api/analyze-issue                │
│  - Gemini text generation  │  - Gemini vision analysis          │
│  - Scheme vs Guide routing │  - 3-part response structure       │
│  - JSON enforcement        │  - Severity classification         │
│                            │                                    │
│  /api/speak                │  /api/transcribe                   │
│  - AWS Polly TTS           │  - AWS Transcribe STT              │
│  - Hindi neural voice      │  - Hindi language support          │
│                            │                                    │
│  /api/scan-document        │  /api/save-ticket                  │
│  - OCR extraction          │  - DynamoDB write                  │
│  - Profile parsing         │  - Ticket ID generation            │
│                            │                                    │
│  /api/save-civic-ticket    │  /api/verify-fix                   │
│  - GPS + report storage    │  - Before/after comparison         │
│  - Ticket tracking         │  - Repair verification             │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AI/ML SERVICES LAYER                         │
├─────────────────────────────────────────────────────────────────┤
│  Google Gemini 2.5 Flash Lite                                  │
│  ├── Text Generation (Scheme Discovery)                        │
│  │   - Prompt: User profile + voice query                      │
│  │   - Output: JSON array of schemes/guides                    │
│  │   - Routing: titleEn check for "guide" keyword             │
│  ├── Vision Analysis (Civic Hazard Detection)                  │
│  │   - Input: Base64 image + detailed prompt                   │
│  │   - Output: {title, severity, description, voiceScript}    │
│  │   - Forced structure: 3-part detailed response             │
│  └── OCR Processing (Document Scanning)                        │
│      - Input: Aadhar/Ration card image                         │
│      - Output: {name, age, gender, documentType}               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AWS SERVICES LAYER                           │
├─────────────────────────────────────────────────────────────────┤
│  AWS Polly (Text-to-Speech)    │  AWS Transcribe (STT)         │
│  ├── Voice: Aditi (Hindi)      │  ├── Language: hi-IN          │
│  ├── Engine: Neural            │  ├── Real-time streaming      │
│  ├── Format: MP3               │  └── Confidence scoring       │
│  └── Dynamic prompts:          │                               │
│      - Scheme intro            │                               │
│      - Guide intro             │                               │
│      - Scheme details          │                               │
│                                │                               │
│  AWS DynamoDB (NoSQL Database)                                 │
│  ├── Table: sahayak-tickets (scheme queries)                   │
│  ├── Table: sahayak-civic-tickets (hazard reports)             │
│  ├── Partition Key: ticketId                                   │
│  ├── Sort Key: timestamp                                       │
│  └── Capacity: On-demand billing                               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│  Vercel Edge Network                                           │
│  ├── Global CDN for static assets                              │
│  ├── Edge Functions for API routes                             │
│  ├── Automatic HTTPS                                            │
│  └── Environment variable management                            │
└─────────────────────────────────────────────────────────────────┘
```

### Component Interactions

1. **User → Client:** Voice input via Web Speech API or manual typing
2. **Client → API Routes:** POST requests with user data and queries
3. **API Routes → Gemini:** Structured prompts with strict JSON enforcement
4. **API Routes → AWS:** TTS generation and database writes
5. **API Routes → Client:** JSON responses with schemes/analysis results
6. **Client → User:** Visual UI updates + audio playback via AWS Polly

---

## 2. Dynamic Routing Logic in Sarthi Chat

### The "Schemes vs Guides" Intelligence

One of Sahayak.AI's most innovative features is its ability to intelligently differentiate between government scheme queries and educational questions, providing contextually appropriate responses and UI elements.

#### 2.1 Routing Decision Flow

```
User Voice Query
       │
       ▼
Gemini API Analysis
       │
       ├─────────────────┬─────────────────┐
       ▼                 ▼                 ▼
"मुझे खेती की योजना"   "GitHub कैसे use करें"   "नमस्ते"
(Scheme Query)         (Educational Query)    (Greeting)
       │                 │                 │
       ▼                 ▼                 ▼
titleEn: "PM-KISAN"    titleEn: "Sahayak Guide"  titleEn: "Sahayak Guide"
youtubeLink: ""        youtubeLink: "https://..."  youtubeLink: "https://..."
       │                 │                 │
       ▼                 ▼                 ▼
[Apply Button] 🟢      [Watch Video] 🔴   [Watch Video] 🔴
```

#### 2.2 Technical Implementation

**Prompt Engineering (get-schemes/route.ts):**

```typescript
const prompt = `You are Sahayak.AI, an empathetic digital companion, educator, and government scheme advisor for rural India.
User Profile: Age ${age}, Gender ${gender}.
User Query: "${query}"

CRITICAL RULES:
1. IF the query is specifically about government schemes: Return 2 to 4 relevant schemes. Set "youtubeLink" to "".
2. IF the query is a general question, coding help (like GitHub), educational doubt, or greeting: You MUST act as a teacher. Return EXACTLY ONE object.
3. For educational/general queries, you MUST set "titleEn" EXACTLY to "Sahayak Guide".
4. For educational/general queries, you MUST create a YouTube search link in Hindi for the "youtubeLink" field (e.g., "https://www.youtube.com/results?search_query=github+kaise+use+kare+hindi").

Output ONLY a valid JSON array. Format exactly like this:
[
  {
    "titleHi": "<Scheme Name in Hindi> OR 'सहायक ज्ञान'",
    "titleEn": "<Scheme Name in English> OR EXACTLY 'Sahayak Guide'",
    "benefitHi": "<Short benefit> OR 'जानकारी (Information)'",
    "color": "blue",
    "voiceDetails": "CRITICAL: Write a DETAILED 3 to 4 sentence conversational Hindi script answering their query completely.",
    "detailsHi": "Write a highly detailed paragraph (5 to 7 sentences) in simple Hindi with step-by-step instructions or a deep explanation of their doubt.",
    "youtubeLink": "Leave empty for schemes. For guides, provide a YouTube search link like 'https://www.youtube.com/results?search_query=topic+in+hindi'"
  }
]`;
```

**Client-Side Routing Logic (SarthiChat.tsx):**

```typescript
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
```

**Smart Button Rendering:**

```typescript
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
```

#### 2.3 Why This Matters

This dynamic routing transforms Sahayak.AI from a simple scheme finder into a comprehensive digital companion:

- **Educational Empowerment:** Users can ask "How do I use a smartphone?" and get YouTube tutorials
- **Contextual Awareness:** The AI understands intent and provides appropriate resources
- **Seamless UX:** No separate "modes" - the interface adapts automatically
- **Voice Feedback:** Different TTS prompts reinforce the type of response received

---

## 3. Anxiety-Reducing UX Design System

### Helper Guide Texts - The "Digital Hand-Holding" Pattern

A critical insight from user research: rural users often feel anxious about breaking technology. Sahayak.AI addresses this with proactive, bilingual helper texts above every interactive element.

#### 3.1 Design Pattern

```tsx
// Universal Helper Guide Pattern
<div className="text-center mb-6">
  <p className="text-[color]-800 font-bold text-sm bg-[color]-50 inline-block px-4 py-1.5 rounded-full border border-[color]-100 shadow-sm">
    [Hindi instruction with emoji] 👇
  </p>
  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">
    [English instruction]
  </p>
</div>
```

#### 3.2 Implementation Across Modules

**Sarthi Chat (Voice Input):**
```tsx
<div className="text-center mb-3 animate-pulse">
  <p className="text-blue-800 font-bold text-sm bg-blue-50 inline-block px-4 py-1.5 rounded-full border border-blue-100 shadow-sm">
    यहाँ अपना सवाल बोलकर पूछें 👇
  </p>
  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">
    Tap the mic to ask your question
  </p>
</div>
```

**Gram-Drishti (Camera Capture):**
```tsx
<div className="text-center mb-6">
  <p className="text-indigo-800 font-bold text-sm bg-indigo-50 inline-block px-4 py-1.5 rounded-full border border-indigo-100 shadow-sm">
    टूटी सड़क या कचरे की फोटो यहाँ से खींचें 👇
  </p>
  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">
    Tap below to photograph a hazard
  </p>
</div>
```

**DocuScanner (Document Upload):**
```tsx
<div className="text-center mb-6">
  <p className="text-green-800 font-bold text-sm bg-green-50 inline-block px-4 py-1.5 rounded-full border border-green-100 shadow-sm">
    योजनाओं की जांच के लिए अपने दस्तावेज़ यहाँ अपलोड करें 👇
  </p>
  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">
    Upload documents to check eligibility
  </p>
</div>
```

#### 3.3 Visual Hierarchy Principles

1. **Hindi First:** Primary instruction in larger, bold Hindi text
2. **Color Coding:** Blue (voice), Indigo (camera), Green (documents)
3. **Emoji Anchors:** Visual cues that transcend language barriers
4. **Directional Indicators:** 👇 arrow creates clear call-to-action
5. **English Secondary:** Smaller, uppercase English for bilingual users
6. **Animated Attention:** Pulse effect on idle state to draw focus

#### 3.4 Psychological Impact

- **Reduces Hesitation:** Clear instructions eliminate "What do I do?" moments
- **Builds Confidence:** Users know exactly what will happen when they tap
- **Prevents Errors:** Proactive guidance reduces trial-and-error frustration
- **Cultural Sensitivity:** Hindi-first approach respects linguistic preferences

---

## 4. Gram-Drishti Multimodal Vision Logic

### Forcing Detailed, Empathetic AI Responses

The Gram-Drishti module's breakthrough is its ability to force Gemini Vision API to return structured, detailed, and empathetic responses instead of generic summaries.

#### 4.1 The 3-Part Response Structure

```
Gemini Vision Analysis
       │
       ▼
┌─────────────────────────────────────────┐
│  PART 1: Issue Explanation              │
│  "सड़क पर एक बड़ा और गहरा गड्ढा है..."  │
│  (Detailed description of the hazard)   │
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  PART 2: Safety Advice                  │
│  "कृपया इस क्षेत्र से सावधानी से गुजरें"│
│  (Immediate safety instructions)        │
└─────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  PART 3: Assurance                      │
│  "पंचायत को सूचित किया गया है..."      │
│  (Reassurance that action is being taken)│
└─────────────────────────────────────────┘
```

#### 4.2 Prompt Engineering Breakthrough

**The Problem:** Generic AI responses like "This is a pothole" don't build trust or provide actionable guidance.

**The Solution:** Hyper-specific prompt engineering that forces detailed, multi-part responses.

**Implementation (analyze-issue/route.ts):**

```typescript
// THE FIX: An expanded, highly specific prompt to force an empathetic, detailed response.
// THE FIX: Forcing the AI to write a long, 3-part detailed paragraph instead of a summary.
const prompt = `You are a highly observant and empathetic civic assistant for rural India. Analyze this civic hazard image in deep detail. 
You MUST return ONLY a JSON object with these exact keys. Do not use markdown backticks:
{
  "title": "A short, clear Hindi title for the issue (e.g., 'सड़क पर खतरनाक गड्ढा').",
  "severity": "'High' or 'Medium'",
  "description": "DO NOT WRITE A SHORT SUMMARY. Write a comprehensive, empathetic Hindi paragraph (at least 4 to 6 sentences). You must include: 1. A detailed explanation of EXACTLY what hazard you see in the photo and why it is dangerous. 2. Clear safety advice telling them how to stay safe right now. 3. Strong assurance that the Panchayat/Authorities have been notified and the issue is being tracked.",
  "voiceScript": "A warm, assuring conversational Hindi sentence for the audio playback."
}`;
```

#### 4.3 JSON Enforcement Strategy

**Challenge:** Gemini sometimes returns markdown-wrapped JSON that breaks parsing.

**Solution:** Aggressive regex cleanup before parsing.

```typescript
const result = await model.generateContent([
  prompt,
  { inlineData: { data: base64Data, mimeType: file.type } }
]);

// THE FIX: Strip markdown code blocks
const rawText = result.response.text()
  .replace(/```json/gi, "")
  .replace(/```/g, "")
  .trim();

return NextResponse.json({ success: true, data: JSON.parse(rawText) });
```

#### 4.4 UI Rendering of Structured Response

```tsx
<div className="bg-white rounded-[2rem] p-6 shadow-xl border border-slate-100">
  {/* Severity Badge */}
  <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest ${
    report.severity === 'High' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
  }`}>
    {report.severity} Hazard
  </span>
  
  {/* Title */}
  <h4 className="text-slate-800 font-black text-2xl leading-tight mb-4">
    {report.title}
  </h4>
  
  {/* 3-Part Description */}
  <div className="bg-slate-50 p-4 rounded-2xl text-sm text-slate-700 leading-relaxed border border-slate-100 mb-6">
    {report.description}
  </div>
  
  {/* Action Buttons */}
  <div className="flex gap-3">
    <button onClick={prepareVerifyMode}>
      🛠️ जाँच करें (Verify)
    </button>
    <button onClick={handleNotifyEscalation}>
      🚨 सूचित करें (Escalate)
    </button>
  </div>
</div>
```

#### 4.5 Why This Matters

- **Trust Building:** Detailed explanations show the AI "understands" the problem
- **Actionable Guidance:** Safety advice provides immediate value
- **Emotional Support:** Assurance reduces anxiety about civic issues
- **Voice Readability:** Structured paragraphs work well with TTS

---

## 5. Dynamic Text-to-Speech Engine

### Context-Aware Hindi Voice Prompts

Sahayak.AI's TTS system doesn't just read text—it adapts its messaging based on the type of AI response, creating a more natural and contextually appropriate user experience.

#### 5.1 TTS Decision Tree

```
AI Response Received
       │
       ▼
Response Type Analysis
       │
       ├─────────────────┬─────────────────┐
       ▼                 ▼                 ▼
Schemes Found        Educational Guide   Civic Hazard
       │                 │                 │
       ▼                 ▼                 ▼
"Aapki jankari ke    "Aapke sawal ka    "Yeh ek {severity}
anusaar, aap in      jawab yahan hai.   khatara hai..."
yojanaon ke          Dhyan se sune."    (voiceScript)
paatra hain."
```

#### 5.2 Implementation (SarthiChat.tsx)

```typescript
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
```

#### 5.3 AWS Polly Integration

**API Route (/api/speak/route.ts):**

```typescript
import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";

const pollyClient = new PollyClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
  }
});

export async function POST(request: Request) {
  const { text } = await request.json();
  
  const command = new SynthesizeSpeechCommand({
    Text: text,
    OutputFormat: "mp3",
    VoiceId: "Aditi", // Hindi neural voice
    Engine: "neural",
    LanguageCode: "hi-IN"
  });
  
  const response = await pollyClient.send(command);
  const audioStream = response.AudioStream;
  
  return new Response(audioStream, {
    headers: { "Content-Type": "audio/mpeg" }
  });
}
```

**Client-Side Playback:**

```typescript
const playAudio = async (text: string, titleEn?: string) => {
  setActiveAudio(titleEn || 'main');
  try {
    const res = await fetch("/api/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    
    if (res.ok) {
      const audio = new Audio(URL.createObjectURL(await res.blob()));
      audio.play();
      audio.onended = () => setActiveAudio(null);
    }
  } catch (err) {
    setActiveAudio(null);
  }
};
```

#### 5.4 TTS Prompt Library

| Context | Hindi Text | English Translation |
|---------|-----------|---------------------|
| Scheme Discovery | "Namaste! Aapki jankari ke anusaar, aap in yojanaon ke paatra hain." | "Hello! Based on your information, you are eligible for these schemes." |
| Educational Guide | "Namaste! Aapke sawal ka jawab yahan hai. Dhyan se sune." | "Hello! Here is the answer to your question. Listen carefully." |
| Scheme Details | `scheme.voiceDetails` (dynamic) | Varies per scheme |
| Civic Hazard | `report.voiceScript` (dynamic) | Varies per hazard |
| Listening State | "Sun raha hoon..." | "Listening..." |
| Processing | "Yojanaen khoji ja rahi hain..." | "Searching for schemes..." |

#### 5.5 Visual Feedback During TTS

```tsx
{/* Speaking indicator on scheme cards */}
<button 
  onClick={() => playAudio(scheme.voiceDetails, scheme.titleEn)} 
  className={`h-11 w-11 rounded-xl flex items-center justify-center text-lg transition-all border ${
    isSpeaking ? 'bg-blue-100 border-blue-300 text-blue-600 animate-pulse' : 'bg-slate-50 border-slate-200 text-slate-500'
  }`}
>
  🔊
</button>
```

---

## 6. Database Schema (DynamoDB)

### Serverless NoSQL Design

#### 6.1 Scheme Tickets Table

**Table Name:** `sahayak-tickets`

```json
{
  "ticketId": "SCHEME-1642248600-abc123",  // Partition Key
  "timestamp": 1642248600000,              // Sort Key
  "type": "scheme",
  "query": "मुझे खेती के लिए योजना चाहिए",
  "response": "Sahayak AI Response: PM-KISAN, Kisan Credit Card",
  "userId": "user-9876543210",
  "schemes": [
    {
      "titleHi": "प्रधानमंत्री किसान सम्मान निधि",
      "titleEn": "PM-KISAN",
      "benefitHi": "₹6000 प्रति वर्ष"
    }
  ]
}
```

**Access Patterns:**
- Get ticket by ID: `ticketId = "SCHEME-xxx"`
- Get user history: GSI on `userId` + `timestamp`
- Get recent tickets: Query by `timestamp` range

#### 6.2 Civic Tickets Table

**Table Name:** `sahayak-civic-tickets`

```json
{
  "ticketId": "CIVIC-1642248600-xyz789",   // Partition Key
  "timestamp": 1642248600000,              // Sort Key
  "lat": 28.6139,
  "lng": 77.2090,
  "report": "सड़क पर बड़ा गड्ढा है जो दुर्घटना का कारण बन सकता है। यह लगभग 2 फीट गहरा है और बारिश के पानी से भरा हुआ है। कृपया इस क्षेत्र से सावधानी से गुजरें और रात में यहाँ न रुकें। पंचायत को सूचित किया गया है और मरम्मत का काम जल्द शुरू होगा।",
  "severity": "High",
  "status": "reported",
  "title": "सड़क पर खतरनाक गड्ढा",
  "imageUrl": "s3://sahayak-images/civic-xxx.jpg"  // Optional
}
```

**Access Patterns:**
- Get ticket by ID: `ticketId = "CIVIC-xxx"`
- Get tickets by location: GSI on `lat` + `lng` (geohash)
- Get tickets by severity: GSI on `severity` + `timestamp`

#### 6.3 DynamoDB API Integration

**Save Scheme Ticket (/api/save-ticket/route.ts):**

```typescript
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
  }
});

export async function POST(request: Request) {
  const { type, query, response } = await request.json();
  
  const ticketId = `SCHEME-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  await dynamoClient.send(new PutItemCommand({
    TableName: "sahayak-tickets",
    Item: {
      ticketId: { S: ticketId },
      timestamp: { N: Date.now().toString() },
      type: { S: type },
      query: { S: query },
      response: { S: response }
    }
  }));
  
  return NextResponse.json({ success: true, ticketId });
}
```

**Save Civic Ticket (/api/save-civic-ticket/route.ts):**

```typescript
export async function POST(request: Request) {
  const { lat, lng, report } = await request.json();
  
  const ticketId = `CIVIC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  await dynamoClient.send(new PutItemCommand({
    TableName: "sahayak-civic-tickets",
    Item: {
      ticketId: { S: ticketId },
      timestamp: { N: Date.now().toString() },
      lat: { N: lat.toString() },
      lng: { N: lng.toString() },
      report: { S: report },
      status: { S: "reported" }
    }
  }));
  
  return NextResponse.json({ success: true, ticketId });
}
```

---

## 7. Strict JSON Enforcement Strategy

### Preventing UI Breakage Through Prompt Engineering

One of the most critical technical challenges in Sahayak.AI is ensuring that AI responses never break the UI. This is achieved through multiple layers of JSON enforcement.

#### 7.1 The Problem

Generative AI models like Gemini sometimes return:
- Markdown-wrapped JSON: ` ```json\n{...}\n``` `
- Malformed JSON with trailing commas
- Text explanations before/after JSON
- Inconsistent field names or types

Any of these breaks `JSON.parse()` and crashes the UI.

#### 7.2 The Solution: Multi-Layer Defense

**Layer 1: Prompt Engineering**

```typescript
const prompt = `You are Sahayak.AI...

CRITICAL RULES:
1. Output ONLY a valid JSON array.
2. Do not use markdown backticks.
3. Do not add explanations before or after the JSON.
4. Ensure all strings are properly escaped.

Output ONLY valid JSON array:
[{...}]`;
```

**Layer 2: Gemini API Configuration**

```typescript
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash-lite",
  generationConfig: { 
    responseMimeType: "application/json"  // Forces JSON output
  }
});
```

**Layer 3: Regex Cleanup**

```typescript
let rawText = result.response.text();
rawText = rawText
  .replace(/```json/gi, "")  // Remove markdown JSON blocks
  .replace(/```/g, "")       // Remove any remaining backticks
  .trim();                   // Remove whitespace

const parsedData = JSON.parse(rawText);
```

**Layer 4: Try-Catch with Fallback**

```typescript
try {
  const data = JSON.parse(rawText);
  return NextResponse.json({ success: true, schemes: data });
} catch (error) {
  console.error("JSON Parse Error:", error);
  return NextResponse.json({ 
    success: false, 
    error: "Invalid AI response format" 
  }, { status: 500 });
}
```

#### 7.3 Client-Side Error Handling

```typescript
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
      // ... success handling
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
```

#### 7.4 Type Safety with TypeScript

```typescript
type Scheme = {
  titleHi: string;
  titleEn: string;
  benefitHi: string;
  color: 'green' | 'red' | 'blue';
  voiceDetails: string;
  detailsHi?: string;
  youtubeLink?: string;
};

const [schemes, setSchemes] = useState<Scheme[]>([]);
```

---

## 8. Data Flow Architecture

### End-to-End User Journey

#### 8.1 Scheme Discovery Flow

```
User speaks query
       │
       ▼
Web Speech API (hi-IN)
       │
       ▼
Transcript displayed
       │
       ▼
User confirms/edits
       │
       ▼
POST /api/get-schemes
  ├── profile: {age, gender}
  └── voiceQuery: "मुझे खेती की योजना चाहिए"
       │
       ▼
Gemini API call
  ├── Prompt: User profile + query + routing rules
  └── Config: responseMimeType: "application/json"
       │
       ▼
JSON response
  ├── Schemes: [{titleHi, titleEn, benefitHi, ...}]
  └── OR Guides: [{titleEn: "Sahayak Guide", youtubeLink, ...}]
       │
       ▼
Regex cleanup + JSON.parse()
       │
       ▼
Client receives schemes array
       │
       ├─────────────────┬─────────────────┐
       ▼                 ▼                 ▼
isGuide check      Render cards      Save to DynamoDB
       │                 │                 │
       ▼                 ▼                 ▼
TTS intro         Apply/Video       Ticket ID generated
"Aapke sawal..."  buttons           SCHEME-xxx-yyy
```

#### 8.2 Civic Reporting Flow

```
User taps camera icon
       │
       ▼
<input type="file" capture="environment">
       │
       ▼
Image selected
       │
       ▼
Geolocation API
  ├── enableHighAccuracy: true
  └── GPS coordinates: {lat, lng}
       │
       ▼
Image preview + GPS locked
       │
       ▼
User taps "AI Scan"
       │
       ▼
POST /api/analyze-issue
  ├── FormData: image file
  ├── lat: 28.6139
  └── lng: 77.2090
       │
       ▼
Convert image to base64
       │
       ▼
Gemini Vision API call
  ├── Prompt: 3-part response structure
  ├── Image: {inlineData: {data, mimeType}}
  └── Config: responseMimeType: "application/json"
       │
       ▼
JSON response
  ├── title: "सड़क पर खतरनाक गड्ढा"
  ├── severity: "High"
  ├── description: "4-6 sentence detailed paragraph"
  └── voiceScript: "Warm assuring sentence"
       │
       ▼
Regex cleanup + JSON.parse()
       │
       ▼
POST /api/save-civic-ticket
  ├── lat, lng
  └── report: description
       │
       ▼
DynamoDB write
  └── ticketId: CIVIC-xxx-yyy
       │
       ▼
Client displays report card
  ├── Severity badge
  ├── Title
  ├── Description
  └── Action buttons (Verify/Escalate)
       │
       ▼
TTS playback (voiceScript)
```

---

## 9. Security and Privacy Design

### Data Protection Strategy

#### 9.1 API Key Management

```bash
# .env.local (never committed to git)
GEMINI_API_KEY=AIzaSy...
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-south-1
DYNAMODB_TABLE_TICKETS=sahayak-tickets
DYNAMODB_TABLE_CIVIC=sahayak-civic-tickets
```

#### 9.2 Input Sanitization

```typescript
// Prevent XSS attacks
const sanitizeInput = (input: string): string => {
  return input
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
};
```

#### 9.3 HTTPS Enforcement

- All API calls use HTTPS
- Vercel automatically provisions SSL certificates
- No sensitive data in URL parameters (POST body only)

#### 9.4 Data Minimization

- No user authentication required (reduces PII exposure)
- Profile data only stored in session state (not localStorage)
- DynamoDB tickets don't contain PII (only aggregated data)

---

## 10. Performance Optimization

### Mobile-First Performance Strategy

#### 10.1 Image Optimization

```typescript
// Compress images before upload
const compressImage = async (file: File): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const img = await createImageBitmap(file);
  
  canvas.width = Math.min(img.width, 1920);
  canvas.height = Math.min(img.height, 1080);
  
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.8);
  });
};
```

#### 10.2 Lazy Loading

```tsx
// Lazy load RPA Engine modal
const RpaEngine = dynamic(() => import('./RpaEngine'), {
  loading: () => <div>Loading...</div>,
  ssr: false
});
```

#### 10.3 Audio Caching

```typescript
// Cache TTS audio in memory
const audioCache = new Map<string, Blob>();

const playAudio = async (text: string) => {
  if (audioCache.has(text)) {
    const audio = new Audio(URL.createObjectURL(audioCache.get(text)!));
    audio.play();
    return;
  }
  
  const res = await fetch("/api/speak", {
    method: "POST",
    body: JSON.stringify({ text })
  });
  
  const blob = await res.blob();
  audioCache.set(text, blob);
  
  const audio = new Audio(URL.createObjectURL(blob));
  audio.play();
};
```

---

*This design document reflects the actual production implementation of Sahayak.AI, showcasing real-world solutions to complex UX and technical challenges in building AI-powered applications for low-literacy users.*