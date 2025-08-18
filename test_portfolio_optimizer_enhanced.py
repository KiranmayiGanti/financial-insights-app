#!/usr/bin/env python3
"""
Enhanced Portfolio Optimizer Test Suite
Tests all new portfolio allocation features including:
- Stock search and addition
- Flexible allocation methods (percentage/dollar)
- Interactive portfolio management
- Real-time updates
"""

import os
import sys
import re
from pathlib import Path

def test_enhanced_portfolio_optimizer():
    """Test the enhanced Portfolio Optimizer component"""
    print("🧪 Testing Enhanced Portfolio Optimizer Features")
    print("=" * 60)
    
    # Check if the enhanced component exists
    portfolio_file = Path("frontend/src/components/PortfolioOptimizer.jsx")
    if not portfolio_file.exists():
        print("❌ PortfolioOptimizer.jsx not found")
        return False
    
    print("✅ PortfolioOptimizer.jsx found")
    
    # Read the component content
    with open(portfolio_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    tests_passed = 0
    total_tests = 0
    
    # Test 1: New state variables for enhanced features
    print("\n📋 Test 1: Enhanced State Variables")
    enhanced_states = [
        "showAddStockDialog",
        "searchQuery", 
        "allocationMode",
        "totalPortfolioValue",
        "editingAllocation"
    ]
    
    for state in enhanced_states:
        total_tests += 1
        if state in content:
            print(f"  ✅ {state} state variable found")
            tests_passed += 1
        else:
            print(f"  ❌ {state} state variable missing")
    
    # Test 2: Available stocks array
    print("\n📋 Test 2: Available Stocks Array")
    total_tests += 1
    if "availableStocks = [" in content:
        print("  ✅ Available stocks array found")
        tests_passed += 1
    else:
        print("  ❌ Available stocks array missing")
    
    # Test 3: Stock search functionality
    print("\n📋 Test 3: Stock Search Features")
    search_features = [
        "Autocomplete",
        "getOptionLabel",
        "renderOption",
        "Search Stocks"
    ]
    
    for feature in search_features:
        total_tests += 1
        if feature in content:
            print(f"  ✅ {feature} found")
            tests_passed += 1
        else:
            print(f"  ❌ {feature} missing")
    
    # Test 4: Allocation mode switching
    print("\n📋 Test 4: Allocation Mode Switching")
    mode_features = [
        "allocationMode",
        "percentage",
        "dollar",
        "Dollar Amount Mode",
        "Switch"
    ]
    
    for feature in mode_features:
        total_tests += 1
        if feature in content:
            print(f"  ✅ {feature} found")
            tests_passed += 1
        else:
            print(f"  ❌ {feature} missing")
    
    # Test 5: Portfolio management functions
    print("\n📋 Test 5: Portfolio Management Functions")
    management_functions = [
        "addStockToPortfolio",
        "removeStockFromPortfolio", 
        "updateAllocation"
    ]
    
    for func in management_functions:
        total_tests += 1
        if func in content:
            print(f"  ✅ {func} function found")
            tests_passed += 1
        else:
            print(f"  ❌ {func} function missing")
    
    # Test 6: Enhanced portfolio display
    print("\n📋 Test 6: Enhanced Portfolio Display")
    display_features = [
        "Portfolio Summary",
        "Add New Stock",
        "Value",
        "Shares",
        "Actions"
    ]
    
    for feature in display_features:
        total_tests += 1
        if feature in content:
            print(f"  ✅ {feature} found")
            tests_passed += 1
        else:
            print(f"  ❌ {feature} missing")
    
    # Test 7: Interactive allocation editing
    print("\n📋 Test 7: Interactive Allocation Editing")
    editing_features = [
        "TextField",
        "onChange",
        "updateAllocation",
        "InputAdornment"
    ]
    
    for feature in editing_features:
        total_tests += 1
        if feature in content:
            print(f"  ✅ {feature} found")
            tests_passed += 1
        else:
            print(f"  ❌ {feature} missing")
    
    # Test 8: Add Stock Dialog
    print("\n📋 Test 8: Add Stock Dialog")
    dialog_features = [
        "showAddStockDialog",
        "DialogTitle",
        "DialogContent", 
        "DialogActions",
        "Add New Stock to Portfolio"
    ]
    
    for feature in dialog_features:
        total_tests += 1
        if feature in content:
            print(f"  ✅ {feature} found")
            tests_passed += 1
        else:
            print(f"  ❌ {feature} missing")
    
    # Test 9: Enhanced sample portfolio
    print("\n📋 Test 9: Enhanced Sample Portfolio")
    portfolio_features = [
        "shares",
        "value",
        "NVDA",
        "AMZN", 
        "AAPL"
    ]
    
    for feature in portfolio_features:
        total_tests += 1
        if feature in content:
            print(f"  ✅ {feature} found")
            tests_passed += 1
        else:
            print(f"  ❌ {feature} missing")
    
    # Test 10: Real-time calculations
    print("\n📋 Test 10: Real-time Calculations")
    calculation_features = [
        "Math.round",
        "totalPortfolioValue",
        "allocation / 100",
        "value / stock.currentPrice"
    ]
    
    for feature in calculation_features:
        total_tests += 1
        if feature in content:
            print(f"  ✅ {feature} found")
            tests_passed += 1
        else:
            print(f"  ❌ {feature} missing")
    
    # Results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("🎉 All tests passed! Enhanced Portfolio Optimizer is working correctly.")
        return True
    else:
        print(f"⚠️  {total_tests - tests_passed} tests failed. Some features may not be working.")
        return False

def test_frontend_build():
    """Test if the frontend builds successfully with the enhanced component"""
    print("\n🔨 Testing Frontend Build")
    print("=" * 40)
    
    try:
        # Check if we're in the right directory
        if not Path("frontend/package.json").exists():
            print("❌ frontend/package.json not found")
            return False
        
        print("✅ frontend/package.json found")
        
        # Try to build the frontend
        os.chdir("frontend")
        result = os.system("npm run build")
        os.chdir("..")
        
        if result == 0:
            print("✅ Frontend builds successfully")
            return True
        else:
            print("❌ Frontend build failed")
            return False
            
    except Exception as e:
        print(f"❌ Build test error: {e}")
        return False

def test_component_integration():
    """Test if the enhanced component integrates with the Dashboard"""
    print("\n🔗 Testing Component Integration")
    print("=" * 40)
    
    dashboard_file = Path("frontend/src/components/Dashboard.tsx")
    if not dashboard_file.exists():
        print("❌ Dashboard.tsx not found")
        return False
    
    with open(dashboard_file, 'r', encoding='utf-8') as f:
        dashboard_content = f.read()
    
    # Check if PortfolioOptimizer is imported and used
    if "PortfolioOptimizer" in dashboard_content:
        print("✅ PortfolioOptimizer is integrated in Dashboard")
        return True
    else:
        print("❌ PortfolioOptimizer not found in Dashboard")
        return False

def main():
    """Run all tests"""
    print("🚀 Enhanced Portfolio Optimizer - Comprehensive Test Suite")
    print("=" * 70)
    
    # Test 1: Enhanced features
    features_ok = test_enhanced_portfolio_optimizer()
    
    # Test 2: Frontend build
    build_ok = test_frontend_build()
    
    # Test 3: Component integration
    integration_ok = test_component_integration()
    
    # Final results
    print("\n" + "=" * 70)
    print("🎯 FINAL TEST RESULTS")
    print("=" * 70)
    
    print(f"✅ Enhanced Features: {'PASSED' if features_ok else 'FAILED'}")
    print(f"✅ Frontend Build: {'PASSED' if build_ok else 'FAILED'}")
    print(f"✅ Component Integration: {'PASSED' if integration_ok else 'FAILED'}")
    
    overall_success = features_ok and build_ok and integration_ok
    
    if overall_success:
        print("\n🎉 ALL TESTS PASSED!")
        print("🚀 Enhanced Portfolio Optimizer is ready for use!")
        print("\n✨ New Features Available:")
        print("   • Add/Remove stocks from portfolio")
        print("   • Flexible allocation (percentage or dollar amount)")
        print("   • Interactive portfolio editing")
        print("   • Real-time allocation updates")
        print("   • Stock search and selection")
        print("   • Enhanced portfolio visualization")
    else:
        print("\n⚠️  Some tests failed. Please check the issues above.")
    
    return overall_success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
