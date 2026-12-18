export default function GameStatus({ status, loading }) {
  if (loading) {
    return (
      <div className="game-status thinking" aria-live="polite">
        <span className="thinking-dots"><i /><i /><i /></span>
        <span>AI is thinking</span>
      </div>
    );
  }

  const message = {
    in_progress: "Your move",
    won: "You got this one",
    lost: "AI takes the round",
    draw: "A perfectly even match",
  }[status] ?? "Your move";

  return (
    <div className="game-status" aria-live="polite">
      <span className="status-pulse" />
      <span>{message}</span>
      {status === "in_progress" && <span className="status-mark">X</span>}
    </div>
  );
}
