"""
Test Script for Emotional Support Chatbot
=========================================
Verifies that all components are properly configured.
"""

import sys
import os

def test_imports():
    """Test that all required modules can be imported."""
    print("🔍 Testing imports...")
    
    try:
        import streamlit
        print("   ✅ streamlit")
    except ImportError:
        print("   ❌ streamlit - Run: pip install streamlit")
        return False
    
    try:
        import requests
        print("   ✅ requests")
    except ImportError:
        print("   ❌ requests - Run: pip install requests")
        return False
    
    try:
        import pandas
        print("   ✅ pandas")
    except ImportError:
        print("   ❌ pandas - Run: pip install pandas")
        return False
    
    try:
        from utils import OpenRouterClient
        print("   ✅ utils.openrouter")
    except ImportError as e:
        print(f"   ❌ utils.openrouter - {e}")
        return False
    
    try:
        from utils import init_database
        print("   ✅ utils.database")
    except ImportError as e:
        print(f"   ❌ utils.database - {e}")
        return False
    
    try:
        from utils import calculate_cost
        print("   ✅ utils.cost_calculator")
    except ImportError as e:
        print(f"   ❌ utils.cost_calculator - {e}")
        return False
    
    return True

def test_database():
    """Test database initialization."""
    print("\n🔍 Testing database...")
    
    try:
        from utils.database import init_database, get_database_info
        
        # Initialize database
        init_database()
        print("   ✅ Database initialized")
        
        # Get database info
        db_info = get_database_info()
        if db_info["exists"]:
            print(f"   ✅ Database created at: {db_info['path']}")
            print(f"   ℹ️  Size: {db_info['size_kb']:.2f} KB")
        else:
            print("   ❌ Database file not created")
            return False
        
        return True
        
    except Exception as e:
        print(f"   ❌ Database error: {e}")
        return False

def test_cost_calculator():
    """Test cost calculation functions."""
    print("\n🔍 Testing cost calculator...")
    
    try:
        from utils.cost_calculator import calculate_cost, format_cost, get_pricing_info
        
        # Test cost calculation
        cost = calculate_cost(1000, 500)
        if cost > 0:
            print(f"   ✅ Cost calculation: {format_cost(cost)} for 1000 input + 500 output tokens")
        else:
            print("   ❌ Cost calculation returned 0")
            return False
        
        # Test pricing info
        pricing = get_pricing_info()
        print(f"   ✅ Pricing info: ${pricing['input_cost_per_million']}/M input, ${pricing['output_cost_per_million']}/M output")
        
        return True
        
    except Exception as e:
        print(f"   ❌ Cost calculator error: {e}")
        return False

def test_secrets():
    """Test if secrets.toml exists and has API key."""
    print("\n🔍 Testing secrets configuration...")
    
    secrets_path = ".streamlit/secrets.toml"
    
    if not os.path.exists(secrets_path):
        print(f"   ❌ {secrets_path} not found")
        print("   ℹ️  Run: cp .streamlit/secrets.toml.example .streamlit/secrets.toml")
        return False
    
    print(f"   ✅ {secrets_path} exists")
    
    # Try to read secrets (basic check)
    try:
        with open(secrets_path, 'r') as f:
            content = f.read()
            if "OPENROUTER_API_KEY" in content:
                if "your-api-key-here" in content or "sk-or-v1-your" in content:
                    print("   ⚠️  API key is still the example value")
                    print("   ℹ️  Update with your actual OpenRouter API key")
                    return False
                else:
                    print("   ✅ API key appears to be configured")
                    return True
            else:
                print("   ❌ OPENROUTER_API_KEY not found in secrets.toml")
                return False
    except Exception as e:
        print(f"   ❌ Error reading secrets: {e}")
        return False

def test_file_structure():
    """Test that all required files exist."""
    print("\n🔍 Testing file structure...")
    
    required_files = [
        "app.py",
        "utils/__init__.py",
        "utils/openrouter.py",
        "utils/database.py",
        "utils/cost_calculator.py",
        "requirements.txt",
        ".streamlit/secrets.toml.example"
    ]
    
    all_exist = True
    for file_path in required_files:
        if os.path.exists(file_path):
            print(f"   ✅ {file_path}")
        else:
            print(f"   ❌ {file_path} - Missing")
            all_exist = False
    
    return all_exist

def main():
    """Run all tests."""
    print("=" * 60)
    print("Emotional Support Chatbot - Setup Verification")
    print("=" * 60)
    print()
    
    results = []
    
    # Run tests
    results.append(("File Structure", test_file_structure()))
    results.append(("Imports", test_imports()))
    results.append(("Database", test_database()))
    results.append(("Cost Calculator", test_cost_calculator()))
    results.append(("Secrets", test_secrets()))
    
    # Summary
    print("\n" + "=" * 60)
    print("Test Summary")
    print("=" * 60)
    
    for test_name, passed in results:
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print()
    
    if all(result[1] for result in results):
        print("🎉 All tests passed! You're ready to run the app.")
        print("\n📝 Next steps:")
        print("   1. Ensure your API key is set in .streamlit/secrets.toml")
        print("   2. Run: streamlit run app.py")
        print("   3. Open browser to http://localhost:8501")
        return 0
    else:
        print("⚠️  Some tests failed. Please fix the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
