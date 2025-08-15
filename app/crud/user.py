from typing import Optional, List, Dict, Any
from app.models.user import User, UserCreate, UserUpdate, UserPreference, UserPortfolio, UserBehavior
from app.core.database import get_neo4j_session
import uuid
from datetime import datetime
from loguru import logger

async def create_user(user_data: dict) -> User:
    """Create a new user in Neo4j with comprehensive profile"""
    session = get_neo4j_session()
    
    with session:
        # Create user node with enhanced schema
        result = session.run(
            """
            CREATE (u:User {
                id: $id,
                email: $email,
                full_name: $full_name,
                hashed_password: $hashed_password,
                is_active: $is_active,
                risk_tolerance: $risk_tolerance,
                investment_goals: $investment_goals,
                kyc_status: $kyc_status,
                notification_level: $notification_level,
                default_currency: $default_currency,
                theme: $theme,
                created_at: $created_at,
                updated_at: $updated_at
            })
            WITH u
            CREATE (u)-[:HAS_PREFERENCE]->(p:Preference {
                notification_level: $notification_level,
                default_currency: $default_currency,
                theme: $theme,
                preferred_sectors: $preferred_sectors,
                investment_style: $investment_style,
                rebalancing_frequency: $rebalancing_frequency,
                tax_considerations: $tax_considerations,
                created_at: $created_at,
                updated_at: $updated_at
            })
            CREATE (u)-[:HAS_PORTFOLIO]->(port:Portfolio {
                current_value: 0.0,
                preferred_allocation: '60_40',
                total_invested: 0.0,
                total_gains: 0.0,
                created_at: $created_at,
                updated_at: $updated_at
            })
            RETURN u
            """,
            **user_data
        )
        
        user_record = result.single()
        if user_record:
            user_node = user_record["u"]
            return User(
                id=user_node["id"],
                email=user_node["email"],
                full_name=user_node["full_name"],
                is_active=user_node["is_active"],
                risk_tolerance=user_node["risk_tolerance"],
                investment_goals=user_node["investment_goals"],
                kyc_status=user_node["kyc_status"],
                notification_level=user_node["notification_level"],
                default_currency=user_node["default_currency"],
                theme=user_node["theme"],
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            )
        else:
            raise Exception("Failed to create user")

async def get_user_by_email(email: str) -> Optional[User]:
    """Get user by email from Neo4j with full profile"""
    session = get_neo4j_session()
    
    with session:
        result = session.run(
            """
            MATCH (u:User {email: $email})
            OPTIONAL MATCH (u)-[:HAS_PREFERENCE]->(p:Preference)
            OPTIONAL MATCH (u)-[:HAS_PORTFOLIO]->(port:Portfolio)
            RETURN u, p, port
            """,
            email=email
        )
        
        user_record = result.single()
        if user_record:
            user_node = user_record["u"]
            return User(
                id=user_node["id"],
                email=user_node["email"],
                full_name=user_node["full_name"],
                is_active=user_node["is_active"],
                risk_tolerance=user_node["risk_tolerance"],
                investment_goals=user_node["investment_goals"],
                kyc_status=user_node["kyc_status"],
                notification_level=user_node["notification_level"],
                default_currency=user_node["default_currency"],
                theme=user_node["theme"],
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            )
        return None

