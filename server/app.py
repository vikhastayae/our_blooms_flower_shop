import json
from pathlib import Path

from flask import Flask, jsonify, send_from_directory


PROJECT_ROOT = Path(__file__).resolve().parents[1]
PRODUCTS_FILE = PROJECT_ROOT / "server" / "data" / "products.json"

app = Flask(__name__)


@app.get("/")
@app.get("/favorites")
@app.get("/cart")
def index():
    return send_from_directory(PROJECT_ROOT, "index.html")


@app.get("/css/<path:filename>")
def css_files(filename):
    return send_from_directory(PROJECT_ROOT / "css", filename)


@app.get("/js/<path:filename>")
def js_files(filename):
    return send_from_directory(PROJECT_ROOT / "js", filename)


@app.get("/assets/<path:filename>")
def asset_files(filename):
    return send_from_directory(PROJECT_ROOT / "assets", filename)


@app.get("/api/products")
def get_products():
    try:
        with PRODUCTS_FILE.open("r", encoding="utf-8") as file:
            products = json.load(file)
    except FileNotFoundError:
        app.logger.error("Product catalog file was not found.")
        return jsonify({"error": "Product catalog is unavailable."}), 500
    except json.JSONDecodeError:
        app.logger.error("Product catalog contains invalid JSON.")
        return jsonify({"error": "Product catalog data is invalid."}), 500

    if not isinstance(products, list):
        return jsonify({"error": "Product catalog must be a JSON array."}), 500

    return jsonify(products)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)