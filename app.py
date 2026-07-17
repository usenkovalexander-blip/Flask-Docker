"""Простое приложение для проверки работы Docker-контейнера."""

import os
import socket
import sys
from datetime import datetime, timezone

from flask import Flask, jsonify

app = Flask(__name__)

MAX_OPERAND = 1_000_000


def _safe_env() -> dict[str, str]:
    return {
        key: os.environ[key]
        for key in sorted(os.environ)
        if key.startswith("APP_")
    }


@app.after_request
def set_security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/")
def index():
    return jsonify(
        {
            "message": "Приложение работает внутри Docker-контейнера",
            "hostname": socket.gethostname(),
            "python_version": sys.version.split()[0],
            "timestamp_utc": datetime.now(timezone.utc).isoformat(),
            "environment": _safe_env(),
            "endpoints": {
                "health": "/health",
                "multiply": "/multiply/<a>/<b>",
                "divide": "/divide/<a>/<b>",
                "divide_short": "/<a>/<b>",
            },
            "examples": {
                "divide": "http://localhost:8000/divide/10/2",
                "multiply": "http://localhost:8000/multiply/6/7",
            },
        }
    )


@app.route("/health")
def health():
    return jsonify({"status": "ok"}), 200


@app.route("/multiply/<int:a>/<int:b>")
def multiply(a, b):
    if abs(a) > MAX_OPERAND or abs(b) > MAX_OPERAND:
        return jsonify({"error": f"Число должно быть в диапазоне ±{MAX_OPERAND}"}), 400

    return jsonify({"a": a, "b": b, "operation": "multiply", "result": a * b}), 200


@app.route("/divide/<int:a>/<int:b>")
@app.route("/devide/<int:a>/<int:b>")
def divide(a, b):
    if abs(a) > MAX_OPERAND or abs(b) > MAX_OPERAND:
        return jsonify({"error": f"Число должно быть в диапазоне ±{MAX_OPERAND}"}), 400

    if b == 0:
        return jsonify({"error": "Деление на ноль невозможно"}), 400

    return jsonify({"a": a, "b": b, "operation": "divide", "result": a / b}), 200


@app.route("/<int:a>/<int:b>")
def divide_shortcut(a, b):
    """Короткий URL для деления: /10/2"""
    return divide(a, b)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    print(f"Локальный запуск: http://localhost:{port}/")
    app.run(host="127.0.0.1", port=port, debug=False)
