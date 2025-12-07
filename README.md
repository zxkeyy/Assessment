# Django & Angular Assessment

A full-stack news application built with Django (Backend) and Angular (Frontend). The application fetches news articles from NewsAPI and provides a cached, paginated interface for browsing news.

## Prerequisites

Before running this application, make sure you have the following installed:

- **Python 3.8+** - For the Django backend
- **Node.js 18+** and **npm** - For the Angular frontend

## Backend Setup (Django)

1. **Navigate to the Backend directory:**

   ```bash
   cd Backend
   ```

2. **Create and activate a virtual environment:**

   ```bash
   python -m venv env
   source env/bin/activate  # On Windows: env\Scripts\activate
   ```

3. **Install Python dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables:**

   - Create the `Backend/.env` file by copying `.env.example` and update it with your NewsAPI key
   - Get a free API key from [NewsAPI](https://newsapi.org/)
   - Update the `NEWSAPI_KEY` in the `.env` file

5. **Run migrations:**

   ```bash
   python manage.py migrate
   ```

6. **Start the Django development server:**

   ```bash
   python manage.py runserver
   ```

   The backend will be available at `http://localhost:8000`

## Frontend Setup (Angular)

1. **Navigate to the Frontend directory:**

   ```bash
   cd Frontend
   ```

2. **Install Node.js dependencies:**

   ```bash
   npm install
   ```

3. **Start the Angular development server:**

   ```bash
   npm start
   # or
   ng serve
   ```

   The frontend will be available at `http://localhost:4200`

## Running the Application

1. **Start the Backend first:**

   - Start both the Backend and Frontend and make sure they are running

2. **Access the application:**
   - Open your browser and go to `http://localhost:4200`

## Development

### Running Tests

**Backend (Django):**

```bash
cd Backend
source env/bin/activate
python manage.py test
```

**Frontend (Angular):**

```bash
cd Frontend
npm test
```

## Project Structure

```
Assessment/
├── Backend/                 # Django backend
│   ├── core/               # Django project settings
│   ├── news/               # News app with API views
│   ├── manage.py
│   ├── requirements.txt
│   └── .env
├── Frontend/               # Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   └── services/
│   └── package.json
└── README.md
```

## Technologies Used

- **Backend:**

  - Django 6.0
  - Django REST Framework
  - Django CORS Headers

- **Frontend:**
  - Angular 21
  - Vitest
