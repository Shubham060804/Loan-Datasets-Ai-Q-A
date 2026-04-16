# @echo off
echo.
echo ============================================================
echo Starting AI Loan Analysis Tool
echo ============================================================
echo.
echo Step 1: Make sure Ollama is running with: ollama run llama3
echo.
echo Step 2: Starting Flask Backend...
echo.
cd "d:\OpenAI API"
python api\app.py
pause
