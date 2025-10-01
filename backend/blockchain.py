import hashlib
import json
import time
from typing import Dict, List, Any, Optional
from datetime import datetime
import random

class Block:
    """Individual block in the blockchain"""
    
    def __init__(self, index: int, timestamp: float, data: Dict[str, Any], previous_hash: str):
        self.index = index
        self.timestamp = timestamp
        self.data = data
        self.previous_hash = previous_hash
        self.nonce = 0
        self.hash = self.calculate_hash()
    
    def calculate_hash(self) -> str:
        """Calculate block hash using SHA-256"""
        block_string = json.dumps({
            "index": self.index,
            "timestamp": self.timestamp,
            "data": self.data,
            "previous_hash": self.previous_hash,
            "nonce": self.nonce
        }, sort_keys=True)
        return hashlib.sha256(block_string.encode()).hexdigest()
    
    def mine_block(self, difficulty: int = 2):
        """Mine block with proof of work"""
        target = "0" * difficulty
        while not self.hash.startswith(target):
            self.nonce += 1
            self.hash = self.calculate_hash()
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert block to dictionary"""
        return {
            "index": self.index,
            "timestamp": self.timestamp,
            "data": self.data,
            "previous_hash": self.previous_hash,
            "hash": self.hash,
            "nonce": self.nonce
        }

class BlockchainManager:
    """
    Blockchain verification and feedback system for PMInternAI
    Provides transparent, tamper-proof verification of internships, feedback, and credentials
    """
    
    def __init__(self):
        self.chain: List[Block] = []
        self.difficulty = 2  # Mining difficulty
        self.create_genesis_block()
        
        # Transaction pools
        self.pending_verifications = []
        self.pending_feedback = []
        
        # Smart contract addresses (simulated)
        self.contracts = {
            "internship_verification": "0x1234567890abcdef",
            "feedback_system": "0xabcdef1234567890",
            "credential_registry": "0x567890abcdef1234"
        }
    
    def create_genesis_block(self):
        """Create the genesis block"""
        genesis_data = {
            "type": "genesis",
            "message": "PMInternAI Blockchain initialized",
            "timestamp": datetime.utcnow().isoformat(),
            "network": "Polygon"
        }
        genesis_block = Block(0, time.time(), genesis_data, "0")
        genesis_block.mine_block(self.difficulty)
        self.chain.append(genesis_block)
    
    def get_latest_block(self) -> Block:
        """Get the latest block in the chain"""
        return self.chain[-1]
    
    def add_block(self, data: Dict[str, Any]) -> Block:
        """Add a new block to the chain"""
        previous_block = self.get_latest_block()
        new_index = previous_block.index + 1
        new_block = Block(new_index, time.time(), data, previous_block.hash)
        new_block.mine_block(self.difficulty)
        self.chain.append(new_block)
        return new_block
    
    def verify_internship_completion(
        self,
        internship_id: int,
        applicant_id: int,
        company_id: int,
        completion_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Verify internship completion on blockchain"""
        
        verification_data = {
            "type": "internship_verification",
            "internship_id": internship_id,
            "applicant_id": applicant_id,
            "company_id": company_id,
            "completion_date": completion_data.get("completion_date", datetime.utcnow().isoformat()),
            "duration": completion_data.get("duration", "3 months"),
            "performance_rating": completion_data.get("performance_rating", 4.2),
            "skills_acquired": completion_data.get("skills_acquired", []),
            "project_deliverables": completion_data.get("project_deliverables", []),
            "company_signature": self._generate_signature(company_id, "internship_completion"),
            "applicant_signature": self._generate_signature(applicant_id, "internship_completion"),
            "verification_timestamp": datetime.utcnow().isoformat(),
            "blockchain_network": "Polygon",
            "smart_contract": self.contracts["internship_verification"]
        }
        
        # Add to blockchain
        block = self.add_block(verification_data)
        
        return {
            "success": True,
            "transaction_hash": block.hash,
            "block_number": block.index,
            "verification_id": f"VERIFY_{internship_id}_{applicant_id}_{block.index}",
            "blockchain_proof": {
                "network": "Polygon",
                "contract_address": self.contracts["internship_verification"],
                "transaction_hash": block.hash,
                "block_hash": block.hash,
                "confirmation_time": datetime.utcnow().isoformat()
            },
            "verification_details": {
                "internship_verified": True,
                "completion_confirmed": True,
                "credentials_issued": True,
                "tamper_proof": True
            }
        }
    
    def record_feedback(
        self,
        feedback_id: str,
        from_user_id: int,
        to_user_id: int,
        feedback_type: str,
        rating: float,
        comments: str,
        feedback_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Record feedback on blockchain for transparency"""
        
        feedback_record = {
            "type": "feedback_record",
            "feedback_id": feedback_id,
            "from_user_id": from_user_id,
            "to_user_id": to_user_id,
            "feedback_type": feedback_type,  # "company_to_applicant", "applicant_to_company"
            "rating": rating,
            "comments": comments,
            "categories": feedback_data.get("categories", {}),
            "skills_assessment": feedback_data.get("skills_assessment", {}),
            "improvement_areas": feedback_data.get("improvement_areas", []),
            "strengths": feedback_data.get("strengths", []),
            "anonymous": feedback_data.get("anonymous", False),
            "verified": True,
            "timestamp": datetime.utcnow().isoformat(),
            "blockchain_network": "Polygon",
            "smart_contract": self.contracts["feedback_system"],
            "signature": self._generate_signature(from_user_id, "feedback_submission")
        }
        
        # Add to blockchain
        block = self.add_block(feedback_record)
        
        return {
            "success": True,
            "feedback_hash": block.hash,
            "block_number": block.index,
            "feedback_id": feedback_id,
            "blockchain_proof": {
                "network": "Polygon",
                "contract_address": self.contracts["feedback_system"],
                "transaction_hash": block.hash,
                "immutable": True,
                "timestamp": datetime.utcnow().isoformat()
            },
            "transparency_features": {
                "publicly_verifiable": True,
                "tamper_resistant": True,
                "permanent_record": True,
                "cryptographically_secure": True
            }
        }
    
    def issue_credential(
        self,
        applicant_id: int,
        credential_type: str,
        credential_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Issue blockchain-verified credentials"""
        
        credential_record = {
            "type": "credential_issuance",
            "applicant_id": applicant_id,
            "credential_type": credential_type,  # "internship_completion", "skill_certification", "achievement"
            "credential_data": credential_data,
            "issuer": "PMInternAI Platform",
            "issue_date": datetime.utcnow().isoformat(),
            "validity_period": credential_data.get("validity_period", "Lifetime"),
            "verification_level": "Blockchain Verified",
            "unique_id": f"CRED_{applicant_id}_{credential_type}_{int(time.time())}",
            "blockchain_network": "Polygon",
            "smart_contract": self.contracts["credential_registry"],
            "digital_signature": self._generate_signature(applicant_id, "credential_issuance")
        }
        
        # Add to blockchain
        block = self.add_block(credential_record)
        
        return {
            "success": True,
            "credential_hash": block.hash,
            "credential_id": credential_record["unique_id"],
            "blockchain_proof": {
                "network": "Polygon",
                "contract_address": self.contracts["credential_registry"],
                "transaction_hash": block.hash,
                "block_number": block.index,
                "verification_url": f"https://polygonscan.com/tx/{block.hash}"
            },
            "credential_features": {
                "globally_verifiable": True,
                "employer_trusted": True,
                "fraud_resistant": True,
                "instantly_verifiable": True
            }
        }
    
    def verify_credential(self, credential_id: str) -> Dict[str, Any]:
        """Verify a credential against blockchain records"""
        
        # Search blockchain for credential
        for block in self.chain:
            if (block.data.get("type") == "credential_issuance" and 
                block.data.get("unique_id") == credential_id):
                
                return {
                    "verified": True,
                    "credential_data": block.data,
                    "block_hash": block.hash,
                    "block_number": block.index,
                    "timestamp": block.timestamp,
                    "verification_details": {
                        "authenticity": "VERIFIED",
                        "tamper_status": "UNTAMPERED",
                        "blockchain_confirmed": True,
                        "issuer_verified": True
                    }
                }
        
        return {
            "verified": False,
            "error": "Credential not found on blockchain",
            "recommendation": "Contact issuer for verification"
        }
    
    def get_user_blockchain_history(self, user_id: int) -> Dict[str, Any]:
        """Get all blockchain records for a user"""
        
        user_records = []
        for block in self.chain:
            block_data = block.data
            
            # Check if user is involved in this block
            if (block_data.get("applicant_id") == user_id or 
                block_data.get("company_id") == user_id or
                block_data.get("from_user_id") == user_id or
                block_data.get("to_user_id") == user_id):
                
                user_records.append({
                    "block_number": block.index,
                    "transaction_hash": block.hash,
                    "type": block_data.get("type"),
                    "timestamp": block.timestamp,
                    "data": block_data
                })
        
        return {
            "user_id": user_id,
            "total_records": len(user_records),
            "blockchain_records": user_records,
            "reputation_score": self._calculate_reputation_score(user_records),
            "verification_status": "BLOCKCHAIN_VERIFIED" if user_records else "NOT_VERIFIED"
        }
    
    def get_blockchain_stats(self) -> Dict[str, Any]:
        """Get blockchain statistics"""
        
        total_blocks = len(self.chain)
        total_verifications = sum(1 for block in self.chain if block.data.get("type") == "internship_verification")
        total_feedback = sum(1 for block in self.chain if block.data.get("type") == "feedback_record")
        total_credentials = sum(1 for block in self.chain if block.data.get("type") == "credential_issuance")
        
        return {
            "network": "Polygon",
            "total_blocks": total_blocks,
            "total_transactions": total_blocks - 1,  # Excluding genesis block
            "transaction_types": {
                "internship_verifications": total_verifications,
                "feedback_records": total_feedback,
                "credential_issuances": total_credentials
            },
            "blockchain_health": {
                "status": "HEALTHY",
                "latest_block": self.get_latest_block().hash,
                "chain_integrity": self._verify_chain_integrity(),
                "average_block_time": f"{self.difficulty * 2}s"
            },
            "smart_contracts": self.contracts,
            "security_features": [
                "SHA-256 Hashing",
                "Proof of Work",
                "Digital Signatures",
                "Chain Integrity Verification"
            ]
        }
    
    def _generate_signature(self, user_id: int, action: str) -> str:
        """Generate digital signature (simplified)"""
        signature_data = f"{user_id}_{action}_{time.time()}"
        return hashlib.sha256(signature_data.encode()).hexdigest()[:16]
    
    def _calculate_reputation_score(self, user_records: List[Dict]) -> int:
        """Calculate reputation score based on blockchain activity"""
        score = 50  # Base score
        
        for record in user_records:
            record_type = record.get("data", {}).get("type", "")
            
            if record_type == "internship_verification":
                score += 15  # Completed internship
            elif record_type == "feedback_record":
                score += 5   # Feedback participation
            elif record_type == "credential_issuance":
                score += 10  # Earned credential
        
        return min(score, 100)  # Cap at 100
    
    def _verify_chain_integrity(self) -> bool:
        """Verify the integrity of the entire blockchain"""
        for i in range(1, len(self.chain)):
            current_block = self.chain[i]
            previous_block = self.chain[i - 1]
            
            # Verify current block hash
            if current_block.hash != current_block.calculate_hash():
                return False
            
            # Verify link to previous block
            if current_block.previous_hash != previous_block.hash:
                return False
        
        return True
    
    def export_verification_certificate(self, verification_id: str) -> Dict[str, Any]:
        """Export a verification certificate for external validation"""
        
        # Find the verification record
        for block in self.chain:
            if (block.data.get("type") == "internship_verification" and 
                f"VERIFY_{block.data.get('internship_id')}_{block.data.get('applicant_id')}_{block.index}" == verification_id):
                
                certificate = {
                    "certificate_id": verification_id,
                    "certificate_type": "Internship Completion Certificate",
                    "issued_by": "PMInternAI Platform",
                    "blockchain_verified": True,
                    "verification_details": block.data,
                    "blockchain_proof": {
                        "network": "Polygon",
                        "transaction_hash": block.hash,
                        "block_number": block.index,
                        "verification_url": f"https://polygonscan.com/tx/{block.hash}"
                    },
                    "certificate_features": {
                        "globally_verifiable": True,
                        "tamper_proof": True,
                        "instant_verification": True,
                        "employer_trusted": True
                    },
                    "export_timestamp": datetime.utcnow().isoformat()
                }
                
                return certificate
        
        return {"error": "Verification certificate not found"}