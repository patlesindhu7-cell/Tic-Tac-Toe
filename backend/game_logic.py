WINNING_LINES = (
    (0, 1, 2),
    (3, 4, 5),
    (6, 7, 8),
    (0, 3, 6),
    (1, 4, 7),
    (2, 5, 8),
    (0, 4, 8),
    (2, 4, 6),
)


class GameError(ValueError):
    """Raised when a move cannot be applied to a game board."""


def new_board():
    return [None] * 9


def game_status(board):
    for line in WINNING_LINES:
        mark = board[line[0]]
        if mark is not None and all(board[index] == mark for index in line):
            return {"status": "won", "winner": mark, "winning_line": list(line)}

    if all(cell is not None for cell in board):
        return {"status": "draw", "winner": None, "winning_line": None}

    return {"status": "in_progress", "winner": None, "winning_line": None}


def apply_move(board, index, mark):
    if mark not in ("X", "O"):
        raise GameError("Mark must be X or O.")
    if isinstance(index, bool) or not isinstance(index, int) or not 0 <= index < 9:
        raise GameError("Move index must be an integer from 0 to 8.")
    if len(board) != 9:
        raise GameError("Board must contain exactly 9 cells.")
    if game_status(board)["status"] != "in_progress":
        raise GameError("The game has already ended.")
    if board[index] is not None:
        raise GameError("That cell is already occupied.")

    updated_board = list(board)
    updated_board[index] = mark
    return updated_board
