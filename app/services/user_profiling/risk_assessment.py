#!/usr/bin/env python3
"""
Risk Assessment Engine using Gaussian Mixture Models
"""

import numpy as np
from sklearn.mixture import GaussianMixture
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from typing import Dict, List, Tuple, Any
import joblib
import os
from loguru import logger

class RiskAssessmentEngine:
    """Risk assessment using machine learning clustering"""
    
    def __init__(self, model_path: str = "models/risk_assessment_model.pkl"):
        self.model_path = model_path
        self.gmm_model = None
        self.scaler = StandardScaler()
        self.risk_profiles = ["conservative", "balanced", "aggressive"]
        self._load_or_create_model()
    
    def _load_or_create_model(self):
        """Load existing model or create a new one"""
        try:
            if os.path.exists(self.model_path):
                # Load existing model
                model_data = joblib.load(self.model_path)
                self.gmm_model = model_data['gmm']
                self.scaler = model_data['scaler']
                logger.info("Loaded existing risk assessment model")
            else:
                # Create new model with synthetic training data
                self._create_synthetic_model()
                logger.info("Created new risk assessment model with synthetic data")
        except Exception as e:
            logger.warning(f"Failed to load model, creating new one: {e}")
            self._create_synthetic_model()
    
    def _create_synthetic_model(self):
        """Create synthetic training data and train GMM model"""
        # Generate synthetic user profiles for training
        np.random.seed(42)  # For reproducibility
        
        # Conservative users (low risk scores)
        conservative_data = np.random.multivariate_normal(
            mean=[25, 0.2, 0.1, 0.1, 0.1],  # age, risk_score, volatility_tolerance, time_horizon, investment_experience
            cov=[[100, 0, 0, 0, 0], [0, 25, 0, 0, 0], [0, 0, 0.1, 0, 0], [0, 0, 0, 0.1, 0], [0, 0, 0, 0, 0.1]],
            size=1000
        )
        
        # Balanced users (medium risk scores)
        balanced_data = np.random.multivariate_normal(
            mean=[45, 0.5, 0.5, 0.5, 0.5],
            cov=[[100, 0, 0, 0, 0], [0, 25, 0, 0, 0], [0, 0, 0.1, 0, 0], [0, 0, 0, 0.1, 0], [0, 0, 0, 0, 0.1]],
            size=1000
        )
        
        # Aggressive users (high risk scores)
        aggressive_data = np.random.multivariate_normal(
            mean=[35, 0.8, 0.9, 0.9, 0.9],
            cov=[[100, 0, 0, 0, 0], [0, 25, 0, 0, 0], [0, 0, 0.1, 0, 0], [0, 0, 0, 0.1, 0], [0, 0, 0, 0, 0.1]],
            size=1000
        )
        
        # Combine all data
        X = np.vstack([conservative_data, balanced_data, aggressive_data])
        
        # Scale the features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train Gaussian Mixture Model
        self.gmm_model = GaussianMixture(
            n_components=3,
            covariance_type='full',
            random_state=42,
            n_init=10
        )
        self.gmm_model.fit(X_scaled)
        
        # Save the model
        self._save_model()
    
    def _save_model(self):
        """Save the trained model"""
        try:
            os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
            model_data = {
                'gmm': self.gmm_model,
                'scaler': self.scaler
            }
            joblib.dump(model_data, self.model_path)
            logger.info(f"Model saved to {self.model_path}")
        except Exception as e:
            logger.error(f"Failed to save model: {e}")
    
    def assess_risk_profile(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Assess user risk profile using trained GMM model
        
        Args:
            user_data: Dictionary containing user information
            
        Returns:
            Dictionary with risk assessment results
        """
        try:
            # Extract and normalize features
            features = self._extract_features(user_data)
            features_scaled = self.scaler.transform([features])
            
            # Predict cluster (risk profile)
            cluster = self.gmm_model.predict(features_scaled)[0]
            cluster_proba = self.gmm_model.predict_proba(features_scaled)[0]
            
            # Map cluster to risk profile
            risk_profile = self.risk_profiles[cluster]
            confidence = cluster_proba[cluster]
            
            # Calculate risk score (0-100)
            risk_score = self._calculate_risk_score(features, cluster)
            
            # Get profile characteristics
            profile_characteristics = self._get_profile_characteristics(risk_profile)
            
            return {
                "risk_profile": risk_profile,
                "risk_score": risk_score,
                "confidence": confidence,
                "cluster": cluster,
                "profile_characteristics": profile_characteristics,
                "cluster_probabilities": {
                    profile: float(prob) for profile, prob in zip(self.risk_profiles, cluster_proba)
                }
            }
            
        except Exception as e:
            logger.error(f"Risk assessment failed: {e}")
            # Fallback to simple rule-based assessment
            return self._fallback_risk_assessment(user_data)
    
    def _extract_features(self, user_data: Dict[str, Any]) -> List[float]:
        """Extract numerical features from user data"""
        age = float(user_data.get('age', 35))
        risk_tolerance = float(user_data.get('risk_tolerance', 0.5))
        volatility_tolerance = float(user_data.get('volatility_tolerance', 0.5))
        time_horizon = float(user_data.get('time_horizon', 0.5))
        investment_experience = float(user_data.get('investment_experience', 0.5))
        
        # Normalize age to 0-1 range (assuming 18-80 age range)
        age_normalized = (age - 18) / (80 - 18)
        
        return [age_normalized, risk_tolerance, volatility_tolerance, time_horizon, investment_experience]
    
    def _calculate_risk_score(self, features: List[float], cluster: int) -> int:
        """Calculate risk score (0-100) based on features and cluster"""
        # Base risk score from cluster
        base_scores = [25, 50, 75]  # conservative, balanced, aggressive
        
        # Adjust based on individual features
        risk_tolerance = features[1]
        volatility_tolerance = features[2]
        time_horizon = features[3]
        
        # Calculate adjustment factor
        adjustment = (risk_tolerance + volatility_tolerance + time_horizon) / 3
        
        # Apply adjustment to base score
        risk_score = base_scores[cluster] + (adjustment - 0.5) * 50
        
        # Ensure score is within 0-100 range
        return max(0, min(100, int(risk_score)))
    
    def _get_profile_characteristics(self, risk_profile: str) -> Dict[str, Any]:
        """Get characteristics for a given risk profile"""
        characteristics = {
            "conservative": {
                "description": "Low risk tolerance, capital preservation focus",
                "volatility_tolerance": "low",
                "time_horizon": "short_to_medium",
                "expected_return": "3-5% annually",
                "max_drawdown": "5-10%"
            },
            "balanced": {
                "description": "Moderate risk tolerance, balanced growth and preservation",
                "volatility_tolerance": "medium",
                "time_horizon": "medium_to_long",
                "expected_return": "6-8% annually",
                "max_drawdown": "10-20%"
            },
            "aggressive": {
                "description": "High risk tolerance, growth focus",
                "volatility_tolerance": "high",
                "time_horizon": "long",
                "expected_return": "8-12% annually",
                "max_drawdown": "20-40%"
            }
        }
        
        return characteristics.get(risk_profile, {})
    
    def _fallback_risk_assessment(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Fallback risk assessment using simple rules"""
        age = user_data.get('age', 35)
        risk_tolerance = user_data.get('risk_tolerance', 0.5)
        
        # Simple rule-based logic
        if risk_tolerance < 0.3:
            profile = "conservative"
            risk_score = 25
        elif risk_tolerance < 0.7:
            profile = "balanced"
            risk_score = 50
        else:
            profile = "aggressive"
            risk_score = 75
        
        return {
            "risk_profile": profile,
            "risk_score": risk_score,
            "confidence": 0.8,
            "cluster": self.risk_profiles.index(profile),
            "profile_characteristics": self._get_profile_characteristics(profile),
            "cluster_probabilities": {
                profile: 0.8,
                **{p: 0.1 for p in self.risk_profiles if p != profile}
            }
        }
    
    def retrain_model(self, new_data: List[Dict[str, Any]]):
        """Retrain model with new user data"""
        try:
            logger.info("Retraining risk assessment model...")
            
            # Extract features from new data
            X_new = []
            for user_data in new_data:
                features = self._extract_features(user_data)
                X_new.append(features)
            
            if len(X_new) > 0:
                X_new = np.array(X_new)
                X_new_scaled = self.scaler.transform(X_new)
                
                # Combine with existing scaled data
                # Note: In production, you'd want to maintain a proper training dataset
                X_combined = np.vstack([X_new_scaled])
                
                # Retrain model
                self.gmm_model.fit(X_combined)
                
                # Save updated model
                self._save_model()
                
                logger.success("Model retrained successfully")
            else:
                logger.warning("No new data provided for retraining")
                
        except Exception as e:
            logger.error(f"Model retraining failed: {e}")
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the current model"""
        if self.gmm_model is None:
            return {"status": "no_model"}
        
        return {
            "status": "trained",
            "n_components": self.gmm_model.n_components,
            "covariance_type": self.gmm_model.covariance_type,
            "converged": self.gmm_model.converged_,
            "aic": self.gmm_model.aic(X) if hasattr(self, 'X') else None,
            "bic": self.gmm_model.bic(X) if hasattr(self, 'X') else None
        }
