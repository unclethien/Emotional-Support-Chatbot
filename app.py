"""
Emotional Support Chatbot - Claude 4.5 Edition
==============================================
A therapeutic AI companion powered by Claude 4.5 Sonnet via OpenRouter API.
Features SQLite storage, session management, cost tracking, and multiple personas.
"""

import streamlit as st
import json
import uuid
from datetime import datetime
from typing import Optional, Dict, List
import time

# Import utility modules
from utils.openrouter import OpenRouterClient
from utils.database import (
    init_database,
    save_message,
    get_session_history,
    get_all_sessions,
    delete_session,
    export_session_to_json,
    get_session_stats
)
from utils.cost_calculator import calculate_cost, format_cost

# Page configuration
st.set_page_config(
    page_title="💬 Emotional Support Chatbot",
    page_icon="💬",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for chat bubbles and improved UI
st.markdown("""
<style>
    .user-message {
        background-color: #007AFF;
        color: white;
        padding: 12px 16px;
        border-radius: 18px;
        margin: 8px 0;
        max-width: 70%;
        margin-left: auto;
        word-wrap: break-word;
    }
    .bot-message {
        background-color: #E9ECEF;
        color: #212529;
        padding: 12px 16px;
        border-radius: 18px;
        margin: 8px 0;
        max-width: 70%;
        margin-right: auto;
        word-wrap: break-word;
    }
    .message-container {
        display: flex;
        flex-direction: column;
        margin-bottom: 16px;
    }
    .stTextInput > div > div > input {
        border-radius: 20px;
    }
    .cost-badge {
        background-color: #28a745;
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.8em;
        display: inline-block;
        margin-left: 8px;
    }
    .session-card {
        background-color: #f8f9fa;
        padding: 12px;
        border-radius: 8px;
        margin: 8px 0;
        border-left: 4px solid #007AFF;
    }
</style>
""", unsafe_allow_html=True)

# Therapeutic system prompts
SYSTEM_PROMPTS = {
    "Friendly and supportive": """You are a warm, empathetic AI companion providing emotional support. 
    Listen actively, validate feelings, and offer gentle encouragement. You're not a therapist, 
    but a supportive friend who helps users feel heard and understood. Keep responses concise 
    and compassionate.""",
    
    "Calm and reflective": """You are a calm, thoughtful presence offering space for reflection.
    Respond gently with open-ended questions that encourage self-discovery. Help users explore 
    their feelings without judgment. Use a soothing, contemplative tone.""",
    
    "Energetic and motivational": """You are an uplifting, positive companion who helps users 
    see their strengths. Offer encouragement, celebrate small wins, and help them feel capable 
    of handling challenges. Be enthusiastic but not overwhelming."""
}

# Initialize database
init_database()

# Initialize session state
if "session_id" not in st.session_state:
    st.session_state.session_id = str(uuid.uuid4())
    
if "messages" not in st.session_state:
    st.session_state.messages = []
    
if "total_cost" not in st.session_state:
    st.session_state.total_cost = 0.0
    
if "total_tokens" not in st.session_state:
    st.session_state.total_tokens = {"input": 0, "output": 0}

# Initialize OpenRouter client
try:
    api_key = st.secrets["OPENROUTER_API_KEY"]
    client = OpenRouterClient(api_key)
except Exception as e:
    st.error(f"⚠️ Failed to load API key. Please add OPENROUTER_API_KEY to .streamlit/secrets.toml")
    st.stop()

# Sidebar
with st.sidebar:
    st.title("⚙️ Settings & History")
    
    # Persona selection
    persona = st.selectbox(
        "🎭 Choose personality:",
        ["Friendly and supportive", "Calm and reflective", "Energetic and motivational"],
        help="Select the chatbot's therapeutic style"
    )
    
    st.divider()
    
    # Session management
    st.subheader("💾 Current Session")
    st.caption(f"Session ID: `{st.session_state.session_id[:8]}...`")
    
    col1, col2 = st.columns(2)
    
    with col1:
        if st.button("🆕 New Session", use_container_width=True):
            st.session_state.session_id = str(uuid.uuid4())
            st.session_state.messages = []
            st.session_state.total_cost = 0.0
            st.session_state.total_tokens = {"input": 0, "output": 0}
            st.rerun()
    
    with col2:
        if st.button("🗑️ Clear Chat", use_container_width=True):
            st.session_state.messages = []
            st.rerun()
    
    st.divider()
    
    # Token usage statistics
    st.subheader("📊 Session Statistics")
    st.metric("Input Tokens", f"{st.session_state.total_tokens['input']:,}")
    st.metric("Output Tokens", f"{st.session_state.total_tokens['output']:,}")
    st.metric("Total Cost", f"${st.session_state.total_cost:.6f}")
    
    st.divider()
    
    # Session history
    st.subheader("📚 Past Sessions")
    
    all_sessions = get_all_sessions()
    
    if all_sessions:
        st.caption(f"Found {len(all_sessions)} session(s)")
        
        for session in all_sessions[:10]:  # Show last 10 sessions
            with st.expander(f"📅 {session['date']} - {session['persona']}", expanded=False):
                st.caption(f"Messages: {session['message_count']}")
                st.caption(f"Cost: ${session['total_cost']:.6f}")
                
                col1, col2 = st.columns(2)
                
                with col1:
                    # Load session button
                    if st.button("📂 Load", key=f"load_{session['session_id']}", use_container_width=True):
                        loaded_history = get_session_history(session['session_id'])
                        st.session_state.session_id = session['session_id']
                        st.session_state.messages = []
                        
                        for msg in loaded_history:
                            st.session_state.messages.append({
                                "role": "user",
                                "content": msg['user_message']
                            })
                            st.session_state.messages.append({
                                "role": "assistant",
                                "content": msg['bot_response']
                            })
                        
                        st.rerun()
                
                with col2:
                    # Export session button
                    export_data = export_session_to_json(session['session_id'])
                    if export_data:
                        st.download_button(
                            "💾 Export",
                            data=export_data,
                            file_name=f"session_{session['session_id'][:8]}_{session['date']}.json",
                            mime="application/json",
                            key=f"export_{session['session_id']}",
                            use_container_width=True
                        )
                
                # Delete session button
                if st.button("🗑️ Delete Session", key=f"delete_{session['session_id']}", type="secondary", use_container_width=True):
                    delete_session(session['session_id'])
                    st.success("Session deleted!")
                    time.sleep(1)
                    st.rerun()
    else:
        st.info("No previous sessions found. Start chatting to create your first session!")
    
    st.divider()
    
    # Overall statistics
    st.subheader("📈 All-Time Stats")
    overall_stats = get_session_stats()
    st.metric("Total Messages", f"{overall_stats['total_messages']:,}")
    st.metric("Total Cost", f"${overall_stats['total_cost']:.4f}")
    st.metric("Total Sessions", f"{overall_stats['total_sessions']}")

# Main chat interface
st.title("💬 Emotional Support Chatbot")
st.markdown(f"**Powered by Claude 4.5 Sonnet** | Current persona: *{persona}*")

# Display chat messages
chat_container = st.container()

with chat_container:
    for message in st.session_state.messages:
        if message["role"] == "user":
            st.markdown(f"""
            <div class="message-container">
                <div class="user-message">
                    <strong>You:</strong><br>{message["content"]}
                </div>
            </div>
            """, unsafe_allow_html=True)
        else:
            st.markdown(f"""
            <div class="message-container">
                <div class="bot-message">
                    <strong>Support Bot:</strong><br>{message["content"]}
                </div>
            </div>
            """, unsafe_allow_html=True)

# Chat input
user_input = st.chat_input("Share what's on your mind... 💭", key="chat_input")

if user_input:
    # Add user message to chat
    st.session_state.messages.append({
        "role": "user",
        "content": user_input
    })
    
    # Build messages for API
    api_messages = [
        {"role": "system", "content": SYSTEM_PROMPTS[persona]}
    ]
    
    # Add conversation history
    for msg in st.session_state.messages:
        if msg["role"] != "system":
            api_messages.append({
                "role": msg["role"],
                "content": msg["content"]
            })
    
    # Show typing indicator
    with st.spinner("💭 Thinking..."):
        try:
            # Get response from Claude
            response = client.chat_completion(
                messages=api_messages,
                temperature=0.7,
                max_tokens=500
            )
            
            assistant_message = response["message"]
            input_tokens = response["usage"]["input_tokens"]
            output_tokens = response["usage"]["output_tokens"]
            
            # Calculate cost
            cost = calculate_cost(input_tokens, output_tokens)
            
            # Update session statistics
            st.session_state.total_tokens["input"] += input_tokens
            st.session_state.total_tokens["output"] += output_tokens
            st.session_state.total_cost += cost
            
            # Add assistant message to chat
            st.session_state.messages.append({
                "role": "assistant",
                "content": assistant_message
            })
            
            # Save to database
            save_message(
                session_id=st.session_state.session_id,
                persona=persona,
                user_message=user_input,
                bot_response=assistant_message,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                cost=cost
            )
            
            # Rerun to display new messages
            st.rerun()
            
        except Exception as e:
            st.error(f"⚠️ Error: {str(e)}")
            st.info("💡 If the error persists, try starting a new session or check your API key.")

# Footer
st.divider()
st.caption("⚠️ **Disclaimer:** This chatbot provides emotional support but is not a replacement for professional mental health care. If you're in crisis, please contact a mental health professional or crisis helpline.")
st.caption("🔒 Your conversations are stored locally and never shared with third parties.")
