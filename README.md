# ResumeCraft AI - Professional Resume Generator

A full-stack, AI-powered resume builder with real-time preview, ATS scoring, version control, and embedded SQL database persistence.

---

## 🚀 Running Locally in VS Code

You can run this project locally on your machine with **zero external database setup** (PostgreSQL/Docker not required).

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18+ or 20+ recommended)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- VS Code (or any code editor)

---

### Step 1: Open the Project in VS Code
Open the project directory in VS Code:
```bash
code .
```

### Step 2: Install Dependencies
Open a terminal in VS Code (`Ctrl + ~` or `Cmd + ~`) and run:
```bash
npm install
```

### Step 3: (Optional) Set up Environment Variables
Create a `.env` file in the root folder (or copy from `.env.example`):
```bash
cp .env.example .env
```
*(Optional)* Add your Gemini API key to enable live AI resume generation:
```env
GEMINI_API_KEY="your-gemini-api-key-here"
```
> **Note**: Even without a Gemini API key, the application will boot and run smoothly using its built-in rule-based generators.

### Step 4: Start the Application
Run the development command:
```bash
npm run dev
```

### Step 5: Open in Your Browser
Open your browser and navigate to:
```
http://localhost:3000
```

---

## 🗄️ Local Database (AlaSQL)
- When running in VS Code without PostgreSQL configured, the app automatically runs on **AlaSQL** (an in-process, zero-config SQL database).
- All user registrations, logins, saved resumes, and version histories are automatically stored and persisted to `./data/resumecraft_alasql.json`.
- Pre-seeded Demo Accounts available out of the box:
  - **Candidate Demo**: `alex@example.com` / `password123`
  - **Administrator Demo**: `admin@resumecraft.ai` / `admin123`
- Or simply register a new account with your own email and username!

---

## 🛠️ Available Scripts

- `npm run dev` - Starts the full-stack server (Express + Vite frontend) on port 3000
- `npm run build` - Builds production bundle with Vite
- `npm run lint` - Validates TypeScript types and syntax
