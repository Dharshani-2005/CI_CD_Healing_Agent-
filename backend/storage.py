"""
Storage service for persisting job data, errors, and results
"""
import json
import os
from typing import Dict, Any, List, Optional
from datetime import datetime
from pathlib import Path

class StorageService:
    """Service for storing and retrieving job data"""
    
    def __init__(self, storage_dir: str = "data"):
        self.storage_dir = Path(storage_dir)
        self.jobs_dir = self.storage_dir / "jobs"
        self.errors_dir = self.storage_dir / "errors"
        self.results_dir = self.storage_dir / "results"
        
        # Create directories if they don't exist
        self.jobs_dir.mkdir(parents=True, exist_ok=True)
        self.errors_dir.mkdir(parents=True, exist_ok=True)
        self.results_dir.mkdir(parents=True, exist_ok=True)
    
    def save_job(self, job_id: str, job_data: Dict[str, Any]) -> bool:
        """Save job data to disk"""
        try:
            file_path = self.jobs_dir / f"{job_id}.json"
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(job_data, f, indent=2, default=str)
            return True
        except Exception as e:
            print(f"Error saving job {job_id}: {e}")
            return False
    
    def load_job(self, job_id: str) -> Optional[Dict[str, Any]]:
        """Load job data from disk"""
        try:
            file_path = self.jobs_dir / f"{job_id}.json"
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            return None
        except Exception as e:
            print(f"Error loading job {job_id}: {e}")
            return None
    
    def save_error(self, job_id: str, error_data: Dict[str, Any]) -> bool:
        """Save error data for a specific URL/job"""
        try:
            timestamp = datetime.utcnow().isoformat()
            error_entry = {
                "job_id": job_id,
                "timestamp": timestamp,
                **error_data
            }
            
            # Save to job-specific error file
            file_path = self.errors_dir / f"{job_id}_errors.json"
            
            # Load existing errors if file exists
            errors = []
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    errors = json.load(f)
            
            # Append new error
            errors.append(error_entry)
            
            # Save updated errors
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(errors, f, indent=2, default=str)
            
            return True
        except Exception as e:
            print(f"Error saving error data for job {job_id}: {e}")
            return False
    
    def get_errors(self, job_id: str) -> List[Dict[str, Any]]:
        """Get all errors for a specific job"""
        try:
            file_path = self.errors_dir / f"{job_id}_errors.json"
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            return []
        except Exception as e:
            print(f"Error loading errors for job {job_id}: {e}")
            return []
    
    def save_result(self, job_id: str, result_data: Dict[str, Any]) -> bool:
        """Save final result data"""
        try:
            file_path = self.results_dir / f"{job_id}_result.json"
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(result_data, f, indent=2, default=str)
            return True
        except Exception as e:
            print(f"Error saving result for job {job_id}: {e}")
            return False
    
    def get_result(self, job_id: str) -> Optional[Dict[str, Any]]:
        """Get final result for a specific job"""
        try:
            file_path = self.results_dir / f"{job_id}_result.json"
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            return None
        except Exception as e:
            print(f"Error loading result for job {job_id}: {e}")
            return None
    
    def get_all_jobs(self) -> List[Dict[str, Any]]:
        """Get all jobs"""
        jobs = []
        try:
            for file_path in self.jobs_dir.glob("*.json"):
                with open(file_path, 'r', encoding='utf-8') as f:
                    job_data = json.load(f)
                    jobs.append(job_data)
            return sorted(jobs, key=lambda x: x.get('created_at', ''), reverse=True)
        except Exception as e:
            print(f"Error loading all jobs: {e}")
            return []
    
    def save_url_errors(self, url: str, errors: List[Dict[str, Any]]) -> bool:
        """Save errors associated with a specific URL"""
        try:
            # Create safe filename from URL
            safe_filename = url.replace('https://', '').replace('http://', '').replace('/', '_').replace(':', '_')
            file_path = self.errors_dir / f"url_{safe_filename}.json"
            
            error_data = {
                "url": url,
                "timestamp": datetime.utcnow().isoformat(),
                "errors": errors
            }
            
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump(error_data, f, indent=2, default=str)
            
            return True
        except Exception as e:
            print(f"Error saving URL errors: {e}")
            return False
    
    def get_url_errors(self, url: str) -> Optional[Dict[str, Any]]:
        """Get errors for a specific URL"""
        try:
            safe_filename = url.replace('https://', '').replace('http://', '').replace('/', '_').replace(':', '_')
            file_path = self.errors_dir / f"url_{safe_filename}.json"
            
            if file_path.exists():
                with open(file_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            return None
        except Exception as e:
            print(f"Error loading URL errors: {e}")
            return None
    
    def cleanup_old_jobs(self, days: int = 30) -> int:
        """Clean up jobs older than specified days"""
        try:
            from datetime import timedelta
            cutoff_date = datetime.utcnow() - timedelta(days=days)
            deleted_count = 0
            
            for file_path in self.jobs_dir.glob("*.json"):
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        job_data = json.load(f)
                    
                    created_at = datetime.fromisoformat(job_data.get('created_at', ''))
                    if created_at < cutoff_date:
                        file_path.unlink()
                        deleted_count += 1
                        
                        # Also delete associated errors and results
                        job_id = job_data.get('job_id')
                        if job_id:
                            error_file = self.errors_dir / f"{job_id}_errors.json"
                            result_file = self.results_dir / f"{job_id}_result.json"
                            
                            if error_file.exists():
                                error_file.unlink()
                            if result_file.exists():
                                result_file.unlink()
                except Exception as e:
                    print(f"Error processing file {file_path}: {e}")
                    continue
            
            return deleted_count
        except Exception as e:
            print(f"Error during cleanup: {e}")
            return 0
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get storage statistics"""
        try:
            jobs = self.get_all_jobs()
            
            total_jobs = len(jobs)
            completed = sum(1 for j in jobs if j.get('status') == 'completed')
            failed = sum(1 for j in jobs if j.get('status') == 'failed')
            processing = sum(1 for j in jobs if j.get('status') == 'processing')
            
            total_errors = sum(len(self.get_errors(j.get('job_id', ''))) for j in jobs)
            
            return {
                "total_jobs": total_jobs,
                "completed_jobs": completed,
                "failed_jobs": failed,
                "processing_jobs": processing,
                "total_errors_logged": total_errors,
                "storage_location": str(self.storage_dir.absolute())
            }
        except Exception as e:
            print(f"Error getting statistics: {e}")
            return {}
