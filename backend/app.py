from threading import RLock
from uuid import uuid4

from flask import Flask, jsonify, request
from flask_cors import CORS

from ai import choose_move
from game_logic import GameError, apply_move, new_board, game_status


app = Flask(__name__)
CORS(app)

games = {}
games_lock = RLock()


def game_response(game_id, game):
    status = game_status(game["board"])
    return {
        "game_id": game_id,
        "board": game["board"],
        "status": status["status"],
        "winner": status["winner"],
        "winning_line": status["winning_line"],
        "turn": "X" if status["status"] == "in_progress" else None,
    }


def find_game(game_id):
    game = games.get(game_id)
    if game is None:
        return None
    return game


@app.post("/api/games")
def start_game():
    game_id = str(uuid4())
    game = {"board": new_board()}
    with games_lock:
        games[game_id] = game
    return jsonify(game_response(game_id, game)), 201


@app.get("/api/games/<game_id>")
def get_game(game_id):
    with games_lock:
        game = find_game(game_id)
        if game is None:
            return jsonify({"error": "Game not found."}), 404
        return jsonify(game_response(game_id, game))


@app.post("/api/games/<game_id>/moves")
def play_move(game_id):
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400
    index = payload.get("index")
    if isinstance(index, bool) or not isinstance(index, int):
        return jsonify({"error": "Move index must be an integer from 0 to 8."}), 400

    with games_lock:
        game = find_game(game_id)
        if game is None:
            return jsonify({"error": "Game not found."}), 404

        try:
            game["board"] = apply_move(game["board"], index, "X")
        except GameError as error:
            return jsonify({"error": str(error)}), 409

        if game_status(game["board"])["status"] == "in_progress":
            computer_index = choose_move(game["board"])
            game["board"] = apply_move(game["board"], computer_index, "O")

        return jsonify(game_response(game_id, game))


@app.post("/api/games/<game_id>/reset")
def reset_game(game_id):
    with games_lock:
        game = find_game(game_id)
        if game is None:
            return jsonify({"error": "Game not found."}), 404
        game["board"] = new_board()
        return jsonify(game_response(game_id, game))


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
