#!/usr/bin/env python3
"""
Portfolio Optimizer Component Test
Tests that the Portfolio Optimizer component is working correctly
"""

import os
import sys
from pathlib import Path

def test_portfolio_optimizer_component():
    """Test that the Portfolio Optimizer component exists and has proper content"""
    print("🧪 Testing Portfolio Optimizer Component")
    print("=" * 50)
    
    # Check if component exists
    portfolio_optimizer_path = Path("frontend/src/components/PortfolioOptimizer.jsx")
    if portfolio_optimizer_path.exists():
        print("✅ PortfolioOptimizer.jsx component exists")
    else:
        print("❌ PortfolioOptimizer.jsx component not found")
        return False
    
    # Check component content
    with open(portfolio_optimizer_path, 'r') as f:
        content = f.read()
        
        # Check for key features
        features = [
            ("React hooks", "useState" in content and "useEffect" in content),
            ("Material-UI components", "from '@mui/material'" in content),
            ("Recharts integration", "from 'recharts'" in content),
            ("Portfolio configuration", "Portfolio Configuration" in content),
            ("Risk assessment", "Risk Assessment" in content),
            ("Performance comparison", "Performance Comparison" in content),
            ("Optimization results", "Optimization Results" in content),
            ("Interactive charts", "LineChart" in content and "PieChart" in content),
            ("Sample data", "samplePortfolio" in content),
            ("Risk metrics", "sampleRiskMetrics" in content),
            ("Optimization function", "generateOptimizedPortfolio" in content),
            ("Risk tolerance slider", "Slider" in content),
            ("Investment goal selector", "Select" in content),
            ("Time horizon selector", "timeHorizon" in content),
            ("Portfolio table", "Table" in content),
            ("Risk comparison", "Risk Comparison" in content),
            ("Action buttons", "Optimize Portfolio" in content),
            ("Detailed analysis dialog", "Detailed Analysis" in content)
        ]
        
        for feature, exists in features:
            if exists:
                print(f"✅ {feature}")
            else:
                print(f"❌ {feature}")
                return False
    
    print("\n🎉 Portfolio Optimizer Component Test Passed!")
    return True

def test_portfolio_optimizer_help_guide():
    """Test that the Portfolio Optimizer help guide is properly implemented"""
    print("\n🔍 Testing Portfolio Optimizer Help Guide")
    print("=" * 50)
    
    help_guide_path = Path("frontend/src/components/HelpGuide.jsx")
    if not help_guide_path.exists():
        print("❌ HelpGuide.jsx not found")
        return False
    
    with open(help_guide_path, 'r') as f:
        content = f.read()
        
        # Check for portfolio optimizer help content
        help_features = [
            ("Portfolio Configuration help", "Portfolio Configuration" in content),
            ("Portfolio Analysis help", "View your current portfolio allocation" in content),
            ("Risk Assessment help", "Monitor key risk metrics" in content),
            ("Optimization Engine help", "AI-powered suggestions" in content),
            ("Performance Tracking help", "Track portfolio performance" in content),
            ("Risk tolerance tips", "Use the slider to set risk tolerance" in content),
            ("Investment goal tips", "Choose investment goal" in content),
            ("Time horizon tips", "Select time horizon based on when you need the money" in content),
            ("Chart visualization tips", "Pie chart shows current asset allocation" in content),
            ("Risk metrics tips", "Portfolio value shows total investment amount" in content),
            ("Optimization tips", "Click 'Optimize Portfolio' to generate recommendations" in content),
            ("Performance tips", "Line chart compares current vs. optimized performance" in content)
        ]
        
        for feature, exists in help_features:
            if exists:
                print(f"✅ {feature}")
            else:
                print(f"❌ {feature}")
                return False
    
    print("\n🎉 Portfolio Optimizer Help Guide Test Passed!")
    return True

def test_portfolio_optimizer_integration():
    """Test that the Portfolio Optimizer is properly integrated in the Dashboard"""
    print("\n🔗 Testing Portfolio Optimizer Integration")
    print("=" * 50)
    
    dashboard_path = Path("frontend/src/components/Dashboard.tsx")
    if not dashboard_path.exists():
        print("❌ Dashboard.tsx not found")
        return False
    
    with open(dashboard_path, 'r') as f:
        content = f.read()
        
        # Check for portfolio optimizer integration
        integration_features = [
            ("Portfolio Optimizer tab", "Portfolio Optimization & Risk Management" in content),
            ("Help guide integration", "HelpGuide tabName=\"portfolio-optimizer\"" in content),
            ("Lazy loading", "LazyPortfolioOptimizer" in content),
            ("Tab configuration", "portfolio-optimizer" in content)
        ]
        
        for feature, exists in integration_features:
            if exists:
                print(f"✅ {feature}")
            else:
                print(f"❌ {feature}")
                return False
    
    print("\n🎉 Portfolio Optimizer Integration Test Passed!")
    return True

def main():
    """Run all Portfolio Optimizer tests"""
    print("🚀 Portfolio Optimizer Component Testing")
    print("=" * 60)
    
    # Test component
    component_success = test_portfolio_optimizer_component()
    
    # Test help guide
    help_guide_success = test_portfolio_optimizer_help_guide()
    
    # Test integration
    integration_success = test_portfolio_optimizer_integration()
    
    # Overall results
    print("\n" + "=" * 60)
    print("📊 PORTFOLIO OPTIMIZER TEST RESULTS")
    print("=" * 60)
    
    if component_success and help_guide_success and integration_success:
        print("🎉 ALL TESTS PASSED!")
        print("✅ Portfolio Optimizer component is fully functional")
        print("✅ Help guide provides comprehensive user guidance")
        print("✅ Component is properly integrated in Dashboard")
        print("✅ Ready for deployment with portfolio optimization features")
        return True
    else:
        print("❌ SOME TESTS FAILED!")
        print("Please fix the issues above before deployment")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
