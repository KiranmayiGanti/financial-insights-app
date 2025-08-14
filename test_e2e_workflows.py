"""
End-to-End Testing for Complete User Scenarios.
Tests complete workflows from API endpoints to database operations.
"""

import pytest
import asyncio
import json
from unittest.mock import Mock, AsyncMock, patch
from typing import Dict, Any

from app.services.cross_database.cross_database_service import CrossDatabaseService, CrossDatabaseResult
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.vector.weaviate_service import WeaviateService


class TestEndToEndWorkflows:
    """End-to-end tests for complete user scenarios."""

    @pytest.mark.asyncio
    async def test_full_company_resolution_flow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete company resolution workflow from ambiguous query to verified result."""
        # 1. Mock Weaviate vector search (initial query)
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
        
        # 2. Mock Neo4j verification and enrichment
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {
                "company": {
                    "symbol": "AAPL",
                    "name": "Apple Inc.",
                    "sector": "Technology",
                    "subSector": "Consumer Electronics",
                    "founded": "1976-04-01",
                    "marketCap": 2800000000000,
                    "riskRating": 3
                },
                "competitors": [
                    {"symbol": "MSFT", "name": "Microsoft Corporation", "intensity": 0.8},
                    {"symbol": "GOOGL", "name": "Alphabet Inc.", "intensity": 0.7}
                ],
                "financial_instruments": [
                    {"id": "stock-AAPL", "type": "Stock", "name": "Apple Inc. Common Stock"}
                ],
                "news_mentions": [
                    {"articleId": "news_123", "relevance": 0.92, "context": "earnings report"}
                ]
            }
        ]
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Execute complete workflow
        result = await service.resolve_company("Apple tech", confidence_threshold=0.7)
        
        # 5. Comprehensive assertions
        assert result.success is True
        assert result.data["symbol"] == "AAPL"
        assert result.data["name"] == "Apple Inc."
        assert result.data["confidence"] == 0.95
        
        # Verify vector search results
        vector_candidates = result.data["vector_candidates"]
        assert len(vector_candidates) == 2
        assert vector_candidates[0]["symbol"] == "AAPL"
        assert vector_candidates[0]["confidence"] == 0.95
        
        # Verify graph verification and enrichment
        graph_data = result.data["graph_data"]
        assert graph_data["sector"] == "Technology"
        assert graph_data["subSector"] == "Consumer Electronics"
        assert graph_data["marketCap"] == 2800000000000
        assert graph_data["riskRating"] == 3
        
        # Verify competitive landscape
        competitors = graph_data["competitors"]
        assert len(competitors) == 2
        assert competitors[0]["symbol"] == "MSFT"
        assert competitors[0]["intensity"] == 0.8
        
        # Verify financial instruments
        instruments = graph_data["financial_instruments"]
        assert len(instruments) == 1
        assert instruments[0]["id"] == "stock-AAPL"
        assert instruments[0]["type"] == "Stock"
        
        # Verify news mentions
        news_mentions = graph_data["news_mentions"]
        assert len(news_mentions) == 1
        assert news_mentions[0]["relevance"] == 0.92
        assert news_mentions[0]["context"] == "earnings report"

    @pytest.mark.asyncio
    async def test_full_competitor_news_workflow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete competitor news workflow from company symbol to enriched news feed."""
        # 1. Mock Neo4j competitor relationships
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {
                "rival": {
                    "symbol": "MSFT",
                    "name": "Microsoft Corporation",
                    "sector": "Technology",
                    "competition_intensity": 0.8
                }
            },
            {
                "rival": {
                    "symbol": "GOOGL",
                    "name": "Alphabet Inc.",
                    "sector": "Technology",
                    "competition_intensity": 0.7
                }
            }
        ]
        
        # 2. Mock Weaviate news search
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": "Microsoft beats earnings expectations with strong cloud growth",
                            "ticker": ["MSFT"],
                            "source": "Bloomberg",
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "sentimentScore": 0.8,
                            "sectors": ["Technology", "Cloud Computing"]
                        },
                        {
                            "content": "Google announces breakthrough in AI research",
                            "ticker": ["GOOGL"],
                            "source": "Reuters",
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "sentimentScore": 0.9,
                            "sectors": ["Technology", "Artificial Intelligence"]
                        },
                        {
                            "content": "Tech sector shows strong performance across the board",
                            "ticker": ["MSFT", "GOOGL", "AAPL"],
                            "source": "CNBC",
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "sentimentScore": 0.7,
                            "sectors": ["Technology"]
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
        
        # 4. Execute complete workflow
        result = await service.get_competitor_news("AAPL", limit=10)
        
        # 5. Comprehensive assertions
        assert result.success is True
        
        # Verify competitor data from Neo4j
        competitors = result.data["competitors"]
        assert len(competitors) == 2
        
        msft_competitor = next(c for c in competitors if c["symbol"] == "MSFT")
        assert msft_competitor["name"] == "Microsoft Corporation"
        assert msft_competitor["sector"] == "Technology"
        assert msft_competitor["competition_intensity"] == 0.8
        
        googl_competitor = next(c for c in competitors if c["symbol"] == "GOOGL")
        assert googl_competitor["name"] == "Alphabet Inc."
        assert googl_competitor["sector"] == "Technology"
        assert googl_competitor["competition_intensity"] == 0.7
        
        # Verify news data from Weaviate
        news = result.data["news"]
        assert len(news) == 3
        
        # Verify Microsoft news
        msft_news = next(n for n in news if "MSFT" in n["ticker"])
        assert "Microsoft beats earnings" in msft_news["content"]
        assert msft_news["source"] == "Bloomberg"
        assert msft_news["sentimentScore"] == 0.8
        assert "Cloud Computing" in msft_news["sectors"]
        
        # Verify Google news
        googl_news = next(n for n in news if "GOOGL" in n["ticker"])
        assert "Google announces breakthrough" in googl_news["content"]
        assert googl_news["source"] == "Reuters"
        assert googl_news["sentimentScore"] == 0.9
        assert "Artificial Intelligence" in googl_news["sectors"]
        
        # Verify sector-wide news
        sector_news = next(n for n in news if len(n["ticker"]) > 1)
        assert "Tech sector shows strong performance" in sector_news["content"]
        assert sector_news["source"] == "CNBC"
        assert "MSFT" in sector_news["ticker"]
        assert "GOOGL" in sector_news["ticker"]
        assert "AAPL" in sector_news["ticker"]

    @pytest.mark.asyncio
    async def test_full_sector_insights_workflow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete sector insights workflow from sector query to comprehensive analysis."""
        # 1. Mock Neo4j sector companies and relationships
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {
                "company": {
                    "symbol": "AAPL",
                    "name": "Apple Inc.",
                    "sector": "Technology",
                    "subSector": "Consumer Electronics",
                    "marketCap": 2800000000000,
                    "riskRating": 3
                },
                "relationships": [
                    {"type": "COMPETES_WITH", "target": "MSFT", "intensity": 0.8},
                    {"type": "SUPPLIES_TO", "target": "TSMC", "intensity": 0.6}
                ]
            },
            {
                "company": {
                    "symbol": "MSFT",
                    "name": "Microsoft Corporation",
                    "sector": "Technology",
                    "subSector": "Software",
                    "marketCap": 2500000000000,
                    "riskRating": 2
                },
                "relationships": [
                    {"type": "COMPETES_WITH", "target": "AAPL", "intensity": 0.8},
                    {"type": "PARTNERS_WITH", "target": "NVDA", "intensity": 0.7}
                ]
            },
            {
                "company": {
                    "symbol": "NVDA",
                    "name": "NVIDIA Corporation",
                    "sector": "Technology",
                    "subSector": "Semiconductors",
                    "marketCap": 1200000000000,
                    "riskRating": 4
                },
                "relationships": [
                    {"type": "SUPPLIES_TO", "target": "AAPL", "intensity": 0.5},
                    {"type": "PARTNERS_WITH", "target": "MSFT", "intensity": 0.7}
                ]
            }
        ]
        
        # 2. Mock Weaviate sector news and sentiment
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": "Technology sector leads market rally with strong earnings",
                            "ticker": ["AAPL", "MSFT", "NVDA"],
                            "sectors": ["Technology"],
                            "sentimentScore": 0.8,
                            "publishedDate": "2024-01-15T00:00:00Z"
                        },
                        {
                            "content": "AI and semiconductor stocks surge on innovation news",
                            "ticker": ["NVDA", "MSFT"],
                            "sectors": ["Technology", "Artificial Intelligence"],
                            "sentimentScore": 0.9,
                            "publishedDate": "2024-01-15T00:00:00Z"
                        },
                        {
                            "content": "Consumer tech faces supply chain challenges",
                            "ticker": ["AAPL"],
                            "sectors": ["Technology", "Consumer Electronics"],
                            "sentimentScore": -0.2,
                            "publishedDate": "2024-01-15T00:00:00Z"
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
        
        # 4. Execute complete workflow
        result = await service.get_sector_insights("Technology", limit=20)
        
        # 5. Comprehensive assertions
        assert result.success is True
        
        # Verify company data from Neo4j
        companies = result.data["companies"]
        assert len(companies) == 3
        
        # Verify Apple data
        apple = next(c for c in companies if c["symbol"] == "AAPL")
        assert apple["name"] == "Apple Inc."
        assert apple["subSector"] == "Consumer Electronics"
        assert apple["marketCap"] == 2800000000000
        assert apple["riskRating"] == 3
        
        # Verify Microsoft data
        microsoft = next(c for c in companies if c["symbol"] == "MSFT")
        assert microsoft["name"] == "Microsoft Corporation"
        assert microsoft["subSector"] == "Software"
        assert microsoft["marketCap"] == 2500000000000
        assert microsoft["riskRating"] == 2
        
        # Verify NVIDIA data
        nvidia = next(c for c in companies if c["symbol"] == "NVDA")
        assert nvidia["name"] == "NVIDIA Corporation"
        assert nvidia["subSector"] == "Semiconductors"
        assert nvidia["marketCap"] == 1200000000000
        assert nvidia["riskRating"] == 4
        
        # Verify relationships
        apple_relationships = apple["relationships"]
        assert len(apple_relationships) == 2
        assert any(r["type"] == "COMPETES_WITH" and r["target"] == "MSFT" for r in apple_relationships)
        assert any(r["type"] == "SUPPLIES_TO" and r["target"] == "TSMC" for r in apple_relationships)
        
        # Verify news data from Weaviate
        news = result.data["news"]
        assert len(news) == 3
        
        # Verify sector-wide news
        sector_news = next(n for n in news if len(n["ticker"]) == 3)
        assert "Technology sector leads market rally" in sector_news["content"]
        assert sector_news["sentimentScore"] == 0.8
        
        # Verify AI/semiconductor news
        ai_news = next(n for n in news if "Artificial Intelligence" in n["sectors"])
        assert "AI and semiconductor stocks surge" in ai_news["content"]
        assert ai_news["sentimentScore"] == 0.9
        
        # Verify consumer tech news
        consumer_news = next(n for n in news if "Consumer Electronics" in n["sectors"])
        assert "Consumer tech faces supply chain challenges" in consumer_news["content"]
        assert consumer_news["sentimentScore"] == -0.2

    @pytest.mark.asyncio
    async def test_full_market_sentiment_workflow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete market sentiment analysis workflow from market query to comprehensive sentiment report."""
        # 1. Mock Neo4j market structure and relationships
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {
                "sector": "Technology",
                "count": 15,
                "avg_market_cap": 1500000000000,
                "risk_distribution": {"Low": 3, "Medium": 8, "High": 4}
            },
            {
                "sector": "Healthcare",
                "count": 8,
                "avg_market_cap": 800000000000,
                "risk_distribution": {"Low": 2, "Medium": 4, "High": 2}
            },
            {
                "sector": "Finance",
                "count": 12,
                "avg_market_cap": 1200000000000,
                "risk_distribution": {"Low": 4, "Medium": 6, "High": 2}
            }
        ]
        
        # 2. Mock Weaviate comprehensive news sentiment
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "MarketNews": [
                        {
                            "content": "Tech earnings beat expectations across the board",
                            "sectors": ["Technology"],
                            "sentimentScore": 0.9,
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "source": "Bloomberg"
                        },
                        {
                            "content": "Healthcare sector shows mixed results",
                            "sectors": ["Healthcare"],
                            "sentimentScore": 0.1,
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "source": "Reuters"
                        },
                        {
                            "content": "Bank profits surge on interest rate environment",
                            "sectors": ["Finance"],
                            "sentimentScore": 0.8,
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "source": "CNBC"
                        },
                        {
                            "content": "Supply chain disruptions affect tech manufacturing",
                            "sectors": ["Technology"],
                            "sentimentScore": -0.4,
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "source": "WSJ"
                        },
                        {
                            "content": "FDA approves breakthrough drug",
                            "sectors": ["Healthcare"],
                            "sentimentScore": 0.7,
                            "publishedDate": "2024-01-15T00:00:00Z",
                            "source": "Bloomberg"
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
        
        # 4. Execute complete workflow
        result = await service.get_market_sentiment_analysis(limit=50)
        
        # 5. Comprehensive assertions
        assert result.success is True
        
        # Verify market structure from Neo4j
        sector_data = result.data["sector_data"]
        assert len(sector_data) == 3
        
        tech_sector = next(s for s in sector_data if s["sector"] == "Technology")
        assert tech_sector["count"] == 15
        assert tech_sector["avg_market_cap"] == 1500000000000
        assert tech_sector["risk_distribution"]["Low"] == 3
        assert tech_sector["risk_distribution"]["Medium"] == 8
        assert tech_sector["risk_distribution"]["High"] == 4
        
        healthcare_sector = next(s for s in sector_data if s["sector"] == "Healthcare")
        assert healthcare_sector["count"] == 8
        assert healthcare_sector["avg_market_cap"] == 800000000000
        
        finance_sector = next(s for s in sector_data if s["sector"] == "Finance")
        assert finance_sector["count"] == 12
        assert finance_sector["avg_market_cap"] == 1200000000000
        
        # Verify sentiment analysis from Weaviate
        assert "overall_sentiment" in result.data
        assert "sector_sentiments" in result.data
        assert "top_positive_news" in result.data
        assert "top_negative_news" in result.data
        
        # Verify sector sentiments
        sector_sentiments = result.data["sector_sentiments"]
        assert sector_sentiments["Technology"] > 0  # Should be positive overall
        assert sector_sentiments["Healthcare"] > 0  # Should be positive overall
        assert sector_sentiments["Finance"] > 0     # Should be positive overall
        
        # Verify news sentiment distribution
        news = result.data["news"]
        assert len(news) == 5
        
        # Verify positive tech news
        positive_tech = next(n for n in news if n["sectors"] == ["Technology"] and n["sentimentScore"] > 0)
        assert "Tech earnings beat expectations" in positive_tech["content"]
        assert positive_tech["sentimentScore"] == 0.9
        assert positive_tech["source"] == "Bloomberg"
        
        # Verify negative tech news
        negative_tech = next(n for n in news if n["sectors"] == ["Technology"] and n["sentimentScore"] < 0)
        assert "Supply chain disruptions" in negative_tech["content"]
        assert negative_tech["sentimentScore"] == -0.4
        assert negative_tech["source"] == "WSJ"
        
        # Verify healthcare news
        healthcare_news = [n for n in news if "Healthcare" in n["sectors"]]
        assert len(healthcare_news) == 2
        
        # Verify finance news
        finance_news = [n for n in news if "Finance" in n["sectors"]]
        assert len(finance_news) == 1
        assert "Bank profits surge" in finance_news[0]["content"]
        assert finance_news[0]["sentimentScore"] == 0.8

    @pytest.mark.asyncio
    async def test_full_financial_concept_workflow(self, mock_neo4j_driver, mock_weaviate_client, mock_metrics):
        """Test complete financial concept resolution workflow from concept query to comprehensive explanation."""
        # 1. Mock Weaviate concept search
        mock_weaviate_client.collections.get.return_value.query.fetch_objects.return_value = {
            "data": {
                "Get": {
                    "FinancialConcept": [
                        {
                            "name": "Price-to-Earnings Ratio",
                            "definition": "A valuation ratio that compares a company's stock price to its earnings per share",
                            "complexityLevel": "Beginner",
                            "relatedConcepts": ["PEG Ratio", "Earnings Yield", "Valuation Metrics"],
                            "confidence": 0.95
                        },
                        {
                            "name": "PEG Ratio",
                            "definition": "Price/Earnings to Growth ratio for growth stock valuation",
                            "complexityLevel": "Intermediate",
                            "relatedConcepts": ["P/E Ratio", "Growth Rate", "Valuation"],
                            "confidence": 0.85
                        },
                        {
                            "name": "Earnings Yield",
                            "definition": "The inverse of the P/E ratio, showing earnings as a percentage of stock price",
                            "complexityLevel": "Intermediate",
                            "relatedConcepts": ["P/E Ratio", "Yield", "Valuation"],
                            "confidence": 0.80
                        }
                    ]
                }
            }
        }
        
        # 2. Mock Neo4j market context and usage
        mock_neo4j_driver.session.return_value.execute_read.return_value = [
            {
                "concept": {
                    "name": "Price-to-Earnings Ratio",
                    "usage_count": 1250,
                    "popularity_score": 0.92,
                    "related_companies": ["AAPL", "MSFT", "GOOGL", "NVDA"]
                },
                "market_context": {
                    "avg_pe_ratio": 25.5,
                    "sector_pe_ratios": {
                        "Technology": 28.2,
                        "Healthcare": 22.1,
                        "Finance": 18.5,
                        "Consumer": 24.8
                    },
                    "historical_trends": {
                        "5_year_avg": 23.1,
                        "10_year_avg": 21.8,
                        "current_percentile": 75
                    }
                },
                "educational_resources": [
                    {"type": "Article", "title": "Understanding P/E Ratios", "difficulty": "Beginner"},
                    {"type": "Video", "title": "P/E Ratio Analysis", "difficulty": "Intermediate"},
                    {"type": "Course", "title": "Advanced Valuation Techniques", "difficulty": "Advanced"}
                ]
            }
        ]
        
        # 3. Create cross-database service
        service = CrossDatabaseService()
        service.neo4j_service = Neo4jGraphService()
        service.neo4j_service.driver = mock_neo4j_driver
        service.weaviate_service = WeaviateService()
        service.weaviate_service.client = mock_weaviate_client
        
        # 4. Execute complete workflow
        result = await service.resolve_financial_concept("PE ratio", complexity_level="Beginner")
        
        # 5. Comprehensive assertions
        assert result.success is True
        assert result.data["name"] == "Price-to-Earnings Ratio"
        assert result.data["complexityLevel"] == "Beginner"
        assert result.data["confidence"] == 0.95
        
        # Verify vector search results from Weaviate
        vector_candidates = result.data["vector_candidates"]
        assert len(vector_candidates) == 3
        
        # Verify top candidate
        top_candidate = vector_candidates[0]
        assert top_candidate["name"] == "Price-to-Earnings Ratio"
        assert top_candidate["confidence"] == 0.95
        assert "compares a company's stock price" in top_candidate["definition"]
        
        # Verify related concepts
        related_concepts = top_candidate["relatedConcepts"]
        assert "PEG Ratio" in related_concepts
        assert "Earnings Yield" in related_concepts
        assert "Valuation Metrics" in related_concepts
        
        # Verify graph verification and enrichment from Neo4j
        graph_data = result.data["graph_data"]
        
        # Verify concept usage data
        concept_data = graph_data["concept"]
        assert concept_data["usage_count"] == 1250
        assert concept_data["popularity_score"] == 0.92
        assert len(concept_data["related_companies"]) == 4
        assert "AAPL" in concept_data["related_companies"]
        assert "MSFT" in concept_data["related_companies"]
        
        # Verify market context
        market_context = graph_data["market_context"]
        assert market_context["avg_pe_ratio"] == 25.5
        
        sector_pe_ratios = market_context["sector_pe_ratios"]
        assert sector_pe_ratios["Technology"] == 28.2
        assert sector_pe_ratios["Healthcare"] == 22.1
        assert sector_pe_ratios["Finance"] == 18.5
        assert sector_pe_ratios["Consumer"] == 24.8
        
        # Verify historical trends
        historical_trends = market_context["historical_trends"]
        assert historical_trends["5_year_avg"] == 23.1
        assert historical_trends["10_year_avg"] == 21.8
        assert historical_trends["current_percentile"] == 75
        
        # Verify educational resources
        educational_resources = graph_data["educational_resources"]
        assert len(educational_resources) == 3
        
        article_resource = next(r for r in educational_resources if r["type"] == "Article")
        assert article_resource["title"] == "Understanding P/E Ratios"
        assert article_resource["difficulty"] == "Beginner"
        
        video_resource = next(r for r in educational_resources if r["type"] == "Video")
        assert video_resource["title"] == "P/E Ratio Analysis"
        assert video_resource["difficulty"] == "Intermediate"
        
        course_resource = next(r for r in educational_resources if r["type"] == "Course")
        assert course_resource["title"] == "Advanced Valuation Techniques"
        assert course_resource["difficulty"] == "Advanced"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
