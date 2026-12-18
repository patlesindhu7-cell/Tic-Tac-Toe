# Neon Grid — Tic Tac Toe

A polished, responsive Tic Tac Toe game built with React and Flask. Play as **X** against an unbeatable **O** opponent powered by minimax.

## Requirements

- Python 3.9+
- Node.js 18+
- npm

## Run locally

Open two terminals from the project root.

### 1. Start the Flask API

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

The API is available at `http://127.0.0.1:5000`.

### 2. Start the React app

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`). To point the frontend at another API URL, set `VITE_API_URL` before starting Vite.

## API

- `POST /api/games` — create a game.
- `GET /api/games/<game_id>` — retrieve the board and game status.
- `POST /api/games/<game_id>/moves` — submit `{ "index": 0 }` through `{ "index": 8 }` as X's move; the server responds with the AI move included.
- `POST /api/games/<game_id>/reset` — clear a game's board.

Each game is tracked independently in the Flask process. Game sessions reset when the backend restarts; the scoreboard is stored in browser local storage.

## Tests and production build

```powershell
cd backend
python -m unittest discover -s tests
```

```powershell
cd frontend
npm run build
```
