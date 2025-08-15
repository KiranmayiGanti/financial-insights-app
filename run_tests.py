#!/usr/bin/env python3
"""
Comprehensive Test Runner for Financial Data Platform

Runs all test levels with proper configuration and reporting.
"""

import os
import sys
import subprocess
import argparse
from pathlib import Path


def run_command(cmd, description):
    """Run a command and handle errors."""
    print(f"\n🚀 {description}")
    print(f"📝 Command: {' '.join(cmd)}")
    
    try:
        result = subprocess.run(cmd, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        if result.stdout:
            print(f"📤 Output: {result.stdout}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed with exit code {e.returncode}")
        if e.stdout:
            print(f"📤 Stdout: {e.stdout}")
        if e.stderr:
            print(f"📤 Stderr: {e.stderr}")
        return False


def run_unit_tests():
    """Run unit tests."""
    cmd = [
        "python", "-m", "pytest", "tests/unit/",
        "-v", "--tb=short", "--cov=app", "--cov-report=term-missing"
    ]
    return run_command(cmd, "Unit Tests")


def run_integration_tests():
    """Run integration tests."""
    cmd = [
        "python", "-m", "pytest", "tests/integration/",
        "-v", "--tb=short", "--cov=app", "--cov-report=term-missing"
    ]
    return run_command(cmd, "Integration Tests")


def run_e2e_tests():
    """Run end-to-end tests."""
    cmd = [
        "python", "-m", "pytest", "tests/e2e/",
        "-v", "--tb=short", "--cov=app", "--cov-report=term-missing"
    ]
    return run_command(cmd, "End-to-End Tests")


def run_specific_agent_tests(agent):
    """Run tests for a specific agent."""
    cmd = [
        "python", "-m", "pytest", f"tests/unit/test_{agent}_agent.py",
        "-v", "--tb=short", "--cov=app", "--cov-report=term-missing"
    ]
    return run_command(cmd, f"{agent.title()} Agent Tests")


def run_mcp_contract_tests():
    """Run MCP contract validation tests."""
    cmd = [
        "python", "-m", "pytest", "tests/integration/test_mcp_contracts.py",
        "-v", "--tb=short", "--cov=app", "--cov-report=term-missing"
    ]
    return run_command(cmd, "MCP Contract Tests")


def run_coverage_report():
    """Generate comprehensive coverage report."""
    cmd = [
        "python", "-m", "coverage", "report", "--show-missing"
    ]
    return run_command(cmd, "Coverage Report")


def run_coverage_html():
    """Generate HTML coverage report."""
    cmd = [
        "python", "-m", "coverage", "html"
    ]
    return run_command(cmd, "HTML Coverage Report")


def run_docker_tests():
    """Run tests in Docker environment."""
    print("\n🐳 Running tests in Docker environment...")
    
    # Build test image
    build_cmd = ["docker", "build", "-f", "Dockerfile.test", "-t", "financial-test", "."]
    if not run_command(build_cmd, "Building Docker Test Image"):
        return False
    
    # Run tests
    run_cmd = [
        "docker", "run", "--rm", "-v", f"{os.getcwd()}:/app",
        "financial-test", "python", "-m", "pytest", "tests/", "-v"
    ]
    return run_command(run_cmd, "Docker Tests")


def main():
    """Main test runner."""
    parser = argparse.ArgumentParser(description="Financial Data Platform Test Runner")
    parser.add_argument("--level", choices=["unit", "integration", "e2e", "all"], 
                       default="all", help="Test level to run")
    parser.add_argument("--agent", choices=["chatbot", "sentiment", "portfolio", "orchestrator", "cache"],
                       help="Run tests for specific agent")
    parser.add_argument("--mcp", action="store_true", help="Run MCP contract tests")
    parser.add_argument("--docker", action="store_true", help="Run tests in Docker")
    parser.add_argument("--coverage", action="store_true", help="Generate coverage reports")
    
    args = parser.parse_args()
    
    print("🧪 Financial Data Platform - Comprehensive Test Suite")
    print("=" * 60)
    
    success = True
    
    if args.docker:
        success = run_docker_tests() and success
    else:
        if args.level == "all" or args.level == "unit":
            success = run_unit_tests() and success
        
        if args.level == "all" or args.level == "integration":
            success = run_integration_tests() and success
        
        if args.level == "all" or args.level == "e2e":
            success = run_e2e_tests() and success
        
        if args.agent:
            success = run_specific_agent_tests(args.agent) and success
        
        if args.mcp:
            success = run_mcp_contract_tests() and success
    
    if args.coverage:
        success = run_coverage_report() and success
        success = run_coverage_html() and success
    
    # Summary
    print("\n" + "=" * 60)
    if success:
        print("🎉 All tests completed successfully!")
        print("📊 Check test-results/ and coverage/ directories for detailed reports")
    else:
        print("❌ Some tests failed. Check output above for details.")
        sys.exit(1)


if __name__ == "__main__":
    main()
