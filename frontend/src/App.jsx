import { useCallback, useEffect, useRef, useState } from "react";
import GameBoard from "./components/GameBoard.jsx";
import GameControls from "./components/GameControls.jsx";
import GameStatus from "./components/GameStatus.jsx";
import ScoreBoard from "./components/ScoreBoard.jsx";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const EMPTY_SCORE = { player: 0, computer: 0, draws: 0 };

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error("Could not reach the game server. Check that Flask is running.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "The game server returned an error.");
  return data;
}

function readScore() {
  try {
    const stored = JSON.parse(localStorage.getItem("neon-grid-score") || "null");
    if (stored && ["player", "computer", "draws"].every((key) => Number.isInteger(stored[key]) && stored[key] >= 0)) {
      return stored;
    }
  } catch {
    // Ignore unavailable storage and start with a clean score.
  }
  return { ...EMPTY_SCORE };
}

function readTheme() {
  try {
    return localStorage.getItem("neon-grid-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function getRoundStatus(game) {
  if (game.status === "in_progress") return "in_progress";
  if (game.status === "draw") return "draw";
  return game.winner === "X" ? "won" : "lost";
}

export default function App() {
  const [game, setGame] = useState(null);
  const [score, setScore] = useState(readScore);
  const [theme, setTheme] = useState(readTheme);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const countedGame = useRef(null);
  const initialized = useRef(false);

  const startNewGame = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const newGame = await request("/api/games", { method: "POST" });
      countedGame.current = null;
      setGame(newGame);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    startNewGame();
  }, [startNewGame]);

  useEffect(() => {
    if (!game || game.status === "in_progress" || countedGame.current === game.game_id) return;
    countedGame.current = game.game_id;
    const key = game.status === "draw" ? "draws" : game.winner === "X" ? "player" : "computer";
    setScore((previous) => ({ ...previous, [key]: previous[key] + 1 }));
  }, [game]);

  useEffect(() => {
    try {
      localStorage.setItem("neon-grid-score", JSON.stringify(score));
    } catch {
      setError("Score could not be saved in this browser.");
    }
  }, [score]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("neon-grid-theme", theme);
    } catch (storageError) {
      console.error("Could not save theme preference.", storageError);
    }
  }, [theme]);

  const playMove = async (index) => {
    if (!game || loading) return;
    setLoading(true);
    setError("");
    try {
      const updatedGame = await request(`/api/games/${game.game_id}/moves`, {
        method: "POST",
        body: JSON.stringify({ index }),
      });
      setGame(updatedGame);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const resetScore = () => {
    setScore({ ...EMPTY_SCORE });
    try {
      localStorage.removeItem("neon-grid-score");
    } catch {
      setError("Score could not be reset in this browser.");
    }
  };

  const roundStatus = game ? getRoundStatus(game) : "in_progress";
  const isFinished = game?.status !== "in_progress";

  return (
    <main className="app-shell" data-theme={theme}>
      <div className="ambient ambient-purple" />
      <div className="ambient ambient-cyan" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="Neon Grid home">
          <span className="brand-icon"><i /><i /><i /><i /></span>
          <span>NEON<span className="brand-light">GRID</span></span>
        </a>
        <div className="topbar-actions">
          <div className="topbar-tag"><span /> SINGLE PLAYER</div>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            aria-pressed={theme === "light"}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            <span aria-hidden="true">{theme === "dark" ? "☼" : "☾"}</span>
            <span className="theme-toggle-label">{theme === "dark" ? "LIGHT" : "DARK"}</span>
          </button>
        </div>
      </header>

      <section className="game-layout">
        <div className="intro">
          <div className="eyebrow"><span /> THE CLASSIC, REWIRED</div>
          <h1>Make your<br /><span>move.</span></h1>
          <p>A timeless game of three in a row.<br />One sharp mind. Yours against the machine.</p>
        </div>

        <section className="game-card" aria-label="Tic Tac Toe game">
          <div className="card-topline">
            <div className="match-label"><span className="live-dot" /> MATCH <span className="match-divider">/</span> 001</div>
            <span className="difficulty"><span /> UNBEATABLE AI</span>
          </div>

          <ScoreBoard score={score} />

          <GameStatus status={roundStatus} loading={loading && !error} />

          <div className="board-frame">
            {game ? (
              <GameBoard
                board={game.board}
                winningLine={game.winning_line}
                disabled={loading || isFinished || Boolean(error)}
                onMove={playMove}
              />
            ) : (
              <div className="board-loading" aria-label="Loading game"><span /></div>
            )}
          </div>

          {error && <div className="error-message" role="alert">{error}</div>}

          <GameControls
            onNewGame={startNewGame}
            onResetScore={resetScore}
            loading={loading}
          />
          <div className="card-footnote"><span>✦</span> NO LUCK. JUST LOGIC.</div>
        </section>
      </section>

      {game && isFinished && (
        <div className="result-toast" role="status" key={game.game_id + game.status}>
          <span className={`toast-icon toast-${roundStatus}`}>{game.status === "draw" ? "＝" : game.winner}</span>
          <span>
            <strong>{roundStatus === "won" ? "Victory!" : roundStatus === "lost" ? "Nice try." : "It's a draw."}</strong>
            <small>{roundStatus === "won" ? "You outplayed the machine." : roundStatus === "lost" ? "The AI found the perfect line." : "Neither side could break through."}</small>
          </span>
          <button type="button" onClick={startNewGame} aria-label="Start another game">↻</button>
        </div>
      )}

      <footer className="page-footer">
        <span>BUILT FOR THE LOVE OF THE GAME</span>
        <span>HUMAN <i /> MACHINE</span>
      </footer>
    </main>
  );
}
