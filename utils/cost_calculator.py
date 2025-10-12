"""
Cost Calculator for Claude API Usage
====================================
Calculates token costs based on Claude pricing model and provides
utility functions for cost tracking and formatting.
"""

from typing import Dict, Tuple

# Claude 4.5 Sonnet Pricing (as of 2024)
# Source: https://openrouter.ai/anthropic/claude-sonnet-4.5
INPUT_COST_PER_MILLION = 3.0  # $3 per million input tokens
OUTPUT_COST_PER_MILLION = 15.0  # $15 per million output tokens

def calculate_cost(input_tokens: int, output_tokens: int) -> float:
    """
    Calculate the total cost for a Claude API request.
    
    Claude 4.5 Sonnet pricing:
    - Input: $3 per million tokens
    - Output: $15 per million tokens
    
    Args:
        input_tokens: Number of input tokens (prompt + conversation history)
        output_tokens: Number of output tokens (generated response)
        
    Returns:
        Total cost in USD as a float
        
    Example:
        >>> calculate_cost(1000, 500)
        0.0105  # $0.0105 (1000 * $3/1M + 500 * $15/1M)
    """
    input_cost = (input_tokens / 1_000_000) * INPUT_COST_PER_MILLION
    output_cost = (output_tokens / 1_000_000) * OUTPUT_COST_PER_MILLION
    
    total_cost = input_cost + output_cost
    
    return round(total_cost, 8)  # Round to 8 decimal places for precision

def calculate_cost_breakdown(input_tokens: int, output_tokens: int) -> Dict[str, float]:
    """
    Calculate detailed cost breakdown.
    
    Args:
        input_tokens: Number of input tokens
        output_tokens: Number of output tokens
        
    Returns:
        Dictionary with input_cost, output_cost, and total_cost
    """
    input_cost = (input_tokens / 1_000_000) * INPUT_COST_PER_MILLION
    output_cost = (output_tokens / 1_000_000) * OUTPUT_COST_PER_MILLION
    
    return {
        "input_cost": round(input_cost, 8),
        "output_cost": round(output_cost, 8),
        "total_cost": round(input_cost + output_cost, 8),
        "input_tokens": input_tokens,
        "output_tokens": output_tokens
    }

def format_cost(cost: float, include_symbol: bool = True) -> str:
    """
    Format cost for display with appropriate precision.
    
    Args:
        cost: Cost in USD
        include_symbol: Whether to include $ symbol
        
    Returns:
        Formatted cost string
        
    Example:
        >>> format_cost(0.0105)
        '$0.0105'
        >>> format_cost(1.234567)
        '$1.23'
    """
    symbol = "$" if include_symbol else ""
    
    # For very small costs, show more decimal places
    if cost < 0.01:
        return f"{symbol}{cost:.6f}"
    elif cost < 1.0:
        return f"{symbol}{cost:.4f}"
    else:
        return f"{symbol}{cost:.2f}"

def estimate_tokens(text: str) -> int:
    """
    Rough estimation of token count for a given text.
    
    This is an approximation based on the rule of thumb that
    1 token ≈ 4 characters in English, or ~0.75 words.
    
    For accurate counts, use the API's returned token usage.
    
    Args:
        text: Input text to estimate
        
    Returns:
        Estimated token count
    """
    # Character-based estimation (1 token ≈ 4 chars)
    char_estimate = len(text) / 4
    
    # Word-based estimation (1 token ≈ 0.75 words)
    word_count = len(text.split())
    word_estimate = word_count / 0.75
    
    # Return average of both methods
    estimate = int((char_estimate + word_estimate) / 2)
    
    return max(1, estimate)  # Minimum 1 token

def estimate_cost_for_text(user_text: str, estimated_response_length: int = 300) -> Dict[str, any]:
    """
    Estimate the cost for a conversation turn based on text lengths.
    
    Args:
        user_text: User's input message
        estimated_response_length: Estimated length of bot response in tokens
        
    Returns:
        Dictionary with estimated tokens and cost
    """
    input_tokens = estimate_tokens(user_text)
    output_tokens = estimated_response_length
    
    cost = calculate_cost(input_tokens, output_tokens)
    
    return {
        "estimated_input_tokens": input_tokens,
        "estimated_output_tokens": output_tokens,
        "estimated_cost": cost,
        "formatted_cost": format_cost(cost)
    }

