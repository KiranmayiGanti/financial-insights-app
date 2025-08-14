"""
Integration Testing for Cross-Database Operations.
Tests interactions between Neo4j and Weaviate databases.
"""

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock, patch
from typing import Dict, Any

from app.services.cross_database.cross_database_service import CrossDatabaseService, CrossDatabaseResult
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService


class TestCrossDatabaseIntegration:
    """Integration tests for cross-database operations."""

    @pytest.mark.asyncio
    async def test_competitor_news_flow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete competitor news flow between Neo4j and Weaviate."""
        # 1. Seed test data in Neo4j
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"rival": {"symbol": "MSFT", "name": "Microsoft Corporation"}},
            {"rival": {"symbol": "GOOGL", "name": "Alphabet Inc."}}
        ]
        
        # 2. Seed test data in Weaviate
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": "Microsoft beats earnings expectations",
                            "ticker": ["MSFT"],
                            "source": "Bloomberg",
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "sentimentScore": 0.8
                        },
                        {
                            "content": "Google announces new AI features",
                            "ticker": ["GOOGL"],
                            "source": "Reuters",
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "sentimentScore": 0.7
                        }
                    ]
                }
            }
        }
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Execute cross-database operation
        result = await service.get_competitor_news("AAPL", limit=5)
        
        # 5. Assertions
        assert result.success is True
        assert len(result.data["competitors"]) == 2
        assert len(result.data["news"]) == 2
        
        # Verify competitors from Neo4j
        competitor_symbols = [c["symbol"] for c in result.data["competitors"]]
        assert "MSFT" in competitor_symbols
        assert "GOOGL" in competitor_symbols
        
        # Verify news from Weaviate
        news_sources = [n["source"] for n in result.data["news"]]
        assert "Bloomberg" in news_sources
        assert "Reuters" in news_sources
        
        # Verify metrics were recorded
        mock_metrics.record_cross_database_operation.assert_called()

    @pytest.mark.asyncio
    async def test_sector_insights_flow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete sector insights flow between Neo4j and Weaviate."""
        # 1. Seed test data in Neo4j
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"company": {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology"}},
            {"company": {"symbol": "MSFT", "name": "Microsoft Corporation", "sector": "Technology"}},
            {"company": {"symbol": "GOOGL", "name": "Alphabet Inc.", "sector": "Technology"}},
            {"company": {"symbol": "NVDA", "name": "NVIDIA Corporation", "sector": "Technology"}}
        ]
        
        # 2. Seed test data in Weaviate
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": "Tech sector shows strong growth",
                            "ticker": ["AAPL", "MSFT"],
                            "sectors": ["Technology"],
                            "sentimentScore": 0.8
                        },
                        {
                            "content": "AI companies lead market rally",
                            "ticker": ["GOOGL", "NVDA"],
                            "sectors": ["Technology"],
                            "sentimentScore": 0.9
                        }
                    ]
                }
            }
        }
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Execute cross-database operation
        result = await service.get_sector_insights("Technology", limit=10)
        
        # 5. Assertions
        assert result.success is True
        assert len(result.data["companies"]) == 4
        assert len(result.data["news"]) == 2
        
        # Verify companies from Neo4j
        company_symbols = [c["symbol"] for c in result.data["companies"]]
        assert "AAPL" in company_symbols
        assert "MSFT" in company_symbols
        assert "GOOGL" in company_symbols
        assert "NVDA" in company_symbols
        
        # Verify news from Weaviate
        assert "Tech sector shows strong growth" in result.data["news"][0]["content"]
        assert "AI companies lead market rally" in result.data["news"][1]["content"]
        
        # Verify metrics were recorded
        mock_metrics.record_cross_database_operation.assert_called()

    @pytest.mark.asyncio
    async def test_market_sentiment_analysis_flow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete market sentiment analysis flow between Neo4j and Weaviate."""
        # 1. Seed test data in Neo4j
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"sector": "Technology", "count": 15},
            {"sector": "Healthcare", "count": 8},
            {"sector": "Finance", "count": 12}
        ]
        
        # 2. Seed test data in Weaviate
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": "Tech earnings beat expectations",
                            "sectors": ["Technology"],
                            "sentimentScore": 0.9
                        },
                        {
                            "content": "Healthcare sector concerns",
                            "sectors": ["Healthcare"],
                            "sentimentScore": -0.3
                        },
                        {
                            "content": "Bank profits surge",
                            "sectors": ["Finance"],
                            "sentimentScore": 0.7
                        }
                    ]
                }
            }
        }
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Execute cross-database operation
        result = await service.get_market_sentiment_analysis(limit=20)
        
        # 5. Assertions
        assert result.success is True
        assert "overall_sentiment" in result.data
        assert "sector_sentiments" in result.data
        assert "top_positive_news" in result.data
        assert "top_negative_news" in result.data
        
        # Verify sector data from Neo4j
        sector_data = result.data["sector_data"]
        assert len(sector_data) == 3
        assert any(s["sector"] == "Technology" for s in sector_data)
        assert any(s["sector"] == "Healthcare" for s in sector_data)
        assert any(s["sector"] == "Finance" for s in sector_data)
        
        # Verify sentiment data from Weaviate
        assert result.data["overall_sentiment"] > 0  # Should be positive overall
        
        # Verify metrics were recorded
        mock_metrics.record_cross_database_operation.assert_called()

    @pytest.mark.asyncio
    async def test_company_resolution_flow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete company resolution flow between Weaviate and Neo4j."""
        # 1. Seed test data in Weaviate (vector search)
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "CompanyProfile": [
                        {
                            "symbol": "AAPL",
                            "name": "Apple Inc.",
                            "description": "Consumer electronics giant",
                            "confidence": 0.95
                        },
                        {
                            "symbol": "APLE",
                            "name": "Apple Hospitality REIT Inc.",
                            "description": "Real estate investment trust",
                            "confidence": 0.75
                        }
                    ]
                }
            }
        }
        
        # 2. Seed test data in Neo4j (verification)
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {
                "company": {
                    "symbol": "AAPL",
                    "name": "Apple Inc.",
                    "sector": "Technology",
                    "marketCap": 2800000000000
                },
                "competitors": [
                    {"symbol": "MSFT", "name": "Microsoft Corporation"},
                    {"symbol": "GOOGL", "name": "Alphabet Inc."}
                ]
            }
        ]
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Execute cross-database operation
        result = await service.resolve_company("Apple", confidence_threshold=0.7)
        
        # 5. Assertions
        assert result.success is True
        assert result.data["symbol"] == "AAPL"
        assert result.data["name"] == "Apple Inc."
        assert "competitors" in result.data["graph_data"]
        
        # Verify vector search results from Weaviate
        candidates = result.data["vector_candidates"]
        assert len(candidates) == 2
        assert candidates[0]["symbol"] == "AAPL"
        assert candidates[0]["confidence"] == 0.95
        
        # Verify graph verification from Neo4j
        graph_data = result.data["graph_data"]
        assert graph_data["sector"] == "Technology"
        assert len(graph_data["competitors"]) == 2
        
        # Verify metrics were recorded
        mock_metrics.record_cross_database_operation.assert_called()

    @pytest.mark.asyncio
    async def test_financial_concept_resolution_flow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete financial concept resolution flow between Weaviate and Neo4j."""
        # 1. Seed test data in Weaviate (vector search)
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "FinancialConcept": [
                        {
                            "name": "Price-to-Earnings Ratio",
                            "definition": "A valuation ratio comparing stock price to earnings per share",
                            "complexityLevel": "Beginner",
                            "confidence": 0.92
                        },
                        {
                            "name": "PEG Ratio",
                            "definition": "Price/Earnings to Growth ratio for growth stock valuation",
                            "complexityLevel": "Intermediate",
                            "confidence": 0.78
                        }
                    ]
                }
            }
        }
        
        # 2. Seed test data in Neo4j (market context)
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {
                "concept": {
                    "name": "Price-to-Earnings Ratio",
                    "usage_count": 1250,
                    "related_companies": ["AAPL", "MSFT", "GOOGL"]
                },
                "market_context": {
                    "avg_pe_ratio": 25.5,
                    "sector_pe_ratios": {"Technology": 28.2, "Healthcare": 22.1}
                }
            }
        ]
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Execute cross-database operation
        result = await service.resolve_financial_concept("PE ratio", complexity_level="Beginner")
        
        # 5. Assertions
        assert result.success is True
        assert result.data["name"] == "Price-to-Earnings Ratio"
        assert result.data["complexityLevel"] == "Beginner"
        assert "market_context" in result.data["graph_data"]
        
        # Verify vector search results from Weaviate
        candidates = result.data["vector_candidates"]
        assert len(candidates) == 2
        assert candidates[0]["name"] == "Price-to-Earnings Ratio"
        assert candidates[0]["confidence"] == 0.92
        
        # Verify market context from Neo4j
        market_context = result.data["graph_data"]["market_context"]
        assert market_context["avg_pe_ratio"] == 25.5
        assert "Technology" in market_context["sector_pe_ratios"]
        
        # Verify metrics were recorded
        mock_metrics.record_cross_database_operation.assert_called()

    @pytest.mark.asyncio
    async def test_data_consistency_across_databases(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test data consistency between Neo4j and Weaviate."""
        # 1. Seed consistent data in both databases
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"company": {"symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology"}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "CompanyProfile": [
                        {
                            "symbol": "AAPL",
                            "name": "Apple Inc.",
                            "sector": "Technology"
                        }
                    ]
                }
            }
        }
        
        # 2. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 3. Test data consistency
        result = await service.resolve_company("AAPL")
        
        # 4. Assertions
        assert result.success is True
        
        # Verify data consistency
        neo4j_data = result.data["graph_data"]
        weaviate_data = result.data["vector_candidates"][0]
        
        assert neo4j_data["symbol"] == weaviate_data["symbol"]
        assert neo4j_data["name"] == weaviate_data["name"]
        assert neo4j_data["sector"] == weaviate_data["sector"]

    @pytest.mark.asyncio
    async def test_error_propagation_across_databases(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test error propagation between databases."""
        # 1. Mock Neo4j error
        mock_neo4j_driver.session.return_value.execute_read.side_effect = Exception("Neo4j connection failed")
        
        # 2. Mock Weaviate success
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Apple news", "ticker": ["AAPL"]}
                    ]
                }
            }
        }
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Test error propagation
        result = await service.get_competitor_news("AAPL", limit=5)
        
        # 5. Assertions
        assert result.success is True  # Should succeed with partial data
        assert "warnings" in result.data
        assert "Neo4j unavailable" in result.data["warnings"]
        assert len(result.data["news"]) > 0  # Weaviate data should still be available

    @pytest.mark.asyncio
    async def test_concurrent_cross_database_operations(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test concurrent cross-database operations."""
        # 1. Mock database responses
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {"rival": {"symbol": "MSFT", "name": "Microsoft Corporation"}}
        ]
        
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {"content": "Microsoft news", "ticker": ["MSFT"]}
                    ]
                }
            }
        }
        
        # 2. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 3. Execute concurrent operations
        tasks = [
            service.get_competitor_news("AAPL", limit=5),
            service.get_sector_insights("Technology", limit=5),
            service.resolve_company("Apple", confidence_threshold=0.7)
        ]
        
        results = await asyncio.gather(*tasks)
        
        # 4. Assertions
        assert len(results) == 3
        assert all(r.success for r in results)
        
        # Verify all operations completed successfully
        assert results[0].data["competitors"][0]["symbol"] == "MSFT"
        assert results[1].data["companies"][0]["symbol"] == "MSFT"
        assert results[2].data["vector_candidates"][0]["name"] == "Apple Inc."


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
