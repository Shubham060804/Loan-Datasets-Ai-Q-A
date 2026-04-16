from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
import pandas as pd
import os
import sys

app = Flask(__name__)
CORS(app)

# 🔗 Connect to Ollama
client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="ollama"
)

# 📂 Load dataset
DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'loan_dataset.csv')

try:
    df = pd.read_csv(DATA_PATH)
    print(f"✅ Dataset loaded from: {DATA_PATH}")
except FileNotFoundError:
    print(f"❌ Error: Dataset not found at {DATA_PATH}")
    print(f"Current directory: {os.getcwd()}")
    sys.exit(1)
except Exception as e:
    print(f"❌ Error loading dataset: {e}")
    sys.exit(1)

# ============================================================
# 📊 Dataset summary
def create_data_summary(df):
    summary = f"The dataset has {df.shape[0]} rows and {df.shape[1]} columns.\n"
    summary += "Columns:\n"
    for col in df.columns:
        summary += f"- {col} (type: {df[col].dtype})\n"
    return summary

# ============================================================
# 🤖 Generate Pandas code using AI
def generate_code(user_query, df):
    data_context = create_data_summary(df)

    prompt = f"""
You are a Python data analyst.

Dataset summary:
{data_context}

User question:
{user_query}

IMPORTANT:
- Generate ONLY Python Pandas code
- Store final answer in a variable called result
- Do NOT print anything
- Do NOT explain anything
- Assume dataframe name is df

Example:
result = df['Gender'].value_counts()['Male']
"""

    response = client.chat.completions.create(
        model="llama3",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )

    return response.choices[0].message.content

# ============================================================
# ⚙️ Execute generated code safely
def execute_code(code, df):
    local_vars = {"df": df}

    try:
        exec(code, {}, local_vars)
        result = local_vars.get("result", "No result returned.")
        
        # Convert pandas objects to JSON-serializable format
        if isinstance(result, pd.Series):
            return result.to_dict()
        elif isinstance(result, pd.DataFrame):
            return result.to_dict(orient='records')
        else:
            return result
    except Exception as e:
        return f"Error executing code: {e}"

# ============================================================
# 🤖 MAIN AI AGENT
def ai_agent(user_query, df):
    code = generate_code(user_query, df)
    result = execute_code(code, df)
    return {"code": code, "result": result}

# ============================================================
# API Routes

@app.route('/api/query', methods=['POST'])
def query_data():
    try:
        data = request.get_json()
        user_query = data.get('query', '')

        if not user_query:
            return jsonify({"error": "Query cannot be empty"}), 400

        response = ai_agent(user_query, df)
        return jsonify(response), 200

    except Exception as e:
        error_msg = str(e)
        print(f"❌ Query Error: {error_msg}")
        return jsonify({"error": f"Query failed: {error_msg}"}), 500

@app.route('/api/dataset-info', methods=['GET'])
def dataset_info():
    try:
        info = {
            "rows": df.shape[0],
            "columns": df.shape[1],
            "column_names": df.columns.tolist(),
            "dtypes": df.dtypes.astype(str).to_dict(),
            "sample_data": df.head(5).to_dict(orient='records')
        }
        return jsonify(info), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
