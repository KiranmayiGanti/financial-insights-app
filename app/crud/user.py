from typing import Optional, List
from app.models.user import User, UserCreate, UserUpdate
from app.core.database import get_neo4j_driver
import uuid
from datetime import datetime

async def create_user(user_data: dict) -> User:
    """Create a new user in Neo4j"""
    driver = get_neo4j_driver()
    
    with driver.session() as session:
        # Create user node
        result = session.run(
            """
            CREATE (u:User {
                id: $id,
                email: $email,
                full_name: $full_name,
                hashed_password: $hashed_password,
                is_active: $is_active,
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
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            )
        else:
            raise Exception("Failed to create user")

async def get_user_by_email(email: str) -> Optional[User]:
    """Get user by email from Neo4j"""
    driver = get_neo4j_driver()
    
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {email: $email})
            RETURN u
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
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            )
        return None

async def get_user_by_id(user_id: str) -> Optional[User]:
    """Get user by ID from Neo4j"""
    driver = get_neo4j_driver()
    
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})
            RETURN u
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
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            )
        return None

async def update_user(user_id: str, user_update: UserUpdate) -> Optional[User]:
    """Update user in Neo4j"""
    driver = get_neo4j_driver()
    
    # Build update query dynamically
    update_fields = []
    params = {"user_id": user_id, "updated_at": datetime.utcnow()}
    
    if user_update.email is not None:
        update_fields.append("u.email = $email")
        params["email"] = user_update.email
    
    if user_update.full_name is not None:
        update_fields.append("u.full_name = $full_name")
        params["full_name"] = user_update.full_name
    
    if user_update.is_active is not None:
        update_fields.append("u.is_active = $is_active")
        params["is_active"] = user_update.is_active
    
    if not update_fields:
        return await get_user_by_id(user_id)
    
    update_fields.append("u.updated_at = $updated_at")
    
    with driver.session() as session:
        result = session.run(
            f"""
            MATCH (u:User {{id: $user_id}})
            SET {', '.join(update_fields)}
            RETURN u
            """,
            **params
        )
        
        user_record = result.single()
        if user_record:
            user_node = user_record["u"]
            return User(
                id=user_node["id"],
                email=user_node["email"],
                full_name=user_node["full_name"],
                is_active=user_node["is_active"],
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            )
        return None

async def delete_user(user_id: str) -> bool:
    """Delete user from Neo4j"""
    driver = get_neo4j_driver()
    
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User {id: $user_id})
            DETACH DELETE u
            RETURN count(u) as deleted
            """,
            user_id=user_id
        )
        
        deleted_record = result.single()
        return deleted_record["deleted"] > 0 if deleted_record else False

async def list_users(skip: int = 0, limit: int = 100) -> List[User]:
    """List users from Neo4j with pagination"""
    driver = get_neo4j_driver()
    
    with driver.session() as session:
        result = session.run(
            """
            MATCH (u:User)
            RETURN u
            ORDER BY u.created_at DESC
            SKIP $skip
            LIMIT $limit
            """,
            skip=skip,
            limit=limit
        )
        
        users = []
        for record in result:
            user_node = record["u"]
            users.append(User(
                id=user_node["id"],
                email=user_node["email"],
                full_name=user_node["full_name"],
                is_active=user_node["is_active"],
                created_at=user_node["created_at"],
                updated_at=user_node["updated_at"]
            ))
        
        return users
