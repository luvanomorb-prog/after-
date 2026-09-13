# backend/src/agents/memory_agent.py
import sys
import os

# إضافة المسار
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from typing import Dict, Any, List
from uuid import UUID
from sqlalchemy.orm import Session
from datetime import datetime

from src.agents.base_agent import BaseAgent

from src.models.memory_graph import (
    MemoryNode,
    MemoryEdge,
    ConversationSession,
    ConversationMessage,
)

from src.models.digital_self import DigitalSelf
from src.models.enums import SourceType, UncertaintyLevel

class MemoryAgent(BaseAgent):
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        action = input_data.get("action")
        
        if action == "create_node":
            return await self.create_node(input_data)
        elif action == "create_edge":
            return await self.create_edge(input_data)
        elif action == "get_node":
            return await self.get_node(input_data)
        elif action == "get_related_nodes":
            return await self.get_related_nodes(input_data)
        elif action == "search_memory":
            return await self.search_memory(input_data)
        elif action == "get_timeline":
            return await self.get_timeline(input_data)
        elif action == "store_conversation":
            return await self.store_conversation(input_data)
        else:
            return {"error": f"Unknown action: {action}"}
    
    async def create_node(self, data: Dict[str, Any]) -> Dict[str, Any]:
        digital_self_id = data.get("digital_self_id")
        node_type = data.get("node_type")
        
        if not digital_self_id or not node_type:
            return {"error": "Missing required fields: digital_self_id, node_type"}
        
        node = MemoryNode(
            digital_self_id=digital_self_id,
            node_type=node_type,
            name=data.get("name"),
            description=data.get("description"),
            properties=data.get("properties", {}),
            emotional_significance=data.get("emotional_significance", 0.0),
            source_type=data.get("source_type", SourceType.DIRECT),
            source_description=data.get("source_description"),
            start_year=data.get("start_year"),
            end_year=data.get("end_year"),
            is_ongoing=data.get("is_ongoing", False),
            uncertainty=data.get("uncertainty", UncertaintyLevel.LOW)
        )
        
        self.db.add(node)
        self.db.commit()
        self.db.refresh(node)
        
        return {
            "success": True,
            "node_id": str(node.id),
            "node": {
                "id": str(node.id),
                "type": node.node_type,
                "name": node.name,
                "description": node.description
            }
        }
    
    async def create_edge(self, data: Dict[str, Any]) -> Dict[str, Any]:
        digital_self_id = data.get("digital_self_id")
        source_node_id = data.get("source_node_id")
        target_node_id = data.get("target_node_id")
        relation_type = data.get("relation_type")
        
        if not all([digital_self_id, source_node_id, target_node_id, relation_type]):
            return {"error": "Missing required fields"}
        
        edge = MemoryEdge(
            digital_self_id=digital_self_id,
            source_node_id=source_node_id,
            target_node_id=target_node_id,
            relation_type=relation_type,
            description=data.get("description"),
            properties=data.get("properties", {}),
            strength=data.get("strength", 0.5),
            source_type=data.get("source_type", SourceType.DIRECT),
            uncertainty=data.get("uncertainty", UncertaintyLevel.LOW)
        )
        
        self.db.add(edge)
        self.db.commit()
        self.db.refresh(edge)
        
        return {
            "success": True,
            "edge_id": str(edge.id),
            "relation_type": edge.relation_type
        }
    
    async def get_node(self, data: Dict[str, Any]) -> Dict[str, Any]:
        node_id = data.get("node_id")
        
        if not node_id:
            return {"error": "Missing node_id"}
        
        node = self.db.query(MemoryNode).filter(MemoryNode.id == node_id).first()
        
        if not node:
            return {"error": "Node not found"}
        
        return {
            "success": True,
            "node": {
                "id": str(node.id),
                "type": node.node_type,
                "name": node.name,
                "description": node.description,
                "properties": node.properties,
                "emotional_significance": node.emotional_significance,
                "source_type": node.source_type,
                "start_year": node.start_year,
                "end_year": node.end_year,
                "is_ongoing": node.is_ongoing
            }
        }
    
    async def get_related_nodes(self, data: Dict[str, Any]) -> Dict[str, Any]:
        node_id = data.get("node_id")
        relation_type = data.get("relation_type")
        
        if not node_id:
            return {"error": "Missing node_id"}
        
        query = self.db.query(MemoryEdge).filter(
            MemoryEdge.source_node_id == node_id
        )
        
        if relation_type:
            query = query.filter(MemoryEdge.relation_type == relation_type)
        
        edges = query.all()
        
        related_nodes = []
        for edge in edges:
            target = self.db.query(MemoryNode).filter(MemoryNode.id == edge.target_node_id).first()
            if target:
                related_nodes.append({
                    "node": {
                        "id": str(target.id),
                        "type": target.node_type,
                        "name": target.name,
                        "description": target.description
                    },
                    "relation_type": edge.relation_type,
                    "strength": edge.strength
                })
        
        return {
            "success": True,
            "related_nodes": related_nodes
        }
    
    async def search_memory(self, data: Dict[str, Any]) -> Dict[str, Any]:
        digital_self_id = data.get("digital_self_id")
        query_text = data.get("query")
        node_type = data.get("node_type")
        
        if not digital_self_id or not query_text:
            return {"error": "Missing required fields"}
        
        query = self.db.query(MemoryNode).filter(
            MemoryNode.digital_self_id == digital_self_id
        )
        
        if node_type:
            query = query.filter(MemoryNode.node_type == node_type)
        
        query = query.filter(
            (MemoryNode.name.ilike(f"%{query_text}%")) |
            (MemoryNode.description.ilike(f"%{query_text}%"))
        )
        
        nodes = query.limit(20).all()
        
        return {
            "success": True,
            "results": [
                {
                    "id": str(node.id),
                    "type": node.node_type,
                    "name": node.name,
                    "description": node.description,
                    "emotional_significance": node.emotional_significance
                }
                for node in nodes
            ]
        }
    
    async def get_timeline(self, data: Dict[str, Any]) -> Dict[str, Any]:
        digital_self_id = data.get("digital_self_id")
        
        if not digital_self_id:
            return {"error": "Missing digital_self_id"}
        
        nodes = self.db.query(MemoryNode).filter(
            MemoryNode.digital_self_id == digital_self_id,
            MemoryNode.start_year.isnot(None)
        ).order_by(MemoryNode.start_year).all()
        
        timeline = []
        for node in nodes:
            timeline.append({
                "year": node.start_year,
                "end_year": node.end_year,
                "type": node.node_type,
                "name": node.name,
                "description": node.description,
                "is_ongoing": node.is_ongoing,
                "emotional_significance": node.emotional_significance
            })
        
        return {"success": True, "timeline": timeline}
    
    async def store_conversation(self, data: Dict[str, Any]) -> Dict[str, Any]:
        digital_self_id = data.get("digital_self_id")
        session_type = data.get("session_type", "conversation")
        messages = data.get("messages", [])
        context = data.get("context", {})
        
        if not digital_self_id:
            return {"error": "Missing digital_self_id"}
        
        session = ConversationSession(
            digital_self_id=digital_self_id,
            session_type=session_type,
            context=context,
            summary=data.get("summary")
        )
        self.db.add(session)
        self.db.flush()
        
        for msg in messages:
            message = ConversationMessage(
                session_id=session.id,
                sender_type=msg.get("sender_type"),
                content=msg.get("content"),
                sentiment=msg.get("sentiment"),
                extracted_entities=msg.get("extracted_entities", []),
                meta_data=msg.get("meta_data", {})
            )
            self.db.add(message)
        
        self.db.commit()
        
        return {
            "success": True,
            "session_id": str(session.id),
            "message_count": len(messages)
        }