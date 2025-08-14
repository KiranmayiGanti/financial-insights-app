#!/usr/bin/env python3
"""
FinBERT Sentiment Analysis Service
Provides financial sentiment analysis using FinBERT model
"""

import os
import logging
from typing import List, Dict, Any, Optional
import numpy as np
from transformers import AutoModel, AutoTokenizer
import torch

logger = logging.getLogger(__name__)

class FinBERTService:
    """FinBERT-based sentiment analysis for financial text"""
    
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self._load_model()
    
    def _load_model(self):
        """Load FinBERT model and tokenizer"""
        try:
            logger.info("Loading FinBERT model...")
            model_name = "yiyanghkust/finbert-tone"
            
            # Load tokenizer
            self.tokenizer = AutoTokenizer.from_pretrained(model_name)
            
            # Load model
            self.model = AutoModel.from_pretrained(model_name)
            self.model.to(self.device)
            self.model.eval()
            
            logger.info(f"FinBERT model loaded successfully on {self.device}")
            
        except Exception as e:
            logger.error(f"Failed to load FinBERT model: {e}")
            raise
    
    def embed_text(self, text: str, max_length: int = 512) -> List[float]:
        """
        Generate embedding for text using FinBERT
        
        Args:
            text: Input text to embed
            max_length: Maximum token length
            
        Returns:
            List of float values representing the embedding
        """
        try:
            if not self.model or not self.tokenizer:
                raise RuntimeError("Model not loaded")
            
            # Tokenize input
            inputs = self.tokenizer(
                text, 
                return_tensors="pt", 
                truncation=True, 
                max_length=max_length,
                padding=True
            )
            
            # Move inputs to device
            inputs = {k: v.to(self.device) for k, v in inputs.items()}
            
            # Generate embeddings
            with torch.no_grad():
                outputs = self.model(**inputs)
                # Use mean pooling of last hidden state
                embeddings = outputs.last_hidden_state.mean(dim=1).squeeze()
                
                # Convert to list and ensure it's 1D
                if embeddings.dim() == 0:
                    embeddings = embeddings.unsqueeze(0)
                
                return embeddings.cpu().numpy().tolist()
                
        except Exception as e:
            logger.error(f"Failed to generate embedding: {e}")
            # Return zero vector as fallback
            return [0.0] * 768  # FinBERT default dimension
    
    def analyze_sentiment(self, text: str) -> Dict[str, Any]:
        """
        Analyze sentiment of financial text
        
        Args:
            text: Financial text to analyze
            
        Returns:
            Dictionary with sentiment analysis results
        """
        try:
            if not self.model or not self.tokenizer:
                raise RuntimeError("Model not loaded")
            
            # Tokenize input
            inputs = self.tokenizer(
                text, 
                return_tensors="pt", 
                truncation=True, 
                max_length=512,
                padding=True
            )
            
            # Move inputs to device
            inputs = {k: v.to(self.device) for k, v in inputs.items()}
            
            # Get model outputs
            with torch.no_grad():
                outputs = self.model(**inputs)
                logits = outputs.logits
                
                # Apply softmax to get probabilities
                probs = torch.softmax(logits, dim=-1)
                
                # FinBERT labels: ['negative', 'neutral', 'positive']
                sentiment_scores = probs.squeeze().cpu().numpy()
                
                # Map to sentiment categories
                sentiment_map = {
                    0: "negative",
                    1: "neutral", 
                    2: "positive"
                }
                
                # Get predicted sentiment
                predicted_idx = np.argmax(sentiment_scores)
                predicted_sentiment = sentiment_map[predicted_idx]
                
                # Calculate confidence
                confidence = float(sentiment_scores[predicted_idx])
                
                # Convert to -1 to 1 scale for compatibility
                sentiment_score = (sentiment_scores[2] - sentiment_scores[0])  # positive - negative
                
                return {
                    "sentiment": predicted_sentiment,
                    "confidence": confidence,
                    "sentiment_score": sentiment_score,  # -1 to 1 scale
                    "probabilities": {
                        "negative": float(sentiment_scores[0]),
                        "neutral": float(sentiment_scores[1]),
                        "positive": float(sentiment_scores[2])
                    }
                }
                
        except Exception as e:
            logger.error(f"Failed to analyze sentiment: {e}")
            return {
                "sentiment": "neutral",
                "confidence": 0.0,
                "sentiment_score": 0.0,
                "probabilities": {
                    "negative": 0.33,
                    "neutral": 0.34,
                    "positive": 0.33
                }
            }
    
    def batch_analyze_sentiment(self, texts: List[str]) -> List[Dict[str, Any]]:
        """
        Analyze sentiment for multiple texts in batch
        
        Args:
            texts: List of texts to analyze
            
        Returns:
            List of sentiment analysis results
        """
        results = []
        for text in texts:
            try:
                sentiment = self.analyze_sentiment(text)
                results.append(sentiment)
            except Exception as e:
                logger.warning(f"Failed to analyze sentiment for text: {e}")
                results.append({
                    "sentiment": "neutral",
                    "confidence": 0.0,
                    "sentiment_score": 0.0,
                    "probabilities": {
                        "negative": 0.33,
                        "neutral": 0.34,
                        "positive": 0.33
                    }
                })
        
        return results
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about the loaded model"""
        if not self.model:
            return {"status": "not_loaded"}
        
        return {
            "status": "loaded",
            "model_name": "yiyanghkust/finbert-tone",
            "device": self.device,
            "embedding_dimension": 768,
            "max_length": 512
        }
    
    def close(self):
        """Clean up model resources"""
        if self.model:
            del self.model
        if self.tokenizer:
            del self.tokenizer
        
        # Clear CUDA cache if available
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        
        logger.info("FinBERT service resources cleaned up")

# Convenience function for quick sentiment analysis
def analyze_financial_sentiment(text: str) -> float:
    """
    Quick sentiment analysis function
    
    Args:
        text: Financial text to analyze
        
    Returns:
        Sentiment score from -1 (negative) to 1 (positive)
    """
    try:
        service = FinBERTService()
        result = service.analyze_sentiment(text)
        service.close()
        return result["sentiment_score"]
    except Exception as e:
        logger.error(f"Quick sentiment analysis failed: {e}")
        return 0.0
