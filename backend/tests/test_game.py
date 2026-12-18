import unittest

from ai import choose_move
from app import app
from game_logic import GameError, apply_move, game_status, new_board


class GameLogicTests(unittest.TestCase):
    def test_detects_wins_and_draws(self):
        won = ["X", "X", "X", "O", "O", None, None, None, None]
        computer_won = ["O", "O", "O", "X", "X", None, None, None, None]
        draw = ["X", "O", "X", "X", "O", "O", "O", "X", "X"]
        self.assertEqual(game_status(won), {
            "status": "won", "winner": "X", "winning_line": [0, 1, 2]
        })
        self.assertEqual(game_status(computer_won)["winner"], "O")
        self.assertEqual(game_status(draw)["status"], "draw")

    def test_ai_wins_or_blocks_an_immediate_loss(self):
        winning_board = ["O", "O", None, "X", "X", None, None, None, None]
        blocking_board = ["X", "X", None, "O", None, None, None, None, None]
        self.assertEqual(choose_move(winning_board), 2)
        self.assertEqual(choose_move(blocking_board), 2)

    def test_invalid_moves_are_rejected_without_changing_board(self):
        board = new_board()
        with self.assertRaises(GameError):
            apply_move(board, 9, "X")
        with self.assertRaises(GameError):
            apply_move(["X"] + [None] * 8, 0, "O")
        self.assertEqual(board, new_board())


class GameApiTests(unittest.TestCase):
    def setUp(self):
        app.config["TESTING"] = True
        self.client = app.test_client()
        self.game_id = self.client.post("/api/games").get_json()["game_id"]

    def test_move_returns_human_and_computer_moves(self):
        response = self.client.post(
            "/api/games/{}/moves".format(self.game_id), json={"index": 4}
        )
        self.assertEqual(response.status_code, 200)
        body = response.get_json()
        self.assertEqual(body["board"][4], "X")
        self.assertEqual(body["board"].count("O"), 1)

    def test_rejects_malformed_and_occupied_moves(self):
        url = "/api/games/{}/moves".format(self.game_id)
        self.assertEqual(self.client.post(url, json={"index": True}).status_code, 400)
        self.client.post(url, json={"index": 4})
        response = self.client.post(url, json={"index": 4})
        self.assertEqual(response.status_code, 409)

    def test_reset_clears_board(self):
        url = "/api/games/{}/reset".format(self.game_id)
        response = self.client.post(url)
        self.assertEqual(response.get_json()["board"], [None] * 9)


if __name__ == "__main__":
    unittest.main()
