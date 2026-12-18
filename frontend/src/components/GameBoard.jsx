import GameCell from "./GameCell.jsx";

export default function GameBoard({ board, winningLine, disabled, onMove }) {
  return (
    <div className={`game-board${disabled ? " board-disabled" : ""}`} role="group" aria-label="Tic Tac Toe board">
      {board.map((value, index) => (
        <GameCell
          key={index}
          index={index}
          value={value}
          isWinning={winningLine?.includes(index) ?? false}
          disabled={disabled}
          onClick={onMove}
        />
      ))}
    </div>
  );
}
