from fastapi import FastAPI, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import os
import logging


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Lost and Found API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/favicon.ico")
async def favicon():
    return FileResponse("static/favicon.ico")

@app.get("/", response_class=HTMLResponse)
async def serve_index():
    try:
        with open("static/index.html", "r", encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Frontend not found. Ensure static/index.html exists.")





sampleItems = [
    {
        "id": 1,
        "name": "Water Bottle",
        "category": "accessories",
        "description": "Black water bottle with GCET logo sticker",
        "location": "main-building",
        "date": "2023-10-15",
        "status": "found",
        "image": "https://images.pexels.com/photos/1000084/pexels-photo-1000084.jpeg",
        "contact": "admin@college.edu",
        "claimed_date": None,
    },
    {
        "id": 2,
        "name": "Set of Keys",
        "category": "accessories",
        "description": "3 keys with a blue car keychain",
        "location": "cafeteria",
        "date": "2023-10-14",
        "status": "claimed",
        "claimed_date": "2023-10-16",
        "image": "https://www.shutterstock.com/image-photo/set-keys-yellow-house-isolated-260nw-201244715.jpg",
        "contact": "security@college.edu",
    },
]

logged_in_users = {}  



class Item(BaseModel):
    id: Optional[int] = None
    name: str
    category: str
    description: str
    location: str
    date: str
    status: str
    image: Optional[str] = ""
    contact: str
    claimed_date: Optional[str] = None

    class Config:
        extra = "ignore"



@app.get("/items")
def get_items(status: Optional[str] = None, category: Optional[str] = None):
    items = sampleItems
    if status:
        items = [item for item in items if item["status"].lower() == status.lower()]
    if category:
        items = [item for item in items if item["category"].lower() == category.lower()]
    return {"success": True, "data": items}


@app.get("/items/{item_id}")
def get_item(item_id: int):
    for item in sampleItems:
        if item["id"] == item_id:
            return {"success": True, "data": item}
    raise HTTPException(status_code=404, detail="Item not found")


@app.post("/items")
def add_item(item: Item):
    try:
        new_id = max([i["id"] for i in sampleItems], default=0) + 1
        try:
            parsed_date = datetime.strptime(item.date, "%Y-%m-%d").date()
        except ValueError:
            raise HTTPException(status_code=422, detail="Invalid date format. Use YYYY-MM-DD.")

        new_item = {
            "id": new_id,
            "name": item.name,
            "category": item.category,
            "description": item.description,
            "location": item.location,
            "date": parsed_date.isoformat(),
            "status": item.status,
            "image": item.image or "",
            "contact": item.contact,
            "claimed_date": None,
        }

        sampleItems.append(new_item)
        logger.info(f"Added item: {new_item['name']}")
        return {"success": True, "message": "Item added successfully", "data": new_item}
    except Exception as e:
        logger.error(f"Error adding item: {str(e)}")
        raise HTTPException(status_code=422, detail=f"Failed to add item: {str(e)}")


@app.post("/items/{item_id}/claim")
def claim_item(item_id: int):
    for item in sampleItems:
        if item["id"] == item_id:
            if item["status"] in ["found", "lost"]:
                item["status"] = "claimed"
                item["claimed_date"] = datetime.now().strftime("%Y-%m-%d")
                logger.info(f"Item {item_id} claimed")
                return {"success": True, "message": "Item claimed successfully", "data": item}
            else:
                raise HTTPException(status_code=400, detail="Item cannot be claimed")
    raise HTTPException(status_code=404, detail="Item not found")


@app.delete("/items/{item_id}")
def delete_item(item_id: int):
    global sampleItems
    original_len = len(sampleItems)
    sampleItems = [item for item in sampleItems if item["id"] != item_id]
    if len(sampleItems) == original_len:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"success": True, "message": f"Item {item_id} deleted successfully"}


@app.post("/report")
def report_item(
    name: str = Form(...),
    category: str = Form(...),
    description: str = Form(...),
    location: str = Form(...),
    date: str = Form(...),
    status: str = Form(...),
):
    try:
        datetime.strptime(date, "%Y-%m-%d").date()
        logger.info(f"Report submitted: {name} on {date}")
    except ValueError:
        logger.warning("Invalid date in report")
    return {"success": True, "message": "Report submitted successfully!"}


@app.post("/contact")
def contact_us(
    name: str = Form(...),
    email: str = Form(...),
    message: str = Form(...),
):
    logger.info(f"Contact from {name} ({email}): {message}")
    return {"success": True, "message": "Message sent successfully!"}



@app.post("/signup")
def signup(
    username: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
):
    if email in logged_in_users:
        return {"success": False, "message": "Email already registered"}
    logged_in_users[email] = True
    logger.info(f"Signup: {username} ({email})")
    return {"success": True, "message": "Signup successful", "user": {"username": username, "email": email}}


@app.post("/login")
def login(
    email: str = Form(...),
    password: str = Form(...),
):
    if email in logged_in_users:
        logger.info(f"Login: {email}")
        return {"success": True, "message": "Login successful", "user": {"email": email}}
    else:
        return {"success": False, "message": "Invalid credentials"}


@app.post("/logout")
def logout(email: str = Form(...)):
    if email in logged_in_users:
        logged_in_users.pop(email, None)
        logger.info(f"Logout: {email}")
        return {"success": True, "message": "Logout successful"}
    return {"success": False, "message": "User not logged in"}


@app.post("/reset")
def reset_password(email: str = Form(...)):
    logger.info(f"Password reset for {email}")
    return {"success": True, "message": "Password reset email sent!"}
