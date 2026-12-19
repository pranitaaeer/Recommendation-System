# CineMatch – Personalized Movie Recommendation System

CineMatch is a personalized movie recommendation application that helps users discover movies based on their ratings, watch history, and search activity.

## Features

- Browse and discover movies.
- Search and filter movies.
- Add movies to a personal watchlist.
- Rate movies using a 5-star rating system.
- Track watched movies through Watch History.
- Save user search activity.
- Get personalized movie recommendations using Collaborative Filtering.
- Get predicted movie ratings using Matrix Factorization (SVD).

## Technology Stack

### Frontend
- React.js
- TypeScript
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- NumPy
- Pandas

### Dataset
- MovieLens Dataset
- TMDB API

## Recommendation Algorithms

### 1. Collaborative Filtering
Uses MovieLens user-rating interactions to identify similar movies and generate personalized recommendations.

Additional personalization signals include:
- User ratings
- Watch history
- Search history

### 2. Matrix Factorization (SVD)
Uses a matrix factorization approach trained with Stochastic Gradient Descent (SGD) to estimate user preferences and predict ratings for unseen movies.

Watch history and search preferences are also considered when ranking recommendations.

## Project Structure

```text
CineMatch/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── database/
│   ├── datasets/
│   └── app/main.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
└── README.md
```

## How to Run the Project

### Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment and install dependencies:

```bash
pip install fastapi uvicorn sqlalchemy pandas numpy
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend API documentation:

`http://127.0.0.1:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in the terminal.

## Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/movies/` | Fetch movies |
| POST | `/ratings/{tmdb_id}` | Submit or update a rating |
| GET | `/ratings/{tmdb_id}` | Get user's rating |
| POST | `/watch-history/{movie_id}` | Mark a movie as watched |
| GET | `/watch-history/` | Get watch history |
| POST | `/search-history/` | Save search activity |
| GET | `/search-history/` | Get search history |
| GET | `/recommendations/{user_id}` | Collaborative Filtering recommendations |
| GET | `/recommendations/svd/{user_id}` | SVD recommendations |

## Dataset

CineMatch uses the MovieLens dataset containing movie metadata and user-rating interactions. TMDB provides movie information such as posters, genres, descriptions, and release details.

## Author

Developed as a Movie Recommendation System project using React, FastAPI, Python, and Machine Learning.