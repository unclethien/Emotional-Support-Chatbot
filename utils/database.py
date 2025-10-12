"""
SQLite Database Operations
==========================
Handles all database operations for chat history storage, including
session management, message persistence, and data export.
"""

import sqlite3
import json
from datetime import datetime
from typing import List, Dict, Optional, Any
import os

# Database configuration
DB_DIR = "data"
DB_PATH = os.path.join(DB_DIR, "chat_history.db")

def _get_connection() -> sqlite3.Connection:
    """
    Get a database connection with row factory enabled.
    
    Returns:
        SQLite connection object
    """
    # Ensure data directory exists
    os.makedirs(DB_DIR, exist_ok=True)
    
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # Enable column access by name
    return conn

def init_database() -> None:
    """
    Initialize the database and create tables if they don't exist.
    
    Creates the 'conversations' table with the following schema:
    - id: Auto-incrementing primary key
    - session_id: UUID for grouping related messages
    - timestamp: When the message was sent
    - persona: Chatbot personality used
    - user_message: User's input
    - bot_response: Bot's reply
    - input_tokens: Number of input tokens used
    - output_tokens: Number of output tokens generated
    - cost: Cost of this interaction in USD
    """
    conn = _get_connection()
    cursor = conn.cursor()
    
    # Create conversations table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            persona TEXT NOT NULL,
            user_message TEXT NOT NULL,
            bot_response TEXT NOT NULL,
            input_tokens INTEGER NOT NULL DEFAULT 0,
            output_tokens INTEGER NOT NULL DEFAULT 0,
            cost REAL NOT NULL DEFAULT 0.0
        )
    """)
    
    # Create indexes for better query performance
    cursor.execute("""
        CREATE INDEX IF NOT EXISTS idx_session_id 
        ON conversations(session_id)
    """)
    
    cursor.execute("""
        CREATE INDEX IF NOT EXISTS idx_timestamp 
        ON conversations(timestamp DESC)
    """)
    
    conn.commit()
    conn.close()

def save_message(
    session_id: str,
    persona: str,
    user_message: str,
    bot_response: str,
    input_tokens: int,
    output_tokens: int,
    cost: float
) -> int:
    """
    Save a chat message exchange to the database.
    
    Args:
        session_id: Unique session identifier
        persona: Chatbot personality used
        user_message: User's input message
        bot_response: Bot's response
        input_tokens: Number of input tokens
        output_tokens: Number of output tokens
        cost: Cost in USD
        
    Returns:
        ID of the inserted row
    """
    conn = _get_connection()
    cursor = conn.cursor()
    
    timestamp = datetime.now().isoformat()
    
    cursor.execute("""
        INSERT INTO conversations (
            session_id, timestamp, persona, user_message, 
            bot_response, input_tokens, output_tokens, cost
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        session_id, timestamp, persona, user_message,
        bot_response, input_tokens, output_tokens, cost
    ))
    
    row_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return row_id

def get_session_history(session_id: str) -> List[Dict[str, Any]]:
    """
    Retrieve all messages from a specific session.
    
    Args:
        session_id: Session identifier
        
    Returns:
        List of message dictionaries ordered by timestamp
    """
    conn = _get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT * FROM conversations 
        WHERE session_id = ? 
        ORDER BY timestamp ASC
    """, (session_id,))
    
    rows = cursor.fetchall()
    conn.close()
    
    # Convert rows to dictionaries
    messages = []
    for row in rows:
        messages.append({
            "id": row["id"],
            "timestamp": row["timestamp"],
            "persona": row["persona"],
            "user_message": row["user_message"],
            "bot_response": row["bot_response"],
            "input_tokens": row["input_tokens"],
            "output_tokens": row["output_tokens"],
            "cost": row["cost"]
        })
    
    return messages

def get_all_sessions() -> List[Dict[str, Any]]:
    """
    Get a summary of all chat sessions.
    
    Returns:
        List of session summaries with metadata, ordered by most recent first
    """
    conn = _get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT 
            session_id,
            MIN(timestamp) as first_message,
            MAX(timestamp) as last_message,
            COUNT(*) as message_count,
            persona,
            SUM(input_tokens) as total_input_tokens,
            SUM(output_tokens) as total_output_tokens,
            SUM(cost) as total_cost
        FROM conversations
        GROUP BY session_id
        ORDER BY last_message DESC
    """)
    
    rows = cursor.fetchall()
    conn.close()
    
    sessions = []
    for row in rows:
        # Parse timestamp to get readable date
        try:
            last_msg_time = datetime.fromisoformat(row["last_message"])
            date_str = last_msg_time.strftime("%Y-%m-%d %H:%M")
        except:
            date_str = row["last_message"][:16]  # Fallback
        
        sessions.append({
            "session_id": row["session_id"],
            "date": date_str,
            "message_count": row["message_count"],
            "persona": row["persona"],
            "total_input_tokens": row["total_input_tokens"],
            "total_output_tokens": row["total_output_tokens"],
            "total_cost": row["total_cost"]
        })
    
    return sessions

