from openai import OpenAI
import pandas as pd

client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="ollama"
)

df = pd.read_csv('loan_dataset.csv')

# ------------------------------------------------------------
def create_data_summary(df):
    summary = f"The dataset has {df.shape[0]} rows and {df.shape[1]} columns.\n"
    summary += "Columns:\n"
    for col in df.columns:
        summary += f"- {col} (type: {df[col].dtype})\n"
    return summary

# ------------------------------------------------------------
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

# ------------------------------------------------------------
def execute_code(code, df):
    local_vars = {"df": df}

    try:
        exec(code, {}, local_vars)
        return local_vars.get("result", "No result returned.")
    except Exception as e:
        return f"Error executing code: {e}"

# ------------------------------------------------------------
def ai_agent(user_query, df):

    code = generate_code(user_query, df)

    print("\n[Generated Code]:\n", code)

    result = execute_code(code, df)

    return result

# ------------------------------------------------------------
print("Welcome Human!")
print("Ask anything about your Dataset.")
print("Type 'exit' to quit.")

while True:
    user_input = input("\nYour question: ")

    if user_input.lower() == "exit":
        break

    answer = ai_agent(user_input, df)

    print("\nAI Answer:")
    print(answer)