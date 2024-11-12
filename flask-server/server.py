import os
import psycopg2
from flask_cors import CORS
from dotenv import load_dotenv
from flask import Flask, request, jsonify, session
from SubmitRecipe import submit_recipe
from RecipeSuggestions import *
from flask_bcrypt import Bcrypt
from flask_session import Session
import redis

CREATE_USERS_TABLE = (
    "CREATE TABLE IF NOT EXISTS users (user_id SERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL, dietary_pref dietary_prefs[]);"
)

INSERT_NEW_USER = (
     "INSERT INTO users (email,username,password) VALUES (%s,%s,%s);"
)

load_dotenv()
app = Flask(__name__)

SESSION_TYPE = 'redis'
SESSION_PERMANENT = False;
SESSION_REDIS = redis.from_url("redis://default:rldQRQBzX0Xt2eayM89gvrgUkExYBKJV@redis-11681.c321.us-east-1-2.ec2.redns.redis-cloud.com:11681")
PERMANENT_SESSION_LIFETIME = 3600
SESSION_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_SECURE = False

app.config.from_object(__name__)

bcrypt = Bcrypt(app)

CORS(app, resources={r"/api/*": {"origins": ["https://www.yumyenta.com","https://react-client.fly.dev","http://127.0.0.1:5173","http://localhost:5173"]}},supports_credentials=True)

server_session = Session(app)

app.register_blueprint(submit_recipe)

# Allow CORS for frontend running on http://localhost:5173

url = os.getenv("DATABASE_URL")

@app.route("/api/@me", methods=['GET'])
def getCurrentUser():
    user_id=session.get("user_id")

    if not user_id:
        return jsonify({
            "user_id" : -1,
            "username" : "",
            "email" : ""
        })
    
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    cursor.execute("SELECT user_id,username,email FROM users WHERE user_id = %s", (user_id,))

    currentUser = cursor.fetchone()
    currentUserId = currentUser[0]
    currentUsername = currentUser[1]
    currentEmail = currentUser[2]

    return jsonify({
        "user_id" : currentUserId,
        "username" : currentUsername,
        "email" : currentEmail
    })

@app.route('/api/logout', methods=['GET'])
def logout():
    try:
        session["user_id"]=""
        return jsonify({"message": "User logged out successfully!"}), 201
    except psycopg2.Error as e:
        return jsonify({"error": str(e)}), 500

#route to register a new user
@app.route('/api/signup', methods=['POST'])
def signup_user():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = bcrypt.generate_password_hash(data.get('password')).decode('utf8')
    
    if not username or not email or not password:
        return jsonify({"error": "All fields are required!"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        
        # Check if email or username already exists
        cursor.execute("SELECT 1 FROM users WHERE email = %s OR username = %s", (email, username))
        existing_user = cursor.fetchone()
        
        if existing_user:
            return jsonify({"error": "Email or username already exists!"}), 409
        
        # If email and username are unique, proceed with user creation
        cursor.execute(CREATE_USERS_TABLE)
        cursor.execute(
            "INSERT INTO users (username, email, password) VALUES (%s, %s, %s)",
            (username, email, password)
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
    input_password = data.get('password')

    if not email or not input_password:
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
        id = 0
        password = 2

        if user is None:
            return jsonify({"error": "Invalid email or password!"}), 401

        stored_password = user[password]  
        print(stored_password)
        if not stored_password or len(stored_password) == 0:
            return jsonify({"error": "No password set for this user!"}), 401
        
        if (bcrypt.check_password_hash(stored_password,input_password)):  
            session["user_id"]=user[id]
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

