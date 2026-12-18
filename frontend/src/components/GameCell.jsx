export default function GameCell({ value, index, isWinning, disabled, onClick }) {
  const label = value ? `Cell ${index + 1}: ${value}` : `Play in cell ${index + 1}`;

  return (
    <button
      className={`game-cell ${value ? `cell-${value.toLowerCase()}` : ""}${isWinning ? " is-winning" : ""}`}
      type="button"
      aria-label={label}
      disabled={disabled || Boolean(value)}
      onClick={() => onClick(index)}
    >
      {value && <span className="cell-mark">{value}</span>}
      {!value && !disabled && <span className="cell-hint" aria-hidden="true">+</span>}
    </button>
  );
}
