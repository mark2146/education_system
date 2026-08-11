import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

@app.route("/chat-api", methods=["POST"])
def chat_api():
    try:
        expected_token = os.getenv("APP_ACCESS_TOKEN", "").strip()
        if expected_token and request.headers.get("Authorization") != f"Bearer {expected_token}":
            return jsonify({"reply": "Unauthorized"}), 401
        data = request.get_json()
        user_message = data.get("message", "").strip()

        if not user_message:
            return jsonify({"reply": "請先輸入訊息喔。"}), 400
        if len(user_message) > 2000:
            return jsonify({"reply": "訊息過長。"}), 413

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "你是一個網站內建助理，回答要簡潔、友善、清楚。"
                },
                {
                    "role": "user",
                    "content": user_message
                }
            ]
        )

        reply = response.choices[0].message.content
        return jsonify({"reply": reply})

    except Exception:
        app.logger.exception("Chat request failed")
        return jsonify({"reply": "服務暫時無法使用，請稍後再試。"}), 500
    
@app.route("/")
def home():
    return render_template("index.html")

@app.route("/sorting")
def sorting():
    return render_template("sorting.html")

@app.route("/bubble")
def bubble():
    return render_template("sorts/bubble.html")

@app.route("/insertion")
def insertion():
    return render_template("sorts/insertion.html")

@app.route("/quick")
def quick():
    return render_template("sorts/quick.html")

@app.route("/merge")
def merge():
    return render_template("sorts/merge.html")

@app.route("/tree")
def tree():
    return render_template("trees.html")

@app.route("/graph")
def graph():
    return render_template("graph.html")

@app.route("/preorder")
def preorder():
    return render_template("tree/preorder.html")

@app.route("/inorder")
def inorder():
    return render_template("tree/inorder.html")

@app.route("/postorder")
def postorder():
    return render_template("tree/postorder.html")

@app.route("/binary-tree-traversal")
def binary_tree_traversal():
    return render_template("binary_tree_traversal.html")

@app.route("/bst")
def bst():
    return render_template("bst.html")

@app.route("/binary_tree")
def binary_tree():
    return render_template("binary_tree.html")

@app.route("/bst-insert")
def bst_insert():
    return render_template("tree/bst_insert.html")

@app.route("/bst-search")
def bst_search():
    return render_template("tree/bst_search.html")

@app.route("/bst-delete")
def bst_delete():
    return render_template("tree/bst_delete.html")

@app.route("/dfs")
def dfs():
    return render_template("graph/dfs.html")

@app.route("/bfs")
def bfs():
    return render_template("graph/bfs.html")

@app.route("/dijkstra")
def dijkstra():
    return render_template("graph/dijkstra.html")

@app.route("/data-structure-intro")
def data_structure_intro():
    return render_template("structure/data_structure_intro.html")

@app.route("/array")
def array_page():
    return render_template("structure/array.html")

@app.route("/linked-list")
def linked_list():
    return render_template("structure/linked_list.html")

@app.route("/data-structure")
def data_structure():
    return render_template("data_structure.html")
    
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
