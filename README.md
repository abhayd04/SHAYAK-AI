# 🌾 Sahayak.AI (आपका डिजिटल साथी)
🚀 **[CLICK HERE TO VIEW LIVE DEMO](https://shayak-ai.vercel.app/)** 🚀
**A Voice-First, Multimodal Digital Companion for Rural India.**

Built to bridge the digital divide, Sahayak.AI empowers rural citizens to discover government schemes, verify eligibility via document scanning, and report local civic hazards—all through a natural, bilingual (Hindi/English) voice interface.

---

## 🚀 The Problem We Are Solving
Millions of citizens in rural India miss out on government benefits due to complex UI, language barriers, and literacy challenges. Furthermore, reporting local infrastructure issues (like broken water pipes or damaged roads) to authorities is a tedious process. 

Sahayak.AI removes the keyboard entirely. We use advanced generative AI and multimodal vision to make accessing government services as easy as talking to a friend.

---

## ✨ Key Features

### 🎙️ 1. Jan-Sathi (Voice Engine)
* **Zero-UI Interaction:** Users tap a single microphone button and speak their query in Hindi or English (e.g., "I am a 40-year-old farmer, what schemes are for me?").
* **Smart Scheme Discovery:** The AI processes the audio, identifies the user's demographic, and dynamically retrieves relevant government schemes.
* **Dynamic Routing:** Automatically differentiates between actionable scheme inquiries and educational queries (providing relevant YouTube guides).

### 📸 2. Gram-Drishti (Multimodal Vision)
* **Document Verification:** Users can upload or snap a photo of their Aadhar or Ration card. The AI acts as a strict security guard, rejecting invalid images (selfies, random objects) and extracting verified demographic data (Age, Gender) to check scheme eligibility.
* **Civic Hazard Reporting:** Users can take photos of broken infrastructure. The AI analyzes the severity, provides immediate safety assurance in Hindi, and logs a verified GPS-tagged ticket.

### 📋 3. Automated Reporting & History
* **Cloud Database:** All interactions and hazard reports are cleanly logged in AWS DynamoDB.
* **Indestructible Sorting:** A resilient frontend ensures the newest reports are always pinned to the top, regardless of data formatting.
* **Direct Escalation:** Generates one-click email templates to instantly notify local authorities (e.g., DM Office) about unresolved hazards.

---

## 🛠️ Architecture & Tech Stack (Powered by AWS)

We heavily leveraged the AWS Cloud ecosystem to ensure Sahayak.AI is highly scalable, incredibly fast, and capable of real-time multimodal processing.

| Technology | Purpose in Sahayak.AI |
| :--- | :--- |
| **Amazon DynamoDB** | Ultra-fast, serverless NoSQL database used to log all civic hazard reports and user queries in real-time. |
| **Amazon S3** | Secure cloud storage bucket used to handle the temporary processing of uploaded audio and document image files. |
| **Amazon Polly** | Advanced Text-to-Speech (TTS) engine powering our rural voice responses, generating lifelike Hindi audio streams instantly. |
| **Amazon Transcribe** | Core audio-processing logic to convert rural voice inputs (Hindi/English) into highly accurate text for the AI to process. |
| **Google Gemini 2.5 Flash** | The core LLM engine providing strict JSON-enforced logic, scheme discovery, and document validation via Gemini Vision. |
| **Next.js 14 & Vercel** | Full-stack edge routing and CI/CD deployment for zero-latency user experiences. |
| **Tailwind CSS** | Responsive, accessible, and bilingual UI design. |

---

## 💻 How to Run Locally

1. **Clone the repository:**
   \`\`\`bash
   git clone https://github.com/your-username/sahayak-app.git
   cd sahayak-app
   \`\`\`

2. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up Environment Variables:**
   Create a \`.env.local\` file in the root directory and add your keys:
   \`\`\`env
   GEMINI_API_KEY=your_google_api_key
   AWS_ACCESS_KEY_ID=your_aws_key
   AWS_SECRET_ACCESS_KEY=your_aws_secret
   AWS_REGION=your_aws_region
   \`\`\`

4. **Start the development server:**
   \`\`\`bash
   npm run dev
   \`\`\`
   Open [http://localhost:3000](http://localhost:3000) to view the app.

---
*Built with ❤️ for India during the Hackathon.*