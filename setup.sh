#!/bin/bash

# Emotional Support Chatbot - Quick Setup Script
# ==============================================

echo "🚀 Setting up Emotional Support Chatbot..."
echo ""

# Check Python version
echo "📋 Checking Python version..."
python_version=$(python3 --version 2>&1)
echo "   Found: $python_version"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
pip3 install -r requirements.txt
echo ""

# Create .streamlit directory
echo "📁 Creating configuration directory..."
mkdir -p .streamlit
echo ""

# Copy secrets template if secrets.toml doesn't exist
if [ ! -f .streamlit/secrets.toml ]; then
    echo "🔑 Creating secrets.toml template..."
    cp .streamlit/secrets.toml.example .streamlit/secrets.toml
    echo "   ⚠️  IMPORTANT: Edit .streamlit/secrets.toml and add your OpenRouter API key!"
    echo "   Get your key from: https://openrouter.ai/keys"
else
    echo "✅ secrets.toml already exists"
fi
echo ""

# Create data directory
echo "📁 Creating data directory..."
mkdir -p data
echo ""

# Summary
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .streamlit/secrets.toml with your OpenRouter API key"
echo "2. Run: streamlit run app.py"
echo "3. Open browser to http://localhost:8501"
echo ""
echo "Happy chatting! 💬"
