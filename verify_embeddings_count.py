#!/usr/bin/env python3
"""
Embedding Count Verification Script
Verifies that the Weaviate vector database has 1000+ embeddings
Required for Capstone Project Criteria 4
"""

import asyncio
import logging
from datetime import datetime
from typing import Dict, Any, List

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

try:
    from app.services.vector.weaviate_service import WeaviateService
    from app.services.ai.company_indexer import CompanyIndexerService
    from app.services.ai.hybrid_search import HybridSearchService
except ImportError as e:
    logger.error(f"Import error: {e}")
    logger.info("Make sure you're running from the project root directory")
    exit(1)

class EmbeddingCountVerifier:
    """Verifies embedding counts across all collections"""
    
    def __init__(self):
        self.weaviate_service = WeaviateService()
        self.company_indexer = CompanyIndexerService()
        self.hybrid_search = HybridSearchService()
        
    async def verify_all_collections(self) -> Dict[str, Any]:
        """Verify embedding counts for all collections"""
        logger.info("🔍 Starting embedding count verification...")
        
        results = {
            "timestamp": datetime.now().isoformat(),
            "total_embeddings": 0,
            "collections": {},
            "requirements_met": False,
            "details": []
        }
        
        try:
            # Check if Weaviate is available
            if not self.weaviate_service.is_available:
                logger.error("❌ Weaviate service is not available")
                return {
                    **results,
                    "error": "Weaviate service unavailable",
                    "requirements_met": False
                }
            
            # Get collection statistics
            collections = await self._get_collection_stats()
            
            for collection_name, stats in collections.items():
                results["collections"][collection_name] = stats
                results["total_embeddings"] += stats["count"]
                
                logger.info(f"📊 {collection_name}: {stats['count']} embeddings")
                
                # Add detailed information
                results["details"].append({
                    "collection": collection_name,
                    "count": stats["count"],
                    "last_updated": stats.get("last_updated", "unknown"),
                    "health": stats.get("health", "unknown")
                })
            
            # Check if requirements are met
            results["requirements_met"] = results["total_embeddings"] >= 1000
            
            if results["requirements_met"]:
                logger.info(f"✅ CAPSTONE REQUIREMENT MET: {results['total_embeddings']} embeddings >= 1000")
            else:
                logger.warning(f"⚠️ CAPSTONE REQUIREMENT NOT MET: {results['total_embeddings']} embeddings < 1000")
            
            # Generate recommendations
            results["recommendations"] = await self._generate_recommendations(results)
            
            return results
            
        except Exception as e:
            logger.error(f"❌ Error during verification: {e}")
            return {
                **results,
                "error": str(e),
                "requirements_met": False
            }
    
    async def _get_collection_stats(self) -> Dict[str, Dict[str, Any]]:
        """Get statistics for all collections"""
        collections = {}
        
        try:
            # Get all collections
            client = self.weaviate_service.client
            if not client:
                raise Exception("Weaviate client not available")
            
            # Check each collection
            collection_names = ["MarketNews", "CompanyProfile", "FinancialConcept", "UserPortfolio"]
            
            for collection_name in collection_names:
                try:
                    if client.collections.exists(collection_name):
                        collection = client.collections.get(collection_name)
                        
                        # Get count
                        count_result = collection.aggregate.over_all(total_count=True)
                        count = count_result.total_count
                        
                        # Get additional stats
                        stats = {
                            "count": count,
                            "health": "healthy",
                            "last_updated": datetime.now().isoformat()
                        }
                        
                        # Try to get last updated timestamp
                        try:
                            # Get a sample document to check last update
                            sample = collection.query.fetch_objects(limit=1)
                            if sample.objects:
                                # Look for timestamp fields
                                obj = sample.objects[0].properties
                                if "publishedDate" in obj:
                                    stats["last_updated"] = obj["publishedDate"]
                                elif "created_at" in obj:
                                    stats["last_updated"] = obj["created_at"]
                        except Exception as e:
                            logger.warning(f"Could not get last updated for {collection_name}: {e}")
                        
                        collections[collection_name] = stats
                        
                    else:
                        collections[collection_name] = {
                            "count": 0,
                            "health": "not_found",
                            "last_updated": "never"
                        }
                        
                except Exception as e:
                    logger.warning(f"Error getting stats for {collection_name}: {e}")
                    collections[collection_name] = {
                        "count": 0,
                        "health": "error",
                        "last_updated": "unknown",
                        "error": str(e)
                    }
            
            return collections
            
        except Exception as e:
            logger.error(f"Error getting collection stats: {e}")
            raise
    
    async def _generate_recommendations(self, results: Dict[str, Any]) -> List[str]:
        """Generate recommendations based on current state"""
        recommendations = []
        
        total_embeddings = results["total_embeddings"]
        
        if total_embeddings < 1000:
            recommendations.append(f"Need {1000 - total_embeddings} more embeddings to meet capstone requirements")
            
            # Check which collections need more data
            for collection_name, stats in results["collections"].items():
                if stats["count"] < 100:
                    recommendations.append(f"Consider adding more data to {collection_name} collection")
            
            # Suggest data sources
            recommendations.append("Consider ingesting more market news articles")
            recommendations.append("Add more company profiles and financial data")
            recommendations.append("Include user portfolio data for personalization")
            
        elif total_embeddings >= 1000:
            recommendations.append("✅ Capstone requirement met - consider adding more for better coverage")
            recommendations.append("Monitor embedding quality and relevance")
            recommendations.append("Consider implementing embedding refresh strategies")
        
        # General recommendations
        recommendations.append("Implement regular embedding health checks")
        recommendations.append("Monitor vector search performance")
        recommendations.append("Consider implementing embedding versioning")
        
        return recommendations
    
    async def generate_capstone_report(self) -> str:
        """Generate a formatted report for capstone submission"""
        results = await self.verify_all_collections()
        
        report = f"""
# 🎓 Capstone Project - Embedding Count Verification Report

## 📊 **Verification Results**

**Timestamp**: {results['timestamp']}
**Total Embeddings**: {results['total_embeddings']}
**Capstone Requirement Met**: {'✅ YES' if results['requirements_met'] else '❌ NO'}

## 📚 **Collection Details**

"""
        
        for collection_name, stats in results["collections"].items():
            status_emoji = "✅" if stats["count"] > 0 else "❌"
            report += f"### {status_emoji} {collection_name}\n"
            report += f"- **Count**: {stats['count']} embeddings\n"
            report += f"- **Health**: {stats['health']}\n"
            report += f"- **Last Updated**: {stats['last_updated']}\n\n"
        
        report += f"""
## 🎯 **Capstone Compliance**

**Requirement**: At least 1000 embeddings in vector database
**Current Status**: {results['total_embeddings']} embeddings
**Compliance**: {'✅ COMPLIANT' if results['requirements_met'] else '❌ NON-COMPLIANT'}

## 💡 **Recommendations**

"""
        
        for rec in results.get("recommendations", []):
            report += f"- {rec}\n"
        
        if "error" in results:
            report += f"\n## ❌ **Errors Encountered**\n\n{results['error']}"
        
        report += f"""

## 📝 **Next Steps**

1. {'✅ Embedding count requirement met - proceed with capstone submission' if results['requirements_met'] else '⚠️ Need to increase embedding count before submission'}
2. Run RAG integration tests to verify system functionality
3. Deploy to Vercel for live demonstration
4. Prepare system design diagram and documentation

---
*Report generated on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}*
"""
        
        return report

