import os
import psycopg2
from flask_cors import CORS
from dotenv import load_dotenv
from flask import Flask, request, jsonify, session
from SubmitRecipe import submit_recipe
from ForgotPassword import forgot_password
from psycopg2 import sql
from RecipeSuggestions import *
from flask_bcrypt import Bcrypt
from flask_session import Session
from flask_mail import Mail, Message
from Editprofile import *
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
SESSION_PERMANENT = False
SESSION_REDIS = redis.from_url("redis://default:rldQRQBzX0Xt2eayM89gvrgUkExYBKJV@redis-11681.c321.us-east-1-2.ec2.redns.redis-cloud.com:11681")
PERMANENT_SESSION_LIFETIME = 3600
#Dev variables
SESSION_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_SECURE = False
#Prod variables
#SESSION_COOKIE_SAMESITE = 'None'
#SESSION_COOKIE_SECURE = True


# configuration of mail 
app.config['MAIL_SERVER']='smtp.gmail.com'
app.config['MAIL_PORT'] = 465
app.config['MAIL_USERNAME'] = 'yumyenta@gmail.com'
app.config['MAIL_PASSWORD'] = os.getenv("GMAIL_PASSWORD_DEV")
#app.config['MAIL_PASSWORD'] = os.getenv("GMAIL_PASSWORD_PROD")
app.config['MAIL_USE_TLS'] = False
app.config['MAIL_USE_SSL'] = True
mail = Mail(app)


app.config.from_object(__name__)

bcrypt = Bcrypt(app)

CORS(app, resources={r"/api/*": {"origins": [
    "https://www.yumyenta.com", 
    "https://yumyenta.com", 
    "https://react-client.fly.dev", 
    "http://127.0.0.1:5173", 
    "http://localhost:5173",
    "http://localhost:5000"
]}}, supports_credentials=True)

server_session = Session(app)
server_session.init_app(app)

app.register_blueprint(submit_recipe)
app.register_blueprint(forgot_password)
app.register_blueprint(edit_profile)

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
        user_id = user[0]
        password = user[2]
        one_time_password = user[23]

        if user is None:
            return jsonify({"error": "Invalid email or password!"}), 401

        stored_password = password

        if not stored_password or len(stored_password) == 0:
            return jsonify({"error": "No password set for this user!"}), 401
        
        if one_time_password:
            if (bcrypt.check_password_hash(one_time_password,input_password)):
                session["user_id"]=user_id
                
                conn = psycopg2.connect(url)
                cursor = conn.cursor()
                cursor.execute("""
                UPDATE users
                SET one_time_password = ''
                WHERE user_id = %s
                """, (user_id,))
                conn.commit()
                cursor.close()
                conn.close()
                return jsonify({"message": "Login successful!"}), 200

        if (bcrypt.check_password_hash(stored_password,input_password)):  
            session["user_id"]=user_id
            return jsonify({"message": "Login successful!"}), 200
        else:
            return jsonify({"message": "Invalid email or password!"}), 401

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

