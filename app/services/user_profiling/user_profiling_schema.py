#!/usr/bin/env python3
"""
Neo4j Schema for User Profiling System
"""

from typing import List, Dict, Any
from app.services.graph.neo4j_service import Neo4jGraphService
from loguru import logger

class UserProfilingSchema:
    """Neo4j schema management for user profiling"""
    
    def __init__(self):
        self.neo4j_service = Neo4jGraphService()
    
    async def setup_schema(self):
        """Create or update the user profiling schema"""
        try:
            # Create constraints and indexes
            await self._create_constraints()
            await self._create_indexes()
            
            # Create initial risk profiles
            await self._create_risk_profiles()
            
            # Create asset class recommendations
            await self._create_asset_classes()
            
            # Create relationships between risk profiles and assets
            await self._create_risk_asset_relationships()
            
            logger.success("User profiling schema setup completed")
            
        except Exception as e:
            logger.error(f"Failed to setup user profiling schema: {e}")
            raise
    
    async def _create_constraints(self):
        """Create unique constraints"""
        constraints = [
            "CREATE CONSTRAINT user_id_unique IF NOT EXISTS FOR (u:User) REQUIRE u.user_id IS UNIQUE",
            "CREATE CONSTRAINT risk_profile_name_unique IF NOT EXISTS FOR (r:RiskProfile) REQUIRE r.name IS UNIQUE",
            "CREATE CONSTRAINT asset_class_symbol_unique IF NOT EXISTS FOR (a:AssetClass) REQUIRE a.symbol IS UNIQUE"
        ]
        
        for constraint in constraints:
            await self.neo4j_service.execute_query(constraint)
    
    async def _create_indexes(self):
        """Create performance indexes"""
        indexes = [
            "CREATE INDEX user_age_index IF NOT EXISTS FOR (u:User) ON (u.age)",
            "CREATE INDEX user_risk_score_index IF NOT EXISTS FOR (u:User) ON (u.risk_score)",
            "CREATE INDEX risk_profile_name_index IF NOT EXISTS FOR (r:RiskProfile) ON (r.name)",
            "CREATE INDEX asset_class_category_index IF NOT EXISTS FOR (a:AssetClass) ON (a.category)"
        ]
        
        for index in indexes:
            await self.neo4j_service.execute_query(index)
    
    async def _create_risk_profiles(self):
        """Create predefined risk profiles"""
        risk_profiles = [
            {
                "name": "conservative",
                "description": "Low risk tolerance, capital preservation focus",
                "risk_score_range": [0, 30],
                "volatility_tolerance": "low",
                "time_horizon": "short_to_medium"
            },
            {
                "name": "balanced",
                "description": "Moderate risk tolerance, balanced growth and preservation",
                "risk_score_range": [31, 70],
                "volatility_tolerance": "medium",
                "time_horizon": "medium_to_long"
            },
            {
                "name": "aggressive",
                "description": "High risk tolerance, growth focus",
                "risk_score_range": [71, 100],
                "volatility_tolerance": "high",
                "time_horizon": "long"
            }
        ]
        
        for profile in risk_profiles:
            query = """
            MERGE (r:RiskProfile {name: $name})
            SET r.description = $description,
                r.risk_score_range = $risk_score_range,
                r.volatility_tolerance = $volatility_tolerance,
                r.time_horizon = $time_horizon,
                r.created_at = datetime()
            """
            await self.neo4j_service.execute_query(query, profile)
    
    async def _create_asset_classes(self):
        """Create asset class recommendations"""
        asset_classes = [
            # Conservative assets
            {"symbol": "BND", "name": "Vanguard Total Bond Market ETF", "category": "bonds", "risk_level": "low", "suitable_profiles": ["conservative", "balanced"]},
            {"symbol": "VTIP", "name": "Vanguard Short-Term Inflation-Protected Securities ETF", "category": "bonds", "risk_level": "low", "suitable_profiles": ["conservative"]},
            {"symbol": "VGSH", "name": "Vanguard Short-Term Treasury ETF", "category": "bonds", "risk_level": "low", "suitable_profiles": ["conservative"]},
            
            # Balanced assets
            {"symbol": "VTI", "name": "Vanguard Total Stock Market ETF", "category": "stocks", "risk_level": "medium", "suitable_profiles": ["balanced", "aggressive"]},
            {"symbol": "VXUS", "name": "Vanguard Total International Stock ETF", "category": "stocks", "risk_level": "medium", "suitable_profiles": ["balanced", "aggressive"]},
            {"symbol": "VGK", "name": "Vanguard FTSE Europe ETF", "category": "stocks", "risk_level": "medium", "suitable_profiles": ["balanced", "aggressive"]},
            
            # Aggressive assets
            {"symbol": "QQQ", "name": "Invesco QQQ Trust", "category": "stocks", "risk_level": "high", "suitable_profiles": ["aggressive"]},
            {"symbol": "ARKK", "name": "ARK Innovation ETF", "category": "stocks", "risk_level": "high", "suitable_profiles": ["aggressive"]},
            {"symbol": "VGT", "name": "Vanguard Information Technology ETF", "category": "stocks", "risk_level": "high", "suitable_profiles": ["aggressive"]}
        ]
        
        for asset in asset_classes:
            query = """
            MERGE (a:AssetClass {symbol: $symbol})
            SET a.name = $name,
                a.category = $category,
                a.risk_level = $risk_level,
                a.suitable_profiles = $suitable_profiles,
                a.created_at = datetime()
            """
            await self.neo4j_service.execute_query(query, asset)
    
    async def _create_risk_asset_relationships(self):
        """Create relationships between risk profiles and recommended assets"""
        relationships = [
            # Conservative profile recommendations
            {"profile": "conservative", "assets": ["BND", "VTIP", "VGSH"]},
            # Balanced profile recommendations  
            {"profile": "balanced", "assets": ["VTI", "VXUS", "VGK", "BND"]},
            # Aggressive profile recommendations
            {"profile": "aggressive", "assets": ["VTI", "VXUS", "QQQ", "ARKK", "VGT"]}
        ]
        
        for rel in relationships:
            for asset_symbol in rel["assets"]:
                query = """
                MATCH (r:RiskProfile {name: $profile})
                MATCH (a:AssetClass {symbol: $asset_symbol})
                MERGE (r)-[:RECOMMENDS {weight: 1.0, created_at: datetime()}]->(a)
                """
                await self.neo4j_service.execute_query(query, {
                    "profile": rel["profile"],
                    "asset_symbol": asset_symbol
                })
    
    def close(self):
        """Close Neo4j connection"""
        self.neo4j_service.close()
