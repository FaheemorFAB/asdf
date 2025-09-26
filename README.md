Lost & Found System - GCET
The Lost & Found System is a complete, two-part web application developed for the Government College of Engineering and Technology (GCET). It provides a modern, centralized platform for students, faculty, and staff to report, search, and manage items lost or found on campus.

This repository contains the Frontend (HTML/CSS/JS) and the full-featured Backend API (Python/FastAPI).

✨ Key Features
User Experience
Dynamic Dashboard: Displays recent items with powerful filtering by Status (Lost, Found, Claimed) and Category (Electronics, Documents, etc.).

Item Reporting: Quick, guided forms for users to submit details about both Lost and Found items.

Modern UI: Responsive design, Dark Mode toggle, toast notifications, and a celebratory confetti animation upon successful actions.

Technical & Backend
Robust API: Built with FastAPI for high performance and clean structure.

In-Memory Storage: Uses Python lists for data storage, simplifying the setup while proving core functionality.

User Authentication: Fully implemented endpoints for Login, Signup, Logout, and Password Reset (dummy logic).

CORS Enabled: Configured for seamless communication between the client (Frontend) and the server (Backend).

Static File Serving: The Backend API is configured to serve the entire Frontend application.

🛠️ Technology Stack
Component Technology Description
Backend Python 3 The primary language for the API.
API Framework FastAPI Used to build fast, modern, and auto-documenting API endpoints.
Web Server Uvicorn The ASGI server used to run the FastAPI application.
Frontend HTML, CSS (Vanilla), JavaScript (ES6+) The client-side application structure, styling, and logic.
Libraries Font Awesome, requests (implied) Icons and HTTP client functionality.
🚀 Installation and Setup
This is a single-repository project where the Python Backend serves the Frontend.

Prerequisites
You must have Python 3.7+ and pip installed on your system.

Step-by-Step Guide
Clone the Repository:https://github.com/Suhailsayar/lost-and-found_suhailsahil508-gmail.com.git

Bash

git clone []
cd lost-and-found-suhailsahil508@gmail.com
Create Directory Structure:
Ensure you have the static files (index.html, styles.css, script.js) inside a directory named static/.

Bash

# Create the necessary static folder if it doesn't exist

mkdir static

# Place your index.html, styles.css, and script.js inside static/

Install Dependencies:
Install the required Python packages (fastapi and uvicorn).

Bash

pip install fastapi uvicorn pydantic python-multipart
Run the Application:
Start the FastAPI server using Uvicorn. The server will run the Python file (e.g., main.py if that's the name of the file containing the code) and automatically serve the frontend.

Bash

# Assuming your FastAPI code is in a file named 'main.py'

uvicorn main:app --reload --port 8000
Access the System:
Open your web browser and navigate to:

http://localhost:8000
The FastAPI application will serve the index.html file, and the entire system will be operational.

⚙️ API Endpoints
The API is built on FastAPI and follows REST principles.

Method Endpoint Description
GET / Serves the Frontend index.html.
GET /items Retrieves all items, supports status and category filters.
POST /items Adds a new item to the system.
POST /items/{item_id}/claim Marks an existing item as claimed.
DELETE /items/{item_id} Deletes an item (requires user to be "logged in" for UI visibility).
POST /signup Registers a new user (dummy credentials).
POST /login Logs in a user (dummy check).
POST /logout Logs out a user.
POST /contact Processes the contact form submission.
🧑‍💻 Contributing and Debugging
FastAPI Docs: You can view the live API documentation by navigating to http://localhost:8000/docs while the server is running.

Debugging: The logging module is enabled in main.py to output important actions (like item additions, reports, and authentication attempts) to the console.

If you are a fellow GCET student and wish to contribute, please feel free to fork this repository and submit a Pull Request.

📞 Contact
Project maintained by:

Name Roll Number Contact/Email
[suhail sayar] [230339] [suhailsahil508@gmail.com]
Developed for the Government College of Engineering and Technology (GCET).
