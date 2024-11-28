import os
import psycopg2
from flask_cors import CORS
from dotenv import load_dotenv
from flask import Flask, request, jsonify, session
from SubmitRecipe import submit_recipe
from ForgotPassword import forgot_password
from RecipeDetails import recipe_details
from psycopg2 import sql
from RecipeSuggestions import *
from flask_bcrypt import Bcrypt
from flask_session import Session
from flask_mail import Mail, Message
from Editprofile import *
import redis
from datetime import datetime, timezone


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
#SESSION_COOKIE_SAMESITE = 'Lax'
#SESSION_COOKIE_SECURE = False
#Prod variables
#SESSION_COOKIE_DOMAIN = ".yumyenta.com"
#SESSION_COOKIE_HTTPONLY = True
#SESSION_COOKIE_SAMESITE = 'None'
#SESSION_COOKIE_SECURE = True


# configuration of mail 
app.config['MAIL_SERVER']='smtp.gmail.com'
app.config['MAIL_PORT'] = 465
app.config['MAIL_USERNAME'] = 'yumyenta@gmail.com'
#app.config['MAIL_PASSWORD'] = os.getenv("GMAIL_PASSWORD_DEV")
app.config['MAIL_PASSWORD'] = os.getenv("GMAIL_PASSWORD_PROD")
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
]}}, supports_credentials=True)

server_session = Session(app)
#server_session.init_app(app)

app.register_blueprint(submit_recipe)
app.register_blueprint(forgot_password)
app.register_blueprint(edit_profile)
app.register_blueprint(recipe_details)

url = os.getenv("DATABASE_URL")

