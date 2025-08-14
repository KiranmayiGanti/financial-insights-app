#!/usr/bin/env python3
"""
User Profiling Agent - Core Service
"""

import uuid
import numpy as np
from datetime import datetime
from typing import Dict, List, Any, Optional
from sklearn.mixture import GaussianMixture
from app.services.graph.neo4j_service import Neo4jGraphService
from app.services.user_profiling.user_profiling_schema import UserProfilingSchema
from loguru import logger

class UserProfilingAgent:
    """Main user profiling agent that orchestrates risk assessment and profile management"""
    
    def __init__(self, neo4j_driver=None):
        self.driver = neo4j_driver or Neo4jGraphService()
        self.gmm = GaussianMixture(n_components=3, random_state=42)
        self.schema = UserProfilingSchema()
        self._is_trained = False
    
    async def setup(self):
        """Setup the user profiling system"""
        try:
            await self.schema.setup_schema()
            logger.info("User profiling system setup completed")
        except Exception as e:
            logger.error(f"Failed to setup user profiling system: {e}")
            raise
    
    async def train(self, historical_profiles: List[Dict[str, Any]]):
        """Fit clustering model with historical user profiles"""
        try:
            if not historical_profiles:
                logger.warning("No historical profiles provided, using synthetic data")
                await self._train_with_synthetic_data()
                return
            
            # Extract features from historical profiles
            X = np.array([
                [p.get('age', 35), p.get('risk_score', 50)] 
                for p in historical_profiles
            ])
            
            # Fit the Gaussian Mixture Model
            self.gmm.fit(X)
            self._is_trained = True
            
            logger.info(f"Trained GMM model with {len(historical_profiles)} historical profiles")
            
        except Exception as e:
            logger.error(f"Failed to train model: {e}")
            # Fallback to synthetic data
            await self._train_with_synthetic_data()
    
    async def _train_with_synthetic_data(self):
        """Train model with synthetic data when no historical data is available"""
        try:
            # Generate synthetic training data
            np.random.seed(42)
            
            # Conservative users (low risk scores, older age)
            conservative_data = np.random.multivariate_normal(
                mean=[45, 25],  # age, risk_score
                cov=[[100, 0], [0, 25]],
                size=500
            )
            
            # Balanced users (medium risk scores, middle age)
            balanced_data = np.random.multivariate_normal(
                mean=[35, 50],
                cov=[[100, 0], [0, 25]],
                size=500
            )
            
            # Aggressive users (high risk scores, younger age)
            aggressive_data = np.random.multivariate_normal(
                mean=[25, 75],
                cov=[[100, 0], [0, 25]],
                size=500
            )
            
            # Combine all data
            X = np.vstack([conservative_data, balanced_data, aggressive_data])
            
            # Fit the model
            self.gmm.fit(X)
            self._is_trained = True
            
            logger.info("Trained GMM model with synthetic data")
            
        except Exception as e:
            logger.error(f"Failed to train with synthetic data: {e}")
            raise
    
    async def profile_user(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        MCP-compliant endpoint for user profiling
        
        Args:
            user_data: User information including age, risk preferences, etc.
            
        Returns:
            Complete user profile with risk assessment and recommendations
        """
        try:
            # Generate user ID if not provided
            user_id = user_data.get('id') or str(uuid.uuid4())
            user_data['id'] = user_id
            
            # Assess risk profile using trained GMM
            risk_assessment = await self._assess_risk_profile(user_data)
            
            # Store in Neo4j
            stored_profile = await self._store_user_profile(user_id, user_data, risk_assessment)
            
            # Get recommended assets
            recommended_assets = await self._get_recommended_assets(risk_assessment['risk_profile'])
            
            # Return MCP-compliant response
            return {
                "user_id": user_id,
                "risk_profile": risk_assessment['risk_profile'],
                "recommended_assets": recommended_assets,
                "context": user_data,
                "risk_score": risk_assessment['risk_score'],
                "confidence": risk_assessment['confidence'],
                "created_at": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Failed to profile user: {e}")
            raise
    
    async def _assess_risk_profile(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Assess user risk profile using trained GMM model"""
        try:
            if not self._is_trained:
                await self._train_with_synthetic_data()
            
            # Extract features
            age = user_data.get('age', 35)
            risk_tolerance = user_data.get('risk_tolerance', 0.5)
            
            # Create feature vector
            features = np.array([[age, risk_tolerance * 100]])  # Scale risk_tolerance to 0-100
            
            # Predict cluster
            cluster = self.gmm.predict(features)[0]
            cluster_proba = self.gmm.predict_proba(features)[0]
            
            # Map cluster to risk profile
            risk_profiles = ["conservative", "balanced", "aggressive"]
            risk_profile = risk_profiles[cluster]
            confidence = cluster_proba[cluster]
            
            # Calculate risk score
            risk_score = int(risk_tolerance * 100)
            
            return {
                "risk_profile": risk_profile,
                "risk_score": risk_score,
                "confidence": confidence,
                "cluster": cluster,
                "cluster_probabilities": {
                    profile: float(prob) for profile, prob in zip(risk_profiles, cluster_proba)
                }
            }
            
        except Exception as e:
            logger.error(f"Risk assessment failed: {e}")
            # Fallback assessment
            return {
                "risk_profile": "balanced",
                "risk_score": 50,
                "confidence": 0.8,
                "cluster": 1,
                "cluster_probabilities": {"conservative": 0.1, "balanced": 0.8, "aggressive": 0.1}
            }
    
    async def _store_user_profile(
        self, 
        user_id: str, 
        user_data: Dict[str, Any], 
        risk_assessment: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Store user profile in Neo4j"""
        try:
            # Create user node
            user_query = """
            MERGE (u:User {id: $user_id})
            SET u += $data,
                u.risk_profile = $risk_profile,
                u.risk_score = $risk_score,
                u.confidence = $confidence,
                u.created_at = $created_at
            RETURN u
            """
            
            user_params = {
                "user_id": user_id,
                "data": user_data,
                "risk_profile": risk_assessment['risk_profile'],
                "risk_score": risk_assessment['risk_score'],
                "confidence": risk_assessment['confidence'],
                "created_at": datetime.now().isoformat()
            }
            
            result = await self.driver.execute_query(user_query, user_params)
            
            # Create relationship to risk profile
            profile_query = """
            MATCH (u:User {id: $user_id})
            MATCH (r:RiskProfile {name: $risk_profile})
            MERGE (u)-[:HAS_RISK_PROFILE]->(r)
            """
            
            await self.driver.execute_query(profile_query, {
                "user_id": user_id,
                "risk_profile": risk_assessment['risk_profile']
            })
            
            return result[0]["u"] if result else {}
            
        except Exception as e:
            logger.error(f"Failed to store user profile: {e}")
            raise
    
    async def _get_recommended_assets(self, risk_profile: str) -> List[str]:
        """Get recommended assets for a risk profile"""
        try:
            query = """
            MATCH (r:RiskProfile {name: $risk_profile})-[:RECOMMENDS]->(a:AssetClass)
            RETURN a.symbol as symbol
            ORDER BY a.risk_level
            """
            
            results = await self.driver.execute_query(query, {"risk_profile": risk_profile})
            return [result["symbol"] for result in results]
            
        except Exception as e:
            logger.error(f"Failed to get recommended assets: {e}")
            return []
    
    async def get_user_profile(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Retrieve a user profile by ID"""
        try:
            query = """
            MATCH (u:User {id: $user_id})
            OPTIONAL MATCH (u)-[:HAS_RISK_PROFILE]->(r:RiskProfile)
            OPTIONAL MATCH (r)-[:RECOMMENDS]->(a:AssetClass)
            RETURN u, r, collect(a) as assets
            """
            
            result = await self.driver.execute_query(query, {"user_id": user_id})
            
            if not result:
                return None
            
            user_data = result[0]["u"]
            risk_profile = result[0]["r"]
            assets = result[0]["assets"]
            
            return {
                "user_id": user_data["id"],
                "risk_profile": risk_profile["name"] if risk_profile else None,
                "risk_score": user_data.get("risk_score"),
                "confidence": user_data.get("confidence"),
                "recommended_assets": [asset["symbol"] for asset in assets if asset],
                "context": user_data,
                "created_at": user_data.get("created_at")
            }
            
        except Exception as e:
            logger.error(f"Failed to get user profile: {e}")
            return None
    
    async def update_user_profile(self, user_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        """Update an existing user profile"""
        try:
            # Get current profile
            current_profile = await self.get_user_profile(user_id)
            if not current_profile:
                raise ValueError(f"User profile {user_id} not found")
            
            # Merge updates
            updated_data = {**current_profile["context"], **updates}
            
            # Reassess risk if relevant fields changed
            if self._should_reassess_risk(updates):
                risk_assessment = await self._assess_risk_profile(updated_data)
                updated_data.update({
                    "risk_profile": risk_assessment["risk_profile"],
                    "risk_score": risk_assessment["risk_score"],
                    "confidence": risk_assessment["confidence"]
                })
            
            # Update in Neo4j
            update_query = """
            MATCH (u:User {id: $user_id})
            SET u += $updates,
                u.last_updated = $last_updated
            RETURN u
            """
            
            update_params = {
                "user_id": user_id,
                "updates": updated_data,
                "last_updated": datetime.now().isoformat()
            }
            
            result = await self.driver.execute_query(update_query, update_params)
            
            # Update risk profile relationship if changed
            if "risk_profile" in updated_data:
                await self._update_risk_profile_relationship(user_id, updated_data["risk_profile"])
            
            logger.info(f"Updated user profile: {user_id}")
            return await self.get_user_profile(user_id)
            
        except Exception as e:
            logger.error(f"Failed to update user profile: {e}")
            raise
    
    async def _update_risk_profile_relationship(self, user_id: str, new_profile: str):
        """Update the risk profile relationship"""
        try:
            # Remove old relationship
            remove_query = """
            MATCH (u:User {id: $user_id})-[r:HAS_RISK_PROFILE]->()
            DELETE r
            """
            await self.driver.execute_query(remove_query, {"user_id": user_id})
            
            # Create new relationship
            create_query = """
            MATCH (u:User {id: $user_id})
            MATCH (r:RiskProfile {name: $risk_profile})
            CREATE (u)-[:HAS_RISK_PROFILE]->(r)
            """
            await self.driver.execute_query(create_query, {
                "user_id": user_id,
                "risk_profile": new_profile
            })
            
        except Exception as e:
            logger.error(f"Failed to update risk profile relationship: {e}")
            raise
    
    def _should_reassess_risk(self, updates: Dict[str, Any]) -> bool:
        """Check if risk reassessment is needed"""
        risk_relevant_fields = ["age", "risk_tolerance", "volatility_tolerance", "time_horizon"]
        return any(field in updates for field in risk_relevant_fields)
    
    async def close(self):
        """Close connections"""
        if hasattr(self.driver, 'close'):
            self.driver.close()
        if hasattr(self.schema, 'close'):
            self.schema.close()