@app.route('/api/pagination/ingredients', methods=['GET'])
def get_recipes_by_ingredients():
    
    # Get page number and items per page from query parameters
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)  # Default to 10 recipes per page

    # Get ingredient names from query parameters
    ingredient_names = request.args.getlist('ingredients')

    if not ingredient_names:
        return jsonify({"error": "No ingredients provided"}), 400

    try:
        # Create a database connection
        conn = get_db_connection()
        cursor = conn.cursor()

        # Step 1: Get ingredient IDs from the ingredients table
        cursor.execute(sql.SQL("""
            SELECT ingredient_id, name
            FROM ingredients
            WHERE name = ANY(%s)
        """), (ingredient_names,))

        ingredients_data = cursor.fetchall()

        # Check if ingredients_data is empty
        if not ingredients_data:
            return jsonify({"error": "No matching ingredients found"}), 404

        ingredient_ids = [data[0] for data in ingredients_data]

        # Step 2: Query to find matching recipes (pagination)
        offset = (page - 1) * per_page

        cursor.execute(sql.SQL("""
            SELECT title, description, image
            FROM recipes
            WHERE ingredients && ARRAY[{}]::numeric[]
            LIMIT %s OFFSET %s
        """).format(sql.SQL(', ').join(sql.Literal(id) for id in ingredient_ids)), (per_page, offset))

        recipes = cursor.fetchall()

        # Fetch total count of recipes for pagination info
        cursor.execute(sql.SQL("""
            SELECT COUNT(*)
            FROM recipes
            WHERE ingredients && ARRAY[{}]::numeric[]
        """).format(sql.SQL(', ').join(sql.Literal(id) for id in ingredient_ids)))
        
        total_count = cursor.fetchone()[0]
        total_pages = (total_count + per_page - 1) // per_page

        # Step 3: Format results
        results = []
        for recipe in recipes:
            # recipe_id = recipe[0]
            title = recipe[0]
            description = recipe[1]
            image = recipe[2]
            

            recipe_output = {
            
                'title': title,
                'description': description,
                'image': image,
            }
            results.append(recipe_output)

        # Close cursor and connection
        cursor.close()
        conn.close()

        return jsonify({
            "recipes": results,
            "total_pages": total_pages,
            "current_page": page
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/pagination/recipe', methods=['GET'])
def get_recipes():
    # Retrieve page number from query parameters (default to 1)
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)  # Default to 10 recipes per page

    # Get recipe names from query parameters
    recipe_names = request.args.getlist('recipes')

    if not recipe_names:
        return jsonify({"error": "No recipes provided"}), 400

    try:
        # Create a database connection
        conn = get_db_connection()
        cursor = conn.cursor()

        # Calculate offset for pagination
        offset = (page - 1) * per_page

        # Step 1: Retrieve recipe IDs by matching recipe names
        cursor.execute(sql.SQL("""
            SELECT title, description, image
            FROM recipes
            WHERE title = ANY(%s)
            LIMIT %s OFFSET %s
        """), (recipe_names, per_page, offset))

        recipes = cursor.fetchall()
        print(recipes)
        # Step 2: Fetch total count of recipes for pagination info
        cursor.execute("""
            SELECT COUNT(*)
            FROM recipes
            WHERE title = ANY(%s)
        """, (recipe_names,))
        total_count = cursor.fetchone()[0]
        total_pages = (total_count + per_page - 1) // per_page

        # Step 3: Process each recipe and its ingredients
        results = []
        for recipe in recipes:
            image = recipe[2]
            title = recipe[0]
            description = recipe[1]

            # Step 6: Format recipe output as per the required format
            recipe_output = {
                "title": title,
                "description": description,
                "image":image,
            }
            results.append(recipe_output)

        # Close cursor and connection
        cursor.close()
        conn.close()

        return jsonify({
            "recipes": results,
            "total_pages": total_pages,
            "current_page": page
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/details', methods=['GET'])
def get_recipe_details():
    recipe_title = request.args.get('title')
    if not recipe_title:
        return jsonify({"error": "Recipe title is required"}), 400

    conn = None
    cursor = None
    try:
        # Establish the database connection
        conn = get_db_connection()
        cursor = conn.cursor()

        # Step 1: Fetch basic recipe details
        cursor.execute("""
            SELECT meal_type, estimated_time, instructions, ingredients, servings, dietary_info, creation_date
            FROM recipes
            WHERE title = %s
        """, (recipe_title,))
        recipe = cursor.fetchone()
        
        if not recipe:
            return jsonify({"error": "Recipe not found"}), 404

        print("Recipe Details:", recipe)  # Debugging

        # Access tuple elements by index
        meal_type = recipe[0]
        estimated_time = recipe[1]
        instructions = recipe[2]
        ingredients_list = recipe[3]
        servings = recipe[4]
        dietary_info = recipe[5]
        creation_date = recipe[6]

        # Step 2: Process ingredients
        ingredients_data = []
        for ingredient in ingredients_list:
            ingredient_id, unit_id, quantity = ingredient

            # Fetch ingredient name
            cursor.execute("SELECT name FROM ingredients WHERE ingredient_id = %s", (ingredient_id,))
            ingredient_name_result = cursor.fetchone()
            ingredient_name = ingredient_name_result[0] if ingredient_name_result else None
            print("Ingredient Name:", ingredient_name)  # Debugging

            # Fetch unit name
            cursor.execute("SELECT unit FROM ingredient_unit WHERE unit_id = %s", (unit_id,))
            unit_name_result = cursor.fetchone()
            unit_name = unit_name_result[0] if unit_name_result else None
            print("Unit Name:", unit_name)  # Debugging

            if ingredient_name and unit_name:
                ingredients_data.append({
                    "name": ingredient_name,
                    "unit": unit_name,
                    "quantity": quantity
                })

        # Step 3: Process dietary preferences
        dietary_preferences = []
        for dietary_id in dietary_info:
            cursor.execute("SELECT preference FROM dietary_preferences WHERE dietary_pref_id = %s", (dietary_id,))
            dietary_result = cursor.fetchone()
            preference = dietary_result[0] if dietary_result else None
            if preference:
                dietary_preferences.append(preference)
            print("Dietary Preference:", preference)  # Debugging

        # Step 4: Construct response
        response = {
            "title": recipe_title,
            "meal_type": meal_type,
            "estimated_time": estimated_time,
            "instructions": instructions,
            "ingredients": ingredients_data,
            "servings": servings,
            "dietary_preferences": dietary_preferences,
            "creation_date": creation_date,
            "created_by": "yumyunta"
        }

        return jsonify(response), 200

    except Exception as e:
        # Detailed error logging
        print(f"Error: {e}")
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

    finally:
        # Ensure cursor and connection are closed properly
        if cursor:
            cursor.close()
        if conn:
            conn.close()

if __name__ == '__main__':
    # Bind to 0.0.0.0 to ensure it works across Docker/VM if needed
    app.run(debug=True, host='0.0.0.0', port=5000)

