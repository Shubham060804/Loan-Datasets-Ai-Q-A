# Quick Start Guide

## ⚡ 3-Step Startup (Run in order, in 3 separate terminals)

### Terminal 1: Start Ollama (REQUIRED FIRST)
```powershell
ollama run llama3
```
Keep this running!

### Terminal 2: Start Flask Backend
```powershell
cd "d:\OpenAI API"
& ".\.venv\Scripts\Activate.ps1"  # if using venv
pip install -r api\requirements.txt
python api\app.py
```
Wait for: "Running on http://localhost:5000"

### Terminal 3: Start React Frontend
```powershell
cd "d:\OpenAI API\frontend"
npm install
npm start
```
It will auto-open http://localhost:3000

---

## 🎯 What You'll See

1. **Modern Header** - AI Loan Analyzer with animated bot icon
2. **Tab Navigation** - "Query Data" and "Dataset Info" tabs
3. **Chat Interface** - Ask questions about your loan data
4. **Instant Results** - AI generates code and shows results

## 💡 Try These Queries

- "Count male applicants"
- "Average loan amount"
- "Approved loans by area"
- "Education level distribution"

---

## ✨ Features at a Glance

✅ Modern, responsive UI  
✅ Real-time code generation  
✅ Beautiful message thread  
✅ Dataset preview  
✅ Zero changes to existing code  
✅ Mobile-friendly design  

---

**Need help?** See README.md for detailed documentation.
