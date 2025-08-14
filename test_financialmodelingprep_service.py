#!/usr/bin/env python3
"""
Test script for Financialmodelingprep API service
Tests all available endpoints and provides detailed status reporting
"""

import asyncio
import json
from datetime import datetime, timedelta
from app.services.data_sources.financialmodelingprep_service import FinancialModelingPrepService

async def test_financialmodelingprep_service():
    """Test all available Financialmodelingprep endpoints"""
    print("🚀 Testing Financialmodelingprep API Service")
    print("=" * 60)
    
    async with FinancialModelingPrepService() as service:
        # Test connection first
        print("🔍 Testing API Connection...")
        connection_test = await service.test_connection()
        if connection_test:
            print("   ✅ Connection successful")
        else:
            print("   ❌ Connection failed")
            return
        
        # Get API status
        print("\n📊 API Status & Features...")
        status = await service.get_api_status()
        print(f"   Service: {status['service']}")
        print(f"   Tier: {status['tier']}")
        print(f"   Working Endpoints: {len(status['working_endpoints'])}")
        print(f"   Limited Endpoints: {len(status['limited_endpoints'])}")
        
        print("\n📊 Testing Available Endpoints...")
        
        # 1. Stock Price
        print("\n1. Testing Stock Price (AAPL)...")
        try:
            stock_data = await service.get_stock_price("AAPL")
            if stock_data:
                print(f"   ✅ Success! Price: ${stock_data.get('price', 'N/A')}")
                print(f"   Data: {json.dumps(stock_data, indent=2)}")
            else:
                print("   ❌ Failed to get stock price")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 2. Historical Data
        print("\n2. Testing Historical Data (AAPL)...")
        try:
            end_date = datetime.now().strftime("%Y-%m-%d")
            start_date = (datetime.now() - timedelta(days=30)).strftime("%Y-%m-%d")
            
            historical_data = await service.get_historical_data("AAPL", start_date, end_date)
            if historical_data:
                print(f"   ✅ Success! {len(historical_data)} records")
                if historical_data:
                    print(f"   Latest: {json.dumps(historical_data[0], indent=2)}")
            else:
                print("   ❌ Failed to get historical data")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 3. Company Info
        print("\n3. Testing Company Info (AAPL)...")
        try:
            company_info = await service.get_company_info("AAPL")
            if company_info:
                print(f"   ✅ Success! Company: {company_info.get('company_name', 'N/A')}")
                print(f"   Sector: {company_info.get('sector', 'N/A')}")
                if company_info.get('market_cap'):
                    print(f"   Market Cap: ${company_info.get('market_cap', 'N/A'):,}" if company_info.get('market_cap') else "   Market Cap: N/A")
                else:
                    print("   Market Cap: N/A")
            else:
                print("   ❌ Failed to get company info")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 4. ETF Info
        print("\n4. Testing ETF Info (SPY)...")
        try:
            etf_info = await service.get_etf_info("SPY")
            if etf_info:
                print(f"   ✅ Success! ETF: {etf_info.get('name', 'N/A')}")
                print(f"   Exchange: {etf_info.get('exchange', 'N/A')}")
                print(f"   Price: ${etf_info.get('price', 'N/A')}")
            else:
                print("   ❌ Failed to get ETF info")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 5. Company Financials
        print("\n5. Testing Company Financials (AAPL)...")
        try:
            financials = await service.get_company_financials("AAPL", "income-statement")
            if financials:
                print(f"   ✅ Success! {len(financials)} statements")
                if financials:
                    latest = financials[0]
                    if latest.get('revenue'):
                        print(f"   Latest Revenue: ${latest.get('revenue', 'N/A'):,}")
                    else:
                        print("   Latest Revenue: N/A")
            else:
                print("   ❌ Failed to get financials")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 6. Company Ratios
        print("\n6. Testing Company Ratios (AAPL)...")
        try:
            ratios = await service.get_company_ratios("AAPL")
            if ratios:
                print(f"   ✅ Success! {len(ratios)} ratio records")
                if ratios:
                    latest = ratios[0]
                    print(f"   P/E Ratio: {latest.get('peRatio', 'N/A')}")
                    print(f"   Debt to Equity: {latest.get('debtEquityRatio', 'N/A')}")
            else:
                print("   ❌ Failed to get ratios")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 7. Company Valuation
        print("\n7. Testing Company Valuation (AAPL)...")
        try:
            valuation = await service.get_company_valuation("AAPL")
            if valuation:
                print(f"   ✅ Success! {len(valuation)} valuation records")
                if valuation:
                    latest = valuation[0]
                    print(f"   Book Value: ${latest.get('bookValuePerShare', 'N/A')}")
                    print(f"   Market Cap: ${latest.get('marketCap', 'N/A'):,}" if latest.get('marketCap') else "   Market Cap: N/A")
            else:
                print("   ❌ Failed to get valuation")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 8. Enterprise Values
        print("\n8. Testing Enterprise Values (AAPL)...")
        try:
            enterprise_values = await service.get_enterprise_values("AAPL")
            if enterprise_values:
                print(f"   ✅ Success! {len(enterprise_values)} enterprise value records")
                if enterprise_values:
                    latest = enterprise_values[0]
                    print(f"   Enterprise Value: ${latest.get('enterpriseValue', 'N/A'):,}" if latest.get('enterpriseValue') else "   Enterprise Value: N/A")
            else:
                print("   ❌ Failed to get enterprise values")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 9. Stock List
        print("\n9. Testing Stock List...")
        try:
            stock_list = await service.get_stock_list()
            if stock_list:
                print(f"   ✅ Success! {len(stock_list)} stocks available")
                # Show first 3 stocks
                for stock in stock_list[:3]:
                    print(f"   {stock.get('symbol', 'N/A')}: {stock.get('name', 'N/A')} - ${stock.get('price', 'N/A')}")
            else:
                print("   ❌ Failed to get stock list")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 10. ETF List
        print("\n10. Testing ETF List...")
        try:
            etf_list = await service.get_etf_list()
            if etf_list:
                print(f"   ✅ Success! {len(etf_list)} ETFs available")
                # Show first 3 ETFs
                for etf in etf_list[:3]:
                    print(f"   {etf.get('symbol', 'N/A')}: {etf.get('name', 'N/A')} - ${etf.get('price', 'N/A')}")
            else:
                print("   ❌ Failed to get ETF list")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 11. Company Search
        print("\n11. Testing Company Search...")
        try:
            search_results = await service.search_companies("Apple")
            if search_results:
                print(f"   ✅ Success! {len(search_results)} search results")
                for result in search_results[:3]:  # Show first 3
                    print(f"   {result.get('symbol', 'N/A')}: {result.get('name', 'N/A')}")
            else:
                print("   ❌ Failed to search companies")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 12. Ticker Search
        print("\n12. Testing Ticker Search...")
        try:
            ticker_results = await service.search_by_ticker("AAPL")
            if ticker_results:
                print(f"   ✅ Success! {len(ticker_results)} ticker results")
                for result in ticker_results[:3]:  # Show first 3
                    print(f"   {result.get('symbol', 'N/A')}: {result.get('name', 'N/A')}")
            else:
                print("   ❌ Failed to search by ticker")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 13. Name Search
        print("\n13. Testing Name Search...")
        try:
            name_results = await service.search_by_name("Apple")
            if name_results:
                print(f"   ✅ Success! {len(name_results)} name results")
                for result in name_results[:3]:  # Show first 3
                    print(f"   {result.get('symbol', 'N/A')}: {result.get('name', 'N/A')}")
            else:
                print("   ❌ Failed to search by name")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 14. Financial Statement Symbols
        print("\n14. Testing Financial Statement Symbols...")
        try:
            symbols = await service.get_financial_statement_symbols()
            if symbols:
                print(f"   ✅ Success! {len(symbols)} symbols with financial data")
                print(f"   Sample symbols: {', '.join(symbols[:5])}")
            else:
                print("   ❌ Failed to get financial statement symbols")
        except Exception as e:
            print(f"   ❌ Error: {e}")
        
        # 15. Insider Trading
        print("\n15. Testing Insider Trading (AAPL)...")
        try:
            insider = await service.get_insider_trading("AAPL")
            if insider is not None:  # Note: Empty list is valid
                print(f"   ✅ Success! {len(insider)} insider trading records")
                if insider:
                    for trade in insider[:3]:  # Show first 3
                        print(f"   {trade.get('filingDate', 'N/A')}: {trade.get('transactionType', 'N/A')}")
                else:
                    print("   No insider trading data available")
            else:
                print("   ❌ Failed to get insider trading")
        except Exception as e:
            print(f"   ❌ Error: {e}")
    
    print("\n" + "=" * 60)
    print("🏁 Financialmodelingprep API Testing Complete!")

if __name__ == "__main__":
    asyncio.run(test_financialmodelingprep_service())