def delete_session(session_id: str) -> int:
    """
    Delete all messages from a specific session.
    
    Args:
        session_id: Session identifier
        
    Returns:
        Number of rows deleted
    """
    conn = _get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        DELETE FROM conversations 
        WHERE session_id = ?
    """, (session_id,))
    
    rows_deleted = cursor.rowcount
    conn.commit()
    conn.close()
    
    return rows_deleted

def export_session_to_json(session_id: str) -> Optional[str]:
    """
    Export a session's conversation history to JSON format.
    
    Args:
        session_id: Session identifier
        
    Returns:
        JSON string of the session data, or None if session not found
    """
    messages = get_session_history(session_id)
    
    if not messages:
        return None
    
    # Build export structure
    export_data = {
        "session_id": session_id,
        "export_date": datetime.now().isoformat(),
        "message_count": len(messages),
        "total_cost": sum(msg["cost"] for msg in messages),
        "total_tokens": {
            "input": sum(msg["input_tokens"] for msg in messages),
            "output": sum(msg["output_tokens"] for msg in messages)
        },
        "messages": []
    }
    
    # Add messages
    for msg in messages:
        export_data["messages"].append({
            "timestamp": msg["timestamp"],
            "persona": msg["persona"],
            "user": msg["user_message"],
            "assistant": msg["bot_response"],
            "tokens": {
                "input": msg["input_tokens"],
                "output": msg["output_tokens"]
            },
            "cost": msg["cost"]
        })
    
    # Convert to pretty JSON
    return json.dumps(export_data, indent=2, ensure_ascii=False)

def get_session_stats() -> Dict[str, Any]:
    """
    Get overall statistics across all sessions.
    
    Returns:
        Dictionary with total messages, cost, tokens, and session count
    """
    conn = _get_connection()
    cursor = conn.cursor()
    
    # Get aggregate statistics
    cursor.execute("""
        SELECT 
            COUNT(*) as total_messages,
            SUM(cost) as total_cost,
            SUM(input_tokens) as total_input_tokens,
            SUM(output_tokens) as total_output_tokens,
            COUNT(DISTINCT session_id) as total_sessions
        FROM conversations
    """)
    
    row = cursor.fetchone()
    conn.close()
    
    if row and row["total_messages"] > 0:
        return {
            "total_messages": row["total_messages"],
            "total_cost": row["total_cost"] or 0.0,
            "total_input_tokens": row["total_input_tokens"] or 0,
            "total_output_tokens": row["total_output_tokens"] or 0,
            "total_sessions": row["total_sessions"] or 0
        }
    else:
        return {
            "total_messages": 0,
            "total_cost": 0.0,
            "total_input_tokens": 0,
            "total_output_tokens": 0,
            "total_sessions": 0
        }

def search_messages(query: str, limit: int = 50) -> List[Dict[str, Any]]:
    """
    Search for messages containing specific text.
    
    Args:
        query: Search query text
        limit: Maximum number of results to return
        
    Returns:
        List of matching messages
    """
    conn = _get_connection()
    cursor = conn.cursor()
    
    search_pattern = f"%{query}%"
    
    cursor.execute("""
        SELECT * FROM conversations 
        WHERE user_message LIKE ? OR bot_response LIKE ?
        ORDER BY timestamp DESC
        LIMIT ?
    """, (search_pattern, search_pattern, limit))
    
    rows = cursor.fetchall()
    conn.close()
    
    messages = []
    for row in rows:
        messages.append({
            "id": row["id"],
            "session_id": row["session_id"],
            "timestamp": row["timestamp"],
            "persona": row["persona"],
            "user_message": row["user_message"],
            "bot_response": row["bot_response"]
        })
    
    return messages

def get_database_info() -> Dict[str, Any]:
    """
    Get information about the database file.
    
    Returns:
        Dictionary with database size and location
    """
    if os.path.exists(DB_PATH):
        size_bytes = os.path.getsize(DB_PATH)
        size_kb = size_bytes / 1024
        size_mb = size_kb / 1024
        
        return {
            "path": DB_PATH,
            "exists": True,
            "size_bytes": size_bytes,
            "size_kb": round(size_kb, 2),
            "size_mb": round(size_mb, 2)
        }
    else:
        return {
            "path": DB_PATH,
            "exists": False,
            "size_bytes": 0,
            "size_kb": 0,
            "size_mb": 0
        }
