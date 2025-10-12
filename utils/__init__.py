"""
Utils package for Emotional Support Chatbot
==========================================
This package contains utility modules for API communication,
database operations, and cost tracking.
"""

from .openrouter import OpenRouterClient
from .database import (
    init_database,
    save_message,
    get_session_history,
    get_all_sessions,
    delete_session,
    export_session_to_json,
    get_session_stats,
    search_messages,
    get_database_info
)
from .cost_calculator import (
    calculate_cost,
    calculate_cost_breakdown,
    format_cost,
    estimate_tokens,
    get_pricing_info
)

__all__ = [
    # OpenRouter client
    'OpenRouterClient',
    
    # Database operations
    'init_database',
    'save_message',
    'get_session_history',
    'get_all_sessions',
    'delete_session',
    'export_session_to_json',
    'get_session_stats',
    'search_messages',
    'get_database_info',
    
    # Cost calculations
    'calculate_cost',
    'calculate_cost_breakdown',
    'format_cost',
    'estimate_tokens',
    'get_pricing_info',
]
