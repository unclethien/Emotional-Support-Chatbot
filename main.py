import streamlit as st
import requests
import pandas as pd
from datetime import datetime
import os

# Load Hugging Face API key
HF_API_KEY = st.secrets["HF_API_KEY"]

# Model configuration
MODEL_NAME = "mistralai/Mistral-7B-Instruct-v0.3"
API_URL = f"https://api-inference.huggingface.co/models/{MODEL_NAME}"
HEADERS = {
    "Authorization": f"Bearer {HF_API_KEY}",
    "Content-Type": "application/json"
}

# Streamlit UI
st.title("💬 Emotional Support Chatbot (Qwen Model)")
st.markdown("This version uses the Qwen model through Hugging Face’s Inference API.")

persona = st.selectbox("Choose chatbot personality:", [
    "Friendly and supportive",
    "Calm and reflective",
    "Energetic and motivational"
])

if "history" not in st.session_state:
    st.session_state.history = []

# Persona instruction
def get_persona_instruction(persona):
    if persona == "Friendly and supportive":
        return "You are a friendly and supportive emotional support chatbot.\n"
    elif persona == "Calm and reflective":
        return "You are a calm and thoughtful chatbot. Respond reflectively and gently.\n"
    elif persona == "Energetic and motivational":
        return "You are energetic and motivational. Cheer the user up.\n"
    return "You are a helpful assistant.\n"

# Build conversational context
def build_prompt(user_input):
    instruction = get_persona_instruction(persona)
    prompt = instruction
    for turn in st.session_state.history:
        prompt += f"User: {turn['user']}\nAssistant: {turn['assistant']}\n"
    prompt += f"User: {user_input}\nAssistant:"
    return prompt

# Query Hugging Face model
def query_model(prompt):
    payload = {
        "inputs": prompt,
        "parameters": {"max_new_tokens": 250, "temperature": 0.7}
    }
    try:
        resp = requests.post(API_URL, headers=HEADERS, json=payload)
    except requests.exceptions.RequestException as e:
        return f"⚠️ Network error: {e}"

    st.write("📡 Status code:", resp.status_code)
    st.write("🧾 Raw response:", resp.text)

    if resp.status_code != 200:
        try:
            err = resp.json().get("error", resp.text)
        except Exception:
            err = resp.text
        return f"⚠️ API error: {err}"

    try:
        res = resp.json()
        if isinstance(res, list) and len(res) > 0:
            text = res[0].get("generated_text", "")
        else:
            text = res.get("generated_text", "")
        return text.strip()
    except Exception as e:
        return f"⚠️ Could not parse output: {str(e)}"

# User input
user_input = st.text_input("You:", key="input")

# Process input
if user_input:
    prompt = build_prompt(user_input)
    reply = query_model(prompt)
    st.session_state.history.append({"user": user_input, "assistant": reply})

# Display chat history
for turn in st.session_state.history:
    st.markdown(f"**You:** {turn['user']}")
    st.markdown(f"**Bot:** {turn['assistant']}")

# Save logs
if user_input:
    log = {
        "timestamp": datetime.now(),
        "persona": persona,
        "user_input": user_input,
        "bot_response": reply
    }
    df = pd.DataFrame([log])
    os.makedirs("logs", exist_ok=True)
    df.to_csv("logs/chat_logs.csv", mode='a', index=False,
              header=not os.path.exists("logs/chat_logs.csv"))
