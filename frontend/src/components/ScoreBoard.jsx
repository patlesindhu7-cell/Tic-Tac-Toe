const scores = [
  { key: "player", label: "YOU", mark: "X" },
  { key: "draws", label: "DRAWS", mark: "—" },
  { key: "computer", label: "AI", mark: "O" },
];

export default function ScoreBoard({ score }) {
  return (
    <section className="scoreboard" aria-label="Match score">
      {scores.map(({ key, label, mark }) => (
        <div className={`score-item score-${key}`} key={key}>
          <span className="score-mark">{mark}</span>
          <span className="score-label">{label}</span>
          <span className="score-value" key={score[key]}>{score[key]}</span>
        </div>
      ))}
    </section>
  );
}
