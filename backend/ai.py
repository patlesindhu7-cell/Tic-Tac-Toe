from game_logic import WINNING_LINES, game_status


def _minimax(board, is_computer_turn, depth):
    result = game_status(board)
    if result["status"] == "won":
        return (10 - depth) if result["winner"] == "O" else (depth - 10)
    if result["status"] == "draw":
        return 0

    if is_computer_turn:
        best_score = float("-inf")
        for index, cell in enumerate(board):
            if cell is None:
                board[index] = "O"
                best_score = max(best_score, _minimax(board, False, depth + 1))
                board[index] = None
        return best_score

    best_score = float("inf")
    for index, cell in enumerate(board):
        if cell is None:
            board[index] = "X"
            best_score = min(best_score, _minimax(board, True, depth + 1))
            board[index] = None
    return best_score


def choose_move(board):
    if game_status(board)["status"] != "in_progress":
        raise ValueError("No move is available after the game ends.")

    best_index = None
    best_score = float("-inf")
    for index, cell in enumerate(board):
        if cell is None:
            board[index] = "O"
            score = _minimax(board, False, 0)
            board[index] = None
            if score > best_score:
                best_score = score
                best_index = index

    return best_index
