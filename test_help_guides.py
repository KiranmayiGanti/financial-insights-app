#!/usr/bin/env python3
"""
Help Guides Integration Test
Tests that help guides are properly integrated across all tabs
"""

import os
import sys
from pathlib import Path

def test_help_guide_integration():
    """Test that help guides are properly integrated"""
    print("🧪 Testing Help Guide Integration")
    print("=" * 50)
    
    # Check if HelpGuide component exists
    help_guide_path = Path("frontend/src/components/HelpGuide.jsx")
    if help_guide_path.exists():
        print("✅ HelpGuide.jsx component created successfully")
    else:
        print("❌ HelpGuide.jsx component not found")
        return False
    
    # Check if Dashboard imports HelpGuide
    dashboard_path = Path("frontend/src/components/Dashboard.tsx")
    if dashboard_path.exists():
        with open(dashboard_path, 'r') as f:
            content = f.read()
            if "import HelpGuide from './HelpGuide.jsx'" in content:
                print("✅ Dashboard.tsx imports HelpGuide successfully")
            else:
                print("❌ Dashboard.tsx does not import HelpGuide")
                return False
            
            if "HelpGuide tabName=" in content:
                print("✅ HelpGuide components added to Dashboard tabs")
            else:
                print("❌ HelpGuide components not found in Dashboard tabs")
                return False
    else:
        print("❌ Dashboard.tsx not found")
        return False
    
    # Check if LangChainChat imports HelpGuide
    langchain_path = Path("frontend/src/components/LangChainChat.jsx")
    if langchain_path.exists():
        with open(langchain_path, 'r') as f:
            content = f.read()
            if "import HelpGuide from './HelpGuide.jsx'" in content:
                print("✅ LangChainChat.jsx imports HelpGuide successfully")
            else:
                print("❌ LangChainChat.jsx does not import HelpGuide")
                return False
            
            if "<HelpGuide tabName=\"chat\"" in content:
                print("✅ HelpGuide added to LangChainChat component")
            else:
                print("❌ HelpGuide not found in LangChainChat component")
                return False
    else:
        print("❌ LangChainChat.jsx not found")
        return False
    
    # Check help guide content for all tabs
    help_guide_tabs = [
        'dashboard', 'chat', 'api-testing', 'real-time', 'system-test',
        'error-recovery', 'performance', 'integration', 'advanced-analytics',
        'portfolio-optimizer', 'advanced-features', 'performance-dashboard'
    ]
    
    with open(help_guide_path, 'r') as f:
        content = f.read()
        for tab in help_guide_tabs:
            if f"case '{tab}':" in content:
                print(f"✅ Help guide for '{tab}' tab implemented")
            else:
                print(f"❌ Help guide for '{tab}' tab missing")
                return False
    
    print("\n🎉 All Help Guide Integration Tests Passed!")
    return True

def test_help_guide_features():
    """Test help guide features and variants"""
    print("\n🔍 Testing Help Guide Features")
    print("=" * 50)
    
    help_guide_path = Path("frontend/src/components/HelpGuide.jsx")
    if not help_guide_path.exists():
        print("❌ HelpGuide.jsx not found")
        return False
    
    with open(help_guide_path, 'r') as f:
        content = f.read()
        
        # Check for different variants
        variants = ['default', 'compact', 'inline']
        for variant in variants:
            if f'variant = "{variant}"' in content or f'variant === "{variant}"' in content:
                print(f"✅ {variant} variant implemented")
            else:
                print(f"❌ {variant} variant missing")
                return False
        
        # Check for help content structure
        if 'getHelpContent' in content:
            print("✅ Help content function implemented")
        else:
            print("❌ Help content function missing")
            return False
        
        # Check for expandable sections
        if 'Accordion' in content and 'AccordionSummary' in content:
            print("✅ Expandable help sections implemented")
        else:
            print("❌ Expandable help sections missing")
            return False
        
        # Check for pro tips
        if 'Pro Tips' in content:
            print("✅ Pro tips feature implemented")
        else:
            print("❌ Pro tips feature missing")
            return False
    
    print("\n🎉 All Help Guide Feature Tests Passed!")
    return True

def main():
    """Run all help guide tests"""
    print("🚀 Help Guide Integration & Feature Testing")
    print("=" * 60)
    
    # Test integration
    integration_success = test_help_guide_integration()
    
    # Test features
    features_success = test_help_guide_features()
    
    # Overall results
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    
    if integration_success and features_success:
        print("🎉 ALL TESTS PASSED!")
        print("✅ Help guides are properly integrated across all tabs")
        print("✅ Help guides have all required features")
        print("✅ Ready for deployment with comprehensive user guidance")
        return True
    else:
        print("❌ SOME TESTS FAILED!")
        print("Please fix the issues above before deployment")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