def calculate_budget_limit(max_budget_usd: float) -> Dict[str, int]:
    """
    Calculate how many tokens you can use with a given budget.
    
    Args:
        max_budget_usd: Maximum budget in USD
        
    Returns:
        Dictionary with maximum token counts for input and output
    """
    # Calculate max tokens for input only
    max_input_tokens = int((max_budget_usd / INPUT_COST_PER_MILLION) * 1_000_000)
    
    # Calculate max tokens for output only
    max_output_tokens = int((max_budget_usd / OUTPUT_COST_PER_MILLION) * 1_000_000)
    
    # Calculate balanced mix (50/50 input/output)
    # For balanced: cost = (tokens/2M * $3) + (tokens/2M * $15) = tokens/2M * $18
    # Solving: tokens = (budget * 2M) / $18
    balanced_tokens = int((max_budget_usd * 2_000_000) / (INPUT_COST_PER_MILLION + OUTPUT_COST_PER_MILLION))
    
    return {
        "max_input_only_tokens": max_input_tokens,
        "max_output_only_tokens": max_output_tokens,
        "balanced_tokens_each": balanced_tokens // 2,
        "budget_usd": max_budget_usd
    }

def get_pricing_info() -> Dict[str, any]:
    """
    Get current pricing information.
    
    Returns:
        Dictionary with pricing details
    """
    return {
        "model": "Claude 4.5 Sonnet",
        "input_cost_per_million": INPUT_COST_PER_MILLION,
        "output_cost_per_million": OUTPUT_COST_PER_MILLION,
        "input_cost_per_thousand": INPUT_COST_PER_MILLION / 1000,
        "output_cost_per_thousand": OUTPUT_COST_PER_MILLION / 1000,
        "example_costs": {
            "1k_tokens_input": format_cost((1000 / 1_000_000) * INPUT_COST_PER_MILLION),
            "1k_tokens_output": format_cost((1000 / 1_000_000) * OUTPUT_COST_PER_MILLION),
            "10k_tokens_input": format_cost((10000 / 1_000_000) * INPUT_COST_PER_MILLION),
            "10k_tokens_output": format_cost((10000 / 1_000_000) * OUTPUT_COST_PER_MILLION),
        }
    }

def calculate_cost_per_message(messages: list) -> float:
    """
    Calculate total cost for a list of message exchanges.
    
    Args:
        messages: List of message dictionaries with 'input_tokens', 'output_tokens', and/or 'cost'
        
    Returns:
        Total cost across all messages
    """
    total_cost = 0.0
    
    for msg in messages:
        # If cost is already calculated, use it
        if "cost" in msg:
            total_cost += msg["cost"]
        # Otherwise calculate from tokens
        elif "input_tokens" in msg and "output_tokens" in msg:
            total_cost += calculate_cost(msg["input_tokens"], msg["output_tokens"])
    
    return round(total_cost, 6)

def format_token_count(token_count: int) -> str:
    """
    Format token count with commas for readability.
    
    Args:
        token_count: Number of tokens
        
    Returns:
        Formatted string with commas
    """
    return f"{token_count:,}"

def get_cost_summary(input_tokens: int, output_tokens: int) -> str:
    """
    Get a human-readable cost summary.
    
    Args:
        input_tokens: Number of input tokens
        output_tokens: Number of output tokens
        
    Returns:
        Formatted summary string
    """
    breakdown = calculate_cost_breakdown(input_tokens, output_tokens)
    
    return (
        f"💰 Cost Breakdown:\n"
        f"   Input: {format_token_count(input_tokens)} tokens → {format_cost(breakdown['input_cost'])}\n"
        f"   Output: {format_token_count(output_tokens)} tokens → {format_cost(breakdown['output_cost'])}\n"
        f"   Total: {format_cost(breakdown['total_cost'])}"
    )
