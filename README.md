# Event Management Application

This is a full-stack Event Management Application built with Django (Backend) and React (Frontend). it facilitates event creation and management for "Facilitators" and event discovery and enrollment for "Seekers".

## Prerequisites

- **Python**: 3.8+
- **Node.js**: 14+
- **npm**: 6+

---

## 🚀 Setup & Local Run

### 1. Environment Variables

Currently, the project is configured for **local development** with defaults in `settings.py`. 
- **No `.env` file is strictly required** to run the app locally.
- `DEBUG` is set to `True`.
- `SECRET_KEY` is hardcoded for convenience (Do not use in production).
- Database is `sqlite3`.

### 2. Backend Setup

1.  Navigate to the backend:
    ```bash
    cd backend
    ```
2.  Create and activate virtual environment:
    ```bash
    python -m venv venv
    
    # Windows
    .\venv\Scripts\Activate.ps1
    # Mac/Linux
    source venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Run migrations:
    ```bash
    python manage.py migrate
    ```
5.  Start server:
    ```bash
    python manage.py runserver
    ```
    - Server runs at: `http://127.0.0.1:8000/`
    - **Note**: Keep this terminal open to see **OTP codes** during signup.

### 3. Frontend Setup

1.  Navigate to the frontend (in a new terminal):
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start development server:
    ```bash
    npm run dev
    ```
    - App runs at: `http://localhost:5173/`

---

## 🧪 Tests

Currently, the testing infrastructure is set up using Django's default `TestCase`, but **no specific unit tests have been implemented yet**.
- Test files located at:
    - `backend/users/tests.py`
    - `backend/events/tests.py`
- To run tests (once added):
    ```bash
    cd backend
    python manage.py test
    ```

---

## � Design Decisions

1.  **Framework Choice**: 
    - **Django REST Framework (DRF)** was chosen for the backend due to its robust serialization, authentication support, and browsable API.
    - **React (Vite)** was chosen for the frontend for fast development cycles and a component-based architecture.

2.  **Authentication**:
    - **JWT (JSON Web Tokens)** via `simplejwt` is used for stateless authentication.
    - **Email-based Login**: A custom authentication backend (`users.backends.EmailBackend`) allows users to log in with their email address instead of a username.
    - **OTP Verification**: A custom flow requires users to verify their email with a 6-digit OTP before logging in. 

3.  **Role Management**:
    - A `Profile` model extends the default Django `User` model to store roles (`SEEKER` or `FACILITATOR`). This separates auth logic from business logic.

4.  **Optimistic UI**:
    - The frontend implements optimistic updates (e.g., when deleting an event) to make the app feel faster and more responsive, updating the UI before the server confirms the action.

---

## ⚖️ Tradeoffs

1.  **OTP Delivery**: 
    - **Decision**: OTPs are printed to the backend console instead of being sent via valid SMTP (Email).
    - **Tradeoff**: Simplifies local development and removes barriers to entry (no need for API keys), but requires the developer to have access to the server logs to create accounts.

2.  **Database**:
    - **Decision**: Used `SQLite` (default).
    - **Tradeoff**: Zero-config setup and easy portability for development, but lacks the concurrency handling and performance needed for a high-traffic production environment (where PostgreSQL would be preferred).

3.  **Security Defaults**:
    - **Decision**: `ALLOWED_HOSTS` is empty and `DEBUG` is `True`.
    - **Tradeoff**: Maximizes ease of setting up locally without network errors, but makes the configuration unsafe for any public deployment without modification.