async def get_user_by_id(user_id: str) -> Optional[User]:
    """Get user by ID from Neo4j with full profile"""
    session = get_neo4j_session()
    
    with session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})
            OPTIONAL MATCH (u)-[:HAS_PREFERENCE]->(p:Preference)
            OPTIONAL MATCH (u)-[:HAS_PORTFOLIO]->(port:Portfolio)
            RETURN u, p, port
            """,
            user_id=user_id
        )
        
        user_record = result.single()
        if user_record:
            user_node = user_record["u"]
            return User(
                id=user_node["id"],
                email=user_node["email"],
                full_name=user_node["full_name"],
                is_active=user_node["is_active"],
                risk_tolerance=user_node["risk_tolerance"],
                investment_goals=user_node["investment_goals"],
                kyc_status=user_node["kyc_status"],
                notification_level=user_node["notification_level"],
                default_currency=user_node["default_currency"],
                theme=user_node["theme"],
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            )
        return None

async def update_user(user_id: str, user_update: UserUpdate) -> Optional[User]:
    """Update user profile in Neo4j"""
    session = get_neo4j_session()
    
    with session:
        # Build dynamic update query
        update_fields = []
        params = {"user_id": user_id, "updated_at": datetime.utcnow()}
        
        for field, value in user_update.dict(exclude_unset=True).items():
            if value is not None:
                update_fields.append(f"u.{field} = ${field}")
                params[field] = value
        
        if not update_fields:
            return await get_user_by_id(user_id)
        
        query = f"""
        MATCH (u:User {{id: $user_id}})
        SET {', '.join(update_fields)}, u.updated_at = $updated_at
        RETURN u
        """
        
        result = session.run(query, **params)
        user_record = result.single()
        
        if user_record:
            return await get_user_by_id(user_id)
        return None

async def get_user_portfolio(user_id: str) -> Optional[Dict[str, Any]]:
    """Get user portfolio with holdings and recommendations"""
    session = get_neo4j_session()
    
    with session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})-[:HAS_PORTFOLIO]->(p:Portfolio)
            OPTIONAL MATCH (u)-[:HOLDS]->(a:Asset)
            OPTIONAL MATCH (rp:RiskProfile {type: u.risk_tolerance})-[:RECOMMENDS]->(r:Asset)
            RETURN {
                profile: properties(u),
                portfolio: {
                    current: collect({symbol: a.symbol, shares: a.shares, avgCost: a.avgCost}),
                    recommended: collect(r.symbol),
                    summary: properties(p)
                }
            } as result
            """,
            user_id=user_id
        )
        
        portfolio_record = result.single()
        if portfolio_record:
            return portfolio_record["result"]
        return None

async def update_user_preferences(user_id: str, preferences: Dict[str, Any]) -> bool:
    """Update user preferences"""
    session = get_neo4j_session()
    
    with session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})-[:HAS_PREFERENCE]->(p:Preference)
            SET p += $preferences, p.updated_at = $updated_at
            RETURN p
            """,
            user_id=user_id,
            preferences=preferences,
            updated_at=datetime.utcnow()
        )
        
        return result.single() is not None

async def create_asset_holding(user_id: str, asset_symbol: str, shares: float, avg_cost: float) -> bool:
    """Create or update asset holding for user"""
    session = get_neo4j_session()
    
    with session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})
            MERGE (a:Asset {symbol: $asset_symbol})
            MERGE (u)-[h:HOLDS]->(a)
            SET h.shares = $shares,
                h.avgCost = $avg_cost,
                h.acquired = $acquired,
                h.updated_at = $updated_at
            RETURN h
            """,
            user_id=user_id,
            asset_symbol=asset_symbol,
            shares=shares,
            avg_cost=avg_cost,
            acquired=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        return result.single() is not None

async def get_similar_users(user_id: str, limit: int = 5) -> List[str]:
    """Find users with similar risk profiles and investment goals"""
    session = get_neo4j_session()
    
    with session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})
            MATCH (similar:User)
            WHERE similar.id <> $user_id
            AND similar.risk_tolerance = u.risk_tolerance
            AND any(goal IN u.investment_goals WHERE goal IN similar.investment_goals)
            RETURN similar.id as user_id
            ORDER BY size([g IN u.investment_goals WHERE g IN similar.investment_goals]) DESC
            LIMIT $limit
            """,
            user_id=user_id,
            limit=limit
        )
        
        return [record["user_id"] for record in result]

async def soft_delete_user(user_id: str) -> bool:
    """Soft delete user (GDPR compliance)"""
    session = get_neo4j_session()
    
    with session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})
            SET u.is_active = false,
                u.deleted_at = $deleted_at,
                u.updated_at = $updated_at
            RETURN u
            """,
            user_id=user_id,
            deleted_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        return result.single() is not None