@app.route("/api/@me", methods=['GET'])
def getCurrentUser():
    user_id=session.get("user_id")

    if not user_id:
        return jsonify({
            "user_id" : -1,
            "username" : "",
            "email" : "",
            "isadmin":False
        })
    
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    cursor.execute("SELECT user_id,username,email,isadmin FROM users WHERE user_id = %s", (user_id,))

    currentUser = cursor.fetchone()
    currentUserId = currentUser[0]
    currentUsername = currentUser[1]
    currentEmail = currentUser[2]
    isadmin = currentUser[3]

    return jsonify({
        "user_id" : currentUserId,
        "username" : currentUsername,
        "email" : currentEmail,
        "isadmin": isadmin,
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
        return jsonify({"message": "Email and password are required!"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT user_id,password,one_time_password FROM users WHERE email = %s",
            (email,)
        )
        
        user = cursor.fetchone()
        cursor.close()
        conn.close()
        user_id = user[0]
        password = user[1]
        one_time_password = user[2]

        if user is None:
            return jsonify({"message": "Invalid email or password!"}), 401

        stored_password = password

        if not stored_password or len(stored_password) == 0:
            return jsonify({"message": "No password set for this user!"}), 401
        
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
        return jsonify({"message": str(e)}), 500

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
    ingredient_names = request.args.get('ingredients').split(',')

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
            SELECT recipe_id, title, description, image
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
            recipe_id = recipe[0]
            title = recipe[1]
            description = recipe[2]
            image = recipe[3]
            

            recipe_output = {
                'recipe_id': recipe_id,
                'title': title,
                'description': description,
                'image': image,
                'ingredients' : [1,2,3,4,5,6]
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
            SELECT recipe_id, title, description, image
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
            recipe_id = recipe[0]
            title = recipe[1]
            description = recipe[2]
            image = recipe[3]
            #ingredients = 
            # Step 6: Format recipe output as per the required format
            recipe_output = {
                "recipe_id": recipe_id,
                "title": title,
                "description": description,
                "image":image,
                "ingredients":[1,2,3,4,5,6], #ingredients "(NameofIngredient, quantity, unit)""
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
    
@app.route('/api/addFeedback', methods=['POST'])
def update_feedback():
    data = request.get_json()
    
    recipe_id = data.get("recipe_id")
    user_id = data.get("user_id")
    rating = data.get("rating")
    comment = data.get("comment")
    feedback_id = data.get("feedback_id")
    last_update_date = datetime.today()
    last_update_date = last_update_date.strftime('%Y-%m-%d')
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        if feedback_id > -1:  # Update existing feedback
            cursor.execute("""
                UPDATE feedback
                SET rating = %s, message = %s, last_update_date = %s
                WHERE feedback_id = %s
            """, (rating, comment, last_update_date, feedback_id))
        else:  # Add new feedback
            cursor.execute("""
                INSERT INTO feedback (recipe_id, user_id, rating, message,last_update_date)
                VALUES (%s, %s, %s, %s, %s)
            """, (recipe_id, user_id, rating, comment, last_update_date))
        
            # Fetch the feedback_id using recipe_id and user_id
            cursor.execute("""
                SELECT feedback_id
                FROM feedback
                WHERE recipe_id = %s AND user_id = %s
                LIMIT 1
            """, (recipe_id, user_id))
            feedback_id = cursor.fetchone()[0]

        conn.commit()
        
        return jsonify({
            "recipe_id": recipe_id,
            "feedback_id": feedback_id
        }), 200
    
    except Exception as e:
        if conn:
            conn.rollback()  # Rollback in case of error
        return jsonify({"error": str(e)}), 500
    
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


@app.route('/api/deleteComment', methods=['POST'])
def delete_comment():
    data = request.get_json()
    comment_id = data.get('commentId')  # Extract `commentId` from the request body

    if not comment_id:
        return jsonify({"error": "Comment ID is required"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Delete the comment by ID
        cursor.execute("DELETE FROM feedback WHERE feedback_id = %s", (comment_id,))
        conn.commit()
        return jsonify({"message": "Comment deleted successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/getComments', methods=['GET'])
def get_comments_for_recipe():
    """
    Fetch comments for a recipe along with user profile picture and username.
    """
    recipe_id = request.args.get('recipe_id')
    if not recipe_id:
        return jsonify({"error": "Recipe id is required to fetch the comments"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Fetch comments for the recipe ID
        cursor.execute("""
        SELECT feedback_id, recipe_id, message, rating, user_id, last_update_date
        FROM feedback 
        WHERE recipe_id = %s
        """, (recipe_id,))

        comments = cursor.fetchall()

        commentsWithUserInfo = []
        for comment in comments:
            feedback_id, recipe_id, message, rating, user_id, last_update_date = comment
            last_update_date = last_update_date.strftime('%Y-%m-%d')

            # Fetch user info for the comment
            cursor.execute("""
            SELECT username, profile_picture 
            FROM users 
            WHERE user_id = %s
            """, (user_id,))
            user_info = cursor.fetchone()

            if user_info:
                username, profile_picture = user_info
                base64_picture = base64.b64encode(profile_picture).decode('utf-8') if profile_picture else None
            else:
                username, base64_picture = None, None  # Default values if user not found

            commentsWithUserInfo.append({
                "feedback_id": int(feedback_id),
                "recipe_id": int(recipe_id),
                "message": message,
                "rating": float(rating),  # Ensure rating is numeric
                "user_id": int(user_id),
                "user_name": username,
                "last_update_date": last_update_date,
                "user_picture": f"data:image/jpeg;base64,{base64_picture}"
            })
        print(commentsWithUserInfo)
        return jsonify(commentsWithUserInfo), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/api/addFeedback', methods=['POST'])
def update_feedback():
    data = request.get_json()
    
    recipe_id = data.get("recipe_id")
    user_id = data.get("user_id")
    rating = data.get("rating")
    comment = data.get("comment")
    feedback_id = data.get("feedback_id")
    last_update_date = datetime.today()
    last_update_date = last_update_date.strftime('%Y-%m-%d')
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        if feedback_id > -1:  # Update existing feedback
            cursor.execute("""
                UPDATE feedback
                SET rating = %s, message = %s, last_update_date = %s
                WHERE feedback_id = %s
            """, (rating, comment, last_update_date, feedback_id))
        else:  # Add new feedback
            cursor.execute("""
                INSERT INTO feedback (recipe_id, user_id, rating, message,last_update_date)
                VALUES (%s, %s, %s, %s, %s)
            """, (recipe_id, user_id, rating, comment, last_update_date))
        
            # Fetch the feedback_id using recipe_id and user_id
            cursor.execute("""
                SELECT feedback_id
                FROM feedback
                WHERE recipe_id = %s AND user_id = %s
                LIMIT 1
            """, (recipe_id, user_id))
            feedback_id = cursor.fetchone()[0]

        conn.commit()
        
        return jsonify({
            "recipe_id": recipe_id,
            "feedback_id": feedback_id
        }), 200
    
    except Exception as e:
        if conn:
            conn.rollback()  # Rollback in case of error
        return jsonify({"error": str(e)}), 500
    
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


@app.route('/api/deleteComment', methods=['POST'])
def delete_comment():
    data = request.get_json()
    comment_id = data.get('commentId')  # Extract `commentId` from the request body

    if not comment_id:
        return jsonify({"error": "Comment ID is required"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Delete the comment by ID
        cursor.execute("DELETE FROM feedback WHERE feedback_id = %s", (comment_id,))
        conn.commit()
        return jsonify({"message": "Comment deleted successfully"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/getComments', methods=['GET'])
def get_comments_for_recipe():
    """
    Fetch comments for a recipe along with user profile picture and username.
    """
    recipe_title = request.args.get('title')
    if not recipe_title:
        return jsonify({"error": "Recipe title is required to fetch the comments"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Get the recipe ID from the table
        cursor.execute("""
        SELECT recipe_id FROM recipes WHERE title = %s
        """, (recipe_title,))
        recipe = cursor.fetchone()

        if not recipe:
            return jsonify({"error": "Recipe not found"}), 404

        recipe_id = recipe[0]

        # Fetch comments for the recipe ID
        cursor.execute("""
        SELECT feedback_id, recipe_id, message, rating, user_id, last_update_date
        FROM feedback 
        WHERE recipe_id = %s
        """, (recipe_id,))

        comments = cursor.fetchall()

        commentsWithUserInfo = []
        for comment in comments:
            feedback_id, recipe_id, message, rating, user_id, last_update_date = comment
            last_update_date = last_update_date.strftime('%Y-%m-%d')

            # Fetch user info for the comment
            cursor.execute("""
            SELECT username, profile_picture 
            FROM users 
            WHERE user_id = %s
            """, (user_id,))
            user_info = cursor.fetchone()

            if user_info:
                username, profile_picture = user_info
                base64_picture = base64.b64encode(profile_picture).decode('utf-8') if profile_picture else None
            else:
                username, base64_picture = None, None  # Default values if user not found

            commentsWithUserInfo.append({
                "feedback_id": int(feedback_id),
                "recipe_id": int(recipe_id),
                "message": message,
                "rating": float(rating),  # Ensure rating is numeric
                "user_id": int(user_id),
                "user_name": username,
                "last_update_date": last_update_date,
                "user_picture": f"data:image/jpeg;base64,{base64_picture}"
            })
        print(commentsWithUserInfo)
        return jsonify(commentsWithUserInfo), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()

@app.route('/api/details', methods=['GET'])
def get_recipe_details():
    recipe_id = request.args.get('recipe_id')
    if not recipe_id:
        return jsonify({"error": "Recipe title is required"}), 400

    conn = None
    cursor = None
    try:
        # Establish the database connection
        conn = get_db_connection()
        cursor = conn.cursor()

        # Step 1: Fetch basic recipe details
        cursor.execute("""
            SELECT array_to_string(meal_type,', '), estimated_time, instructions, ingredients, servings, array_to_string(dietary_info,', '), creation_date, created_by, approvalstatus,  title, description, image
            FROM recipes
            WHERE recipe_id = %s
        """, (recipe_id,))
        recipe = cursor.fetchone()

        cursor.execute("""
            SELECT username
            FROM users
            WHERE user_id = %s
        """, (recipe[7],))
        user = cursor.fetchone()
        
        if not recipe:
            return jsonify({"error": "Recipe not found"}), 404

        # Access tuple elements by index
        meal_type = recipe[0]
        estimated_time = recipe[1]
        instructions = recipe[2]
        ingredients_list = recipe[3]
        servings = recipe[4]
        dietary_info = recipe[5]
        creation_date = recipe[6]
        created_by = recipe[7]
        created_by_username = user
        approvalstatus = recipe[8]
        recipe_title = recipe[9]
        recipeid = recipe_id
        description = recipe[10]
        image = recipe[11]
        # favorite = recipe[12]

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
        print(dietary_info.replace(" ","").replace("'","").split(","))
        for dietary_id in dietary_info.replace(" ","").replace("'","").split(","):
            cursor.execute("SELECT preference FROM dietary_preferences WHERE dietary_pref_id = %s", (dietary_id,))
            dietary_result = cursor.fetchone()
            preference = dietary_result[0] if dietary_result else None
            if preference:
                dietary_preferences.append(preference)
            print("Dietary Preference:", preference)  # Debugging
        
        # if favorite:
        #     pass
        # else:
        #     favorite = False
            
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
            "created_by": created_by,
            "created_by_username": created_by_username,
            "approvalstatus": approvalstatus,
            "recipeid": recipeid,
            "created_by": created_by,
            "created_by_username": created_by_username,
            "description" : description,
            "image":image
            # "favorite": favorite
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

@app.route('/api/admin/pending-recipes', methods=['GET'])
def get_pending_recipes():
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # SQL query to fetch all recipes with status 'Pending'
        query = sql.SQL("SELECT recipe_id, title, last_update_date FROM recipes WHERE approvalstatus = %s")
        cursor.execute(query, ['Pending'])
        
        # Fetch the result
        pending_recipes = cursor.fetchall()

        # Prepare the response data
        result = [{'id': recipe[0], 'name': recipe[1], 'Pending_since': recipe[2]} for recipe in pending_recipes]
        
        # Return the result as a JSON response
        return jsonify(result)
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/api/admin/recipe-details/<int:recipe_id>', methods=['GET'])
def admin_recipe_details(recipe_id):
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Query to fetch basic recipe details
        recipe_query = sql.SQL("""
            SELECT 
                r.recipe_id, r.title, r.image, r.instructions, r.description, 
                r.cuisine, r.dietary_info, r.last_update_date, r.ingredients
            FROM 
                recipes r
            WHERE 
                r.recipe_id = %s
        """)

        cursor.execute(recipe_query, [recipe_id])
        recipe = cursor.fetchone()

        if not recipe:
            return jsonify({"error": "Recipe not found"}), 404

        # Extract the recipe details
        recipe_data = {
            'id': recipe[0],
            'title': recipe[1],
            'image': recipe[2],
            'instructions': recipe[3],
            'description': recipe[4],
            'cuisine': recipe[5],
            'last_updated_date': recipe[7],
        }

        # Get dietary preference IDs
        dietary_pref_ids = recipe[6]  # Assuming dietary_info is a list of IDs

        # Fetch dietary preferences from the dietary_preferences table
        if dietary_pref_ids:
            dietary_query = sql.SQL("""
                SELECT preference FROM dietary_preferences WHERE dietary_pref_id = ANY(%s)
            """)
            cursor.execute(dietary_query, (dietary_pref_ids,))
            dietary_preferences = [pref[0] for pref in cursor.fetchall()]
        else:
            dietary_preferences = []

        # Add dietary preferences to the response
        recipe_data['dietary_info'] = dietary_preferences

        # Get the ingredient list (ingredient IDs) from the recipe table
        ingredient_data = recipe[8]  # Assuming this is a list of lists: [[id, unit, qty], ...]

        # Extract only the ingredient IDs (first element of each sublist)
        ingredient_ids = [item[0] for item in ingredient_data if isinstance(item, list) and len(item) > 0]

        # Fetch ingredients from the ingredients table based on the ingredient IDs
        ingredient_query = sql.SQL("""
            SELECT name FROM ingredients WHERE ingredient_id = ANY(%s)
        """)

        cursor.execute(ingredient_query, (ingredient_ids,))
        ingredients = [ingredient[0] for ingredient in cursor.fetchall()]

        # Add ingredients to the response
        recipe_data['ingredients'] = ingredients

        # Check if the recipe is in the proposed recipes column of the user table
        user_query = sql.SQL("""
            SELECT user_id, username FROM users 
            WHERE %s = ANY(proposed_recipes)
        """)

        cursor.execute(user_query, [recipe_id])
        user = cursor.fetchone()

        if user:
            # If a match is found, add user details to the recipe data
            recipe_data['user_details'] = {
                'id': user[0],
                'username': user[1]
            }

        # Return the detailed recipe information as JSON
        return jsonify(recipe_data)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()

def validate_date_format(date_str):
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True
    except ValueError:
        return False

@app.route('/api/searching/admin', methods=['GET'])
def search_recipes():
    # Get query parameters
    recipe_id = request.args.get('recipe_id')
    last_update_date = request.args.get('last_update_date')
    # updated_since = request.args.get('updated_since')  # For range search

    # Validate date formats
    if last_update_date and not validate_date_format(last_update_date):
        return jsonify({"error": "Invalid format for last_update_date. Use YYYY-MM-DD"}), 400
    # if updated_since and not validate_date_format(updated_since):
    #     return jsonify({"error": "Invalid format for updated_since. Use YYYY-MM-DD"}), 400

    # Ensure at least one parameter is provided
    if not recipe_id and not last_update_date:
        return jsonify({"error": "Provide at least one of recipe_id, last_update_date, or updated_since"}), 400

    # Build the query dynamically based on input
    query = "SELECT title, approvalstatus FROM recipes WHERE "
    params = []
    conditions = []

    if recipe_id:
        conditions.append("recipe_id = %s")
        params.append(recipe_id)

    if last_update_date:
        conditions.append("last_update_date = %s")
        params.append(last_update_date)

    # if updated_since:
    #     conditions.append("last_update_date >= %s")
    #     params.append(updated_since)

    query += " AND ".join(conditions)

    # Execute the query
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    try:
        with conn.cursor() as cur:
            cur.execute(query, tuple(params))
            results = cur.fetchall()
            columns = [desc[0] for desc in cur.description]  # Get column names
            recipes = [dict(zip(columns, row)) for row in results]  # Format results as list of dicts
        conn.close()
        return jsonify(recipes), 200
    except Exception as e:
        print("Error executing query:", e)
        return jsonify({"error": "Query execution failed"}), 500

@app.route('/api/update_approval', methods=['POST'])
def update_approval():
    try:
        # Get data from request
        data = request.json
        user_id = data.get('user_id')
        #user_id = session.get("user_id") #Not sure why this is not working!
        print(user_id)
        print(session)
        recipe_id = data.get('recipe_id')
        approvalstatus = data.get('approval_status')
        reason = data.get('reason')

        if not user_id or not recipe_id or not approvalstatus:
            return jsonify({"error": "Missing required fields"}), 400

        # Establish database connection
        # conn = psycopg2.connect(
        #     host=DB_HOST,
        #     database=DB_NAME,
        #     user=DB_USER,
        #     password=DB_PASSWORD,
        #     port=DB_PORT
        # )
        conn = get_db_connection()
        cursor = conn.cursor()

        # Update recipes table
        today = datetime.now(timezone.utc).date()
        update_recipe_query = sql.SQL("""
            UPDATE recipes
            SET approvalstatus = %s,
                last_update_date = %s,
                rejected_reason = %s                   
            WHERE recipe_id = %s
        """)
        cursor.execute(update_recipe_query, (approvalstatus, today, reason, recipe_id))

        # Fetch current reviewed_recipes for the user
        fetch_user_query = sql.SQL("SELECT reviewed_recipes FROM users WHERE user_id = %s")
        cursor.execute(fetch_user_query, (user_id,))
        result = cursor.fetchone()

        if not result:
            return jsonify({"error": "User not found"}), 404

        reviewed_recipes = result[0] if result[0] else []

        # Append the recipe_id to reviewed_recipes if not already present
        if recipe_id not in reviewed_recipes:
            reviewed_recipes.append(recipe_id)

        # Update users table
        # update_user_query = sql.SQL("""
        #     UPDATE users
        #     SET reviewed_recipes = %s
        #     WHERE user_id = %s
        # """)
        # cursor.execute(update_user_query, (json.dumps(reviewed_recipes), user_id))
        
        update_user_query = sql.SQL("""
    UPDATE users
    SET reviewed_recipes = 
        CASE 
            WHEN reviewed_recipes IS NULL THEN ARRAY[%s]::INTEGER[]
            ELSE array_append(reviewed_recipes, %s)
        END
    WHERE user_id = %s
""")
        cursor.execute(update_user_query, (recipe_id, recipe_id, user_id))
        # Commit changes and close connection
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Approval status updated successfully"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# API to update saved_recipes
@app.route('/api/update-saved-recipes', methods=['POST'])
def update_saved_recipes():
    try:
        # Parse data from the request body
        data = request.get_json()
        user_id = data.get('user_id')
        recipe_id = int(data.get('recipe_id'))

        if not user_id or not recipe_id:
            return jsonify({'error': 'user-id and recipe-id are required'}), 400

        # Connect to the database
        conn = get_db_connection()
        cursor = conn.cursor()

        # Fetch the current saved_recipes
        cursor.execute("SELECT saved_recipes FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()

        if result is None:
            return jsonify({'error': 'User not found'}), 404

        saved_recipes = result[0] or []  # Default to empty list if NULL

        # Update the saved_recipes list
        if recipe_id not in saved_recipes:
            saved_recipes.append(recipe_id)
            cursor.execute(
                "UPDATE users SET saved_recipes = %s WHERE user_id = %s",
                (saved_recipes, user_id)
            )
            conn.commit()
            cursor.close()
            conn.close() 
            return jsonify({'message': 'Recipe saved successfully'}), 200    
        else:
            saved_recipes.remove(recipe_id)
            cursor.execute(
                "UPDATE users SET saved_recipes = %s WHERE user_id = %s",
                (saved_recipes, user_id)
            )
            conn.commit()
            cursor.close()
            conn.close() 
            return jsonify({'message': 'Recipe removed from saved recipes'}), 200    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/isSaved', methods=['POST'])
def isSaved():
    user_id = request.json.get('user_id')
    recipe_id = request.json.get('recipe_id')
    if not user_id or not recipe_id:
        return jsonify({"error": "user_id and recipe_id are required"}), 400
    
    # Establish a connection to the database
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('select true isfavorite from users where user_id = %s and %s = any(saved_recipes)',[user_id,recipe_id])
        otp = cursor.fetchone()
        # if otp is None:
        #     return jsonify({"message": "User not found"}), 404
        flag = otp[0]
        if flag is None:
            flag = False
        else:
            flag = True
        return jsonify({"isfavorite": flag})
    
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()    

@app.route('/api/saved', methods=['POST'])
def saved():
    user_id = request.json.get('user_id')  # Retrieve user_id from the frontend request

    # Establish a connection to the database
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Query to fetch saved_recipe ids from the user table
        cursor.execute("SELECT saved_recipes FROM users WHERE user_id = %s;", (user_id,))
        user = cursor.fetchone()
        if user is None:
            return jsonify({"message": "User not found"}), 404

        saved_recipe_ids = user[0]  # Get the saved_recipe column (an array of recipe ids)
        if not saved_recipe_ids:
            return jsonify({"message": "No saved recipes found"}), 404

        # Query to fetch the recipe titles based on the saved_recipe ids
        cursor.execute('''SELECT recipe_id, title, image, approvalstatus, creation_date
                        FROM recipes WHERE recipe_id = ANY(%s);''', (saved_recipe_ids,))
        recipes = cursor.fetchall()

        # Extract recipe titles from the query result
        recipe_titles = [
                    {
                        "title" : recipe[1],
                        "image" : recipe[2],
                        "approval_status":recipe[3],
                        "creation_date":recipe[4].strftime("%Y-%m-%d"),
                        "recipe_id":recipe[0]
                    }
                    for recipe in recipes
                ]

        # Return the list of recipe titles
        return jsonify({"recipes": recipe_titles})

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


# API to update saved_recipes
@app.route('/api/update-saved-recipes', methods=['POST'])
def update_saved_recipes():
    try:
        # Parse data from the request body
        data = request.get_json()
        user_id = data.get('user_id')
        recipe_id = int(data.get('recipe_id'))

        if not user_id or not recipe_id:
            return jsonify({'error': 'user-id and recipe-id are required'}), 400

        # Connect to the database
        conn = get_db_connection()
        cursor = conn.cursor()

        # Fetch the current saved_recipes
        cursor.execute("SELECT saved_recipes FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()

        if result is None:
            return jsonify({'error': 'User not found'}), 404

        saved_recipes = result[0] or []  # Default to empty list if NULL

        # Update the saved_recipes list
        if recipe_id not in saved_recipes:
            saved_recipes.append(recipe_id)
            cursor.execute(
                "UPDATE users SET saved_recipes = %s WHERE user_id = %s",
                (saved_recipes, user_id)
            )
            conn.commit()
            cursor.close()
            conn.close() 
            return jsonify({'message': 'Recipe saved successfully'}), 200    
        else:
            saved_recipes.remove(recipe_id)
            cursor.execute(
                "UPDATE users SET saved_recipes = %s WHERE user_id = %s",
                (saved_recipes, user_id)
            )
            conn.commit()
            cursor.close()
            conn.close() 
            return jsonify({'message': 'Recipe removed from saved recipes'}), 200    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/isSaved', methods=['POST'])
def isSaved():
    user_id = request.json.get('user_id')
    recipe_id = request.json.get('recipe_id')
    if not user_id or not recipe_id:
        return jsonify({"error": "user_id and recipe_id are required"}), 400
    
    # Establish a connection to the database
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('select true isfavorite from users where user_id = %s and %s = any(saved_recipes)',[user_id,recipe_id])
        otp = cursor.fetchone()
        # if otp is None:
        #     return jsonify({"message": "User not found"}), 404
        flag = otp[0]
        if flag is None:
            flag = False
        else:
            flag = True
        return jsonify({"isfavorite": flag})
    
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()    

@app.route('/api/saved', methods=['POST'])
def saved():
    user_id = request.json.get('user_id')  # Retrieve user_id from the frontend request

    # Establish a connection to the database
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # Query to fetch saved_recipe ids from the user table
        cursor.execute("SELECT saved_recipes FROM users WHERE user_id = %s;", (user_id,))
        user = cursor.fetchone()
        if user is None:
            return jsonify({"message": "User not found"}), 404

        saved_recipe_ids = user[0]  # Get the saved_recipe column (an array of recipe ids)
        if not saved_recipe_ids:
            return jsonify({"message": "No saved recipes found"}), 404

        # Query to fetch the recipe titles based on the saved_recipe ids
        cursor.execute('''SELECT recipe_id, title, image, approvalstatus, creation_date
                        FROM recipes WHERE recipe_id = ANY(%s);''', (saved_recipe_ids,))
        recipes = cursor.fetchall()

        # Extract recipe titles from the query result
        recipe_titles = [
                    {
                        "title" : recipe[1],
                        "image" : recipe[2],
                        "approval_status":recipe[3],
                        "creation_date":recipe[4].strftime("%Y-%m-%d"),
                        "recipe_id":recipe[0]
                    }
                    for recipe in recipes
                ]

        # Return the list of recipe titles
        return jsonify({"recipes": recipe_titles})

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()



if __name__ == '__main__':
    # Bind to 0.0.0.0 to ensure it works across Docker/VM if needed
    app.run(debug=True, host='0.0.0.0', port=5000)