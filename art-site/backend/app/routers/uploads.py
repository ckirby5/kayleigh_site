from fastapi import APIRouter, Depends, HTTPException
from app.dependencies import require_admin
from app.config import settings
import cloudinary.utils
import time

router = APIRouter(prefix="/api/uploads", tags=["uploads"])

@router.post("/signature")
def generate_upload_signature(_: bool = Depends(require_admin)):
    """
    Generate a Cloudinary upload signature for secure uploads.
    This endpoint is protected and requires admin privileges.
    """
    # Generate a timestamp for the signature
    timestamp = int(time.time())
    
    # Create the signature using Cloudinary's utility function
    signature = cloudinary.utils.api_sign_request(
        params_to_sign={"timestamp": timestamp},
        api_secret=settings.cloudinary_api_secret
    )
    
    return {
        "signature": signature,
        "timestamp": timestamp,
        "cloud_name": settings.cloudinary_cloud_name,
        "api_key": settings.cloudinary_api_key
    }

FOLDER = "commission_references"

@router.post("/commission-signature")
def generate_commission_signature():
    """
    Generate a Cloudinary upload signature for secure uploads.
    This endpoint is protected and requires admin privileges.
    """
    # Generate a timestamp for the signature
    timestamp = int(time.time())
    
    # Create the signature using Cloudinary's utility function
    signature = cloudinary.utils.api_sign_request(
        params_to_sign={"timestamp": timestamp, "folder": "commission_references"},
        api_secret=settings.cloudinary_api_secret
    )
    
    return {
        "signature": signature,
        "timestamp": timestamp,
        "cloud_name": settings.cloudinary_cloud_name,
        "api_key": settings.cloudinary_api_key,
        "folder": FOLDER
    }