async def main():
    """Main execution function"""
    print("🎓 Capstone Project - Embedding Count Verification")
    print("=" * 60)
    
    verifier = EmbeddingCountVerifier()
    
    try:
        # Verify embeddings
        results = await verifier.verify_all_collections()
        
        # Print summary
        print(f"\n📊 SUMMARY:")
        print(f"Total Embeddings: {results['total_embeddings']}")
        print(f"Capstone Requirement Met: {'✅ YES' if results['requirements_met'] else '❌ NO'}")
        
        if results["requirements_met"]:
            print(f"\n🎉 CONGRATULATIONS! Your project meets the capstone embedding requirement.")
        else:
            print(f"\n⚠️  Your project needs {1000 - results['total_embeddings']} more embeddings.")
        
        # Generate and save report
        report = await verifier.generate_capstone_report()
        
        with open("CAPSTONE_EMBEDDING_REPORT.md", "w") as f:
            f.write(report)
        
        print(f"\n📄 Detailed report saved to: CAPSTONE_EMBEDDING_REPORT.md")
        
        # Print recommendations
        if "recommendations" in results:
            print(f"\n💡 RECOMMENDATIONS:")
            for rec in results["recommendations"]:
                print(f"  • {rec}")
        
    except Exception as e:
        print(f"\n❌ Error during verification: {e}")
        print("Please check your Weaviate connection and try again.")

if __name__ == "__main__":
    asyncio.run(main())
