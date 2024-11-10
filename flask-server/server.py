import os
import psycopg2
from flask_cors import CORS
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from SubmitRecipe import submit_recipe
from RecipeSuggestions import *

CREATE_DIETARY_PREF_TYPE = (
    "CREATE TYPE dietary_prefs AS ENUM ('vegetarian', 'vegan', 'gluten free');"
)

CREATE_USERS_TABLE = (
    "CREATE TABLE IF NOT EXISTS users (user_id SERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL, dietary_pref dietary_prefs[]);"
)

INSERT_NEW_USER = (
     "INSERT INTO users (email,username,password) VALUES (%s,%s,%s);"
)

load_dotenv()
app = Flask(__name__)

app.register_blueprint(submit_recipe)

# Allow CORS for frontend running on http://localhost:5173
CORS(app, resources={r"/api/*": {"origins": ["https://react-client.fly.dev","http://127.0.0.1:5173","http://localhost:5173"]}})

url = os.getenv("DATABASE_URL")

#Users API route saurabh rao
@app.route("/home")
def home():
    return {"home": "home"}

# Route to register user #
@app.route('/api/signup', methods=['POST'])
def signup_user():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    

    if not username or not email or not password:
        return jsonify({"error": "All fields are required!"}), 400


    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        cursor.execute(CREATE_USERS_TABLE)
        cursor.execute(
            "INSERT INTO users (username, email, password) VALUES (%s, %s, %s)",
            (username, email, password)  # Store plain text password
        )
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({"message": "User signed up successfully!"}), 201
    except psycopg2.Error as e:
        return jsonify({"error": str(e)}), 500
    
# Route to handle user login
@app.route('/api/login', methods=['POST'])
def login_user():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Email and password are required!"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )
        
        user = cursor.fetchone()
        cursor.close()
        conn.close()

        if user is None:
            return jsonify({"error": "Invalid email or password!"}), 401

        stored_password = user[3]  
        if not stored_password or len(stored_password) == 0:
            return jsonify({"error": "No password set for this user!"}), 401
        
        if password == stored_password:  
            return jsonify({"message": "Login successful!"}), 200
        else:
            return jsonify({"error": "Invalid email or password!"}), 200

    except psycopg2.Error as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/ingredients", methods=["GET"])
def ingredient_suggestions():
    query = request.args.get("query", "")
    suggestions = get_ingredient_suggestions(query)
    return jsonify(suggestions)  # Returns ingredient name suggestions

@app.route("/api/recipes", methods=["GET"])
def recipe_suggestions():
    query = request.args.get("query", "")
    suggestions = get_recipe_name_suggestions(query)
    return jsonify(suggestions)  # Returns recipe name suggestions

if __name__ == '__main__':
    # Bind to 0.0.0.0 to ensure it works across Docker/VM if needed
    app.run(debug=True, host='0.0.0.0', port=5000)

