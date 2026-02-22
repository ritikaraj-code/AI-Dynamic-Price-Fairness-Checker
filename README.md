# ⚡ PriceTruth – AI Price Intelligence

Detect inflated prices on Amazon, Flipkart, hotels, and flights using Claude AI.

---

## 🚀 Quick Start (3 steps)

### 1. Install dependencies
```bash
cd price-truth
npm run install:all
```

### 3. Run the app
Open **two terminal windows**:

**Terminal 1 – Backend:**
```bash
cd price-truth/server
npm install
npm start
# ✅ Server running on http://localhost:3001
```

**Terminal 2 – Frontend:**
```bash
cd price-truth/client
npm install
npm start
# Opens http://localhost:3000 in your browser
```

---

## 📁 Project Structure
```
price-truth/
├── package.json          ← root scripts
├── server/
│   ├── index.js          ← Express API server
│   ├── package.json
│   └── .env.example      ← copy to .env and add your key
└── client/
    ├── src/
    │   ├── App.js         ← React frontend
    │   └── index.js
    └── public/
        └── index.html
```

---

## 🛠 How It Works

1. **Frontend** (React, port 3000) — user pastes listing details
2. **Backend** (Express, port 3001) — receives request, calls Anthropic API securely
4. **Frontend** — renders results with charts and visual indicators

The `"proxy": "http://localhost:3001"` in `client/package.json` routes `/api/*` calls to the backend automatically — so your API key stays safely on the server.

---

## ✅ Requirements
- Node.js 18+

---

## 💡 Usage Tips
- Paste full listing text with as much context as possible
- Include original/usual price for better inflation detection
- Mention dates/seasons for hotels and flights
- Press **Ctrl+Enter** to analyze quickly
