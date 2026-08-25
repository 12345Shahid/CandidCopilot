# CandidCopilot (AI Medical Coding Assistant)

An autonomous, AI-powered medical coding platform for healthcare providers. It takes clinical encounter notes, analyzes them using Google's Gemini 2.0 Flash AI, extracts relevant patient data, matches findings against strict insurance rules, and suggests optimized ICD-10 billing codes.

## 🎯 Purpose
To streamline the medical billing process by reducing manual chart reviews. CandidCopilot flags incomplete clinical documentation before it goes to billers, minimizing denied claims and saving providers hours of administrative work.

## 📸 Architecture & Workflow

```mermaid
flowchart TD
    D[Provider] -->|Upload/Paste Notes| UI[Next.js Frontend]
    UI -->|POST /analyze| API[API Route]
    
    subgraph Analysis Pipeline
        API -->|Prompt 1: Extraction| LLM[Gemini 2.0 Flash]
        LLM -->|Patient Info| API
        API -->|Fetch Rules| DB[(Supabase)]
        API -->|Prompt 2: ICD-10 Coding| LLM
        LLM -->|Codes & Confidence| API
    end
    
    API -->|Save Encounter| DB
    DB -->|Trigger UI Update| UI
    UI -->|Review & Approve| B[Biller / Admin]
```

## ✨ Features
*   **Gemini AI Analysis:** Uses Gemini 2.0 Flash to extract data and suggest billing codes.
*   **Insurance Rule Cross-Referencing:** Validates suggested codes against a database of insurance billing rules to ensure compliance.
*   **Confidence Scoring:** The AI assigns a confidence score; low scores are automatically marked as "Flagged" for human review.
*   **Drag-and-Drop UI:** Providers can easily drag `.txt` or `.md` files directly into the dashboard.
*   **Clinical Dashboard:** A clean, metric-driven interface (built with TailwindCSS v4 and shadcn/ui) to track Pending, Coded, and Flagged encounters.

## 🛠️ Tech Stack
*   **Framework:** Next.js 16 (App Router)
*   **UI/Styling:** React 19, TailwindCSS v4, shadcn/ui
*   **AI Engine:** Google Gemini SDK (`@google/generative-ai`)
*   **Database (Prod):** Supabase (PostgreSQL)
*   **Database (Dev):** Prisma ORM with local SQLite

## ⚙️ Setup & Installation

### Prerequisites
*   Node.js (v18+)
*   A [Google Gemini API Key](https://aistudio.google.com/)
*   A [Supabase](https://supabase.com/) project

### 1. Clone the repository
```bash
git clone https://github.com/12345Shahid/CandidCopilot.git
cd CandidCopilot
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local` and configure it:
```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API Key. |
| `DATABASE_URL` | Local SQLite path (`file:./prisma/dev.db`) or Postgres URL. |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Your Supabase public Anon key. |

### 4. Database Setup
Ensure your Supabase project is configured with the schema provided in `SQL/01_medical_setup.sql`. For local development, Prisma handles the SQLite database automatically.

```bash
npx prisma generate
npx prisma db push
```

### 5. Run the Application
```bash
npm run dev
```
Open `http://localhost:3000` to access the Provider Dashboard.

## 🧪 Testing
Run the linter to verify code formatting and standards:
```bash
npm run lint
```
*Note: End-to-end testing is currently performed manually via the UI. Ensure your `GEMINI_API_KEY` is set to test the analysis pipeline.*

## ⚠️ Known Limitations
*   **Authentication:** Currently, there is no multi-provider login or auth guard on the dashboard.
*   **PDF Support:** The drag-and-drop feature currently only accepts plain text (`.txt`, `.md`). PDF OCR extraction is planned for a future release.
*   **API Costs:** Each encounter analysis triggers two calls to the Gemini API.

## 🔮 Future Improvements
*   [ ] Integrate NextAuth / Supabase Auth for secure provider logins.
*   [ ] Add PDF parsing support for scanned medical records.
*   [ ] Build an export module to push approved ICD-10 codes directly into standard EHR software (e.g., Epic, Cerner).

---
*Created by [Shahid](https://github.com/12345Shahid)*
