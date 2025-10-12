"""
OpenRouter API Client for Claude 4.5 Sonnet
==========================================
Handles API communication with OpenRouter, including error handling,
retries with exponential backoff, and fallback model support.
"""

import requests
import time
from typing import Dict, List, Optional, Any
import json

class OpenRouterClient:
    """
    Client for interacting with OpenRouter API to access Claude 4.5 Sonnet.
    
    Features:
    - Primary model: Claude 4.5 Sonnet
    - Fallback model: Claude 3.7 Sonnet
    - Exponential backoff for rate limiting
    - Comprehensive error handling
    """
    
    # API Configuration
    BASE_URL = "https://openrouter.ai/api/v1/chat/completions"
    PRIMARY_MODEL = "anthropic/claude-sonnet-4.5"
    FALLBACK_MODEL = "anthropic/claude-3.7-sonnet"
    
    def __init__(self, api_key: str):
        """
        Initialize the OpenRouter client.
        
        Args:
            api_key: OpenRouter API key
        """
        self.api_key = api_key
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com/emotional-support-chatbot",  # Optional but recommended
            "X-Title": "Emotional Support Chatbot"  # Optional but recommended
        }
    
    def chat_completion(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 500,
        model: Optional[str] = None,
        max_retries: int = 3
    ) -> Dict[str, Any]:
        """
        Send a chat completion request to OpenRouter API.
        
        Args:
            messages: List of message dictionaries with 'role' and 'content'
            temperature: Sampling temperature (0.0 to 1.0)
            max_tokens: Maximum tokens to generate
            model: Model to use (defaults to PRIMARY_MODEL)
            max_retries: Maximum number of retry attempts
            
        Returns:
            Dictionary containing:
                - message: The assistant's response text
                - usage: Token usage statistics (input_tokens, output_tokens)
                - model: Model that was used
                
        Raises:
            Exception: If all retries fail or unrecoverable error occurs
        """
        if model is None:
            model = self.PRIMARY_MODEL
        
        payload = {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens
        }
        
        # Retry logic with exponential backoff
        for attempt in range(max_retries):
            try:
                response = requests.post(
                    self.BASE_URL,
                    headers=self.headers,
                    json=payload,
                    timeout=60  # 60 second timeout
                )
                
                # Handle rate limiting (429) with exponential backoff
                if response.status_code == 429:
                    if attempt < max_retries - 1:
                        wait_time = (2 ** attempt) * 2  # 2, 4, 8 seconds
                        time.sleep(wait_time)
                        continue
                    else:
                        raise Exception(f"Rate limit exceeded. Please try again in a few moments.")
                
                # Handle server errors (5xx) with retry
                if 500 <= response.status_code < 600:
                    if attempt < max_retries - 1:
                        wait_time = (2 ** attempt) * 1
                        time.sleep(wait_time)
                        continue
                    else:
                        raise Exception(f"Server error: {response.status_code}. Please try again later.")
                
                # Handle client errors (4xx) - usually no point in retrying
                if 400 <= response.status_code < 500:
                    error_message = self._parse_error_response(response)
                    
                    # If primary model fails, try fallback model
                    if response.status_code == 400 and model == self.PRIMARY_MODEL:
                        return self._try_fallback_model(messages, temperature, max_tokens)
                    
                    raise Exception(f"API Error ({response.status_code}): {error_message}")
                
                # Success - parse response
                if response.status_code == 200:
                    return self._parse_success_response(response)
                
                # Unexpected status code
                raise Exception(f"Unexpected status code: {response.status_code}")
                
            except requests.exceptions.Timeout:
                if attempt < max_retries - 1:
                    time.sleep(2 ** attempt)
                    continue
                else:
                    raise Exception("Request timed out. Please check your internet connection and try again.")
            
            except requests.exceptions.ConnectionError:
                if attempt < max_retries - 1:
                    time.sleep(2 ** attempt)
                    continue
                else:
                    raise Exception("Connection error. Please check your internet connection and try again.")
            
            except requests.exceptions.RequestException as e:
                raise Exception(f"Network error: {str(e)}")
        
        # Should never reach here, but just in case
        raise Exception("Max retries exceeded. Please try again later.")
    
    def _try_fallback_model(
        self,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int
    ) -> Dict[str, Any]:
        """
        Attempt to use fallback model if primary model fails.
        
        Args:
            messages: Chat messages
            temperature: Sampling temperature
            max_tokens: Maximum tokens
            
        Returns:
            Response from fallback model
        """
        try:
            # Try fallback model with single attempt
            return self.chat_completion(
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                model=self.FALLBACK_MODEL,
                max_retries=1
            )
        except Exception as e:
            # If fallback also fails, raise informative error
            raise Exception(
                f"Both primary ({self.PRIMARY_MODEL}) and fallback ({self.FALLBACK_MODEL}) "
                f"models failed. Error: {str(e)}"
            )
    
    def _parse_success_response(self, response: requests.Response) -> Dict[str, Any]:
        """
        Parse successful API response.
        
        Args:
            response: HTTP response object
            
        Returns:
            Parsed response data
        """
        try:
            data = response.json()
            
            # Extract message content
            if "choices" in data and len(data["choices"]) > 0:
                message_content = data["choices"][0]["message"]["content"]
            else:
                raise Exception("Invalid response format: missing 'choices'")
            
            # Extract token usage
            usage = data.get("usage", {})
            input_tokens = usage.get("prompt_tokens", 0)
            output_tokens = usage.get("completion_tokens", 0)
            
            # Get model used
            model_used = data.get("model", self.PRIMARY_MODEL)
            
            return {
                "message": message_content,
                "usage": {
                    "input_tokens": input_tokens,
                    "output_tokens": output_tokens,
                    "total_tokens": input_tokens + output_tokens
                },
                "model": model_used
            }
            
        except (json.JSONDecodeError, KeyError) as e:
            raise Exception(f"Failed to parse API response: {str(e)}")
    
    def _parse_error_response(self, response: requests.Response) -> str:
        """
        Extract error message from API response.
        
        Args:
            response: HTTP response object
            
        Returns:
            Error message string
        """
        try:
            error_data = response.json()
            
            # Try different error message formats
            if "error" in error_data:
                if isinstance(error_data["error"], dict):
                    return error_data["error"].get("message", str(error_data["error"]))
                else:
                    return str(error_data["error"])
            
            return response.text
            
        except json.JSONDecodeError:
            return response.text
    
    def test_connection(self) -> Dict[str, Any]:
        """
        Test API connection with a simple request.
        
        Returns:
            Test result with status and message
        """
        test_messages = [
            {"role": "user", "content": "Hello! Just testing the connection."}
        ]
        
        try:
            response = self.chat_completion(
                messages=test_messages,
                max_tokens=50,
                max_retries=1
            )
            
            return {
                "status": "success",
                "message": "Connection successful!",
                "model": response.get("model", "unknown")
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": str(e)
            }
