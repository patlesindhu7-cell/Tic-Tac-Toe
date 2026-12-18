export default function GameControls({ onNewGame, onResetScore, loading }) {
  return (
    <div className="game-controls">
      <button className="button-primary" type="button" onClick={onNewGame} disabled={loading}>
        <span aria-hidden="true">↻</span> New game
      </button>
      <button className="button-quiet" type="button" onClick={onResetScore} disabled={loading}>
        Reset score
      </button>
    </div>
  );
}
