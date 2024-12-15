import os
from flask import Blueprint, request, jsonify
import psycopg2
import psycopg2.extras
from flask_cors import CORS
from psycopg2 import sql

recipe_details = Blueprint('recipe_details', __name__)

url = os.getenv("DATABASE_URL")

CORS(recipe_details, resources={r"/api/*": {"origins": [
    "https://www.yumyenta.com", 
    "https://yumyenta.com", 
    "https://react-client.fly.dev", 
    "http://127.0.0.1:5173", 
    "http://localhost:5173"
]}}, supports_credentials=True)

# Fetches the average rating for a given recipe
@recipe_details.route('/api/fetch_avg_rating', methods=['GET'])
def fetch_avg_rating():  
    recipe_id = request.args.get('recipe_id') 
    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        cursor.execute("""
        SELECT rating
        FROM feedback 
        WHERE recipe_id = %s
        """, (recipe_id,))

        ratings = cursor.fetchall()
        avgRating = 0
        if len(ratings) > 0:
            for rating in ratings:
                avgRating += float(rating[0])
        return jsonify({"avgRating": "N/A" if len(ratings) == 0 else round(avgRating/len(ratings), 2)})
    except Exception as e:
        print("Error occurred in fetch_avg_rating", e)
    finally:
        cursor.close()
        conn.close()

# Fetches the proposed recipes submitted by a user
@recipe_details.route('/api/get_submitted_recipes', methods=['POST'])
def get_proposed_recipes():
    data = request.json
    user_identifier = data.get('user_id') or data.get('username')

    if not user_identifier:
        return jsonify({"error": "Please provide user_id or username"}), 400

    try:
        conn = psycopg2.connect(url)
        cur = conn.cursor()

        # Checks whether user_identifier is an ID or a username
        if isinstance(user_identifier, int): 
            query_user = sql.SQL("""
                SELECT proposed_recipes FROM users
                WHERE user_id = %s
            """)
            cur.execute(query_user, (user_identifier,))
        else:  
            query_user = sql.SQL("""
                SELECT proposed_recipes FROM users
                WHERE username = %s
            """)
            cur.execute(query_user, (user_identifier,))
        
        user = cur.fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        proposed_recipes = user[0]
        if not proposed_recipes:
            return jsonify({"error": "No proposed recipes found"}), 404

        # Fetches details of the proposed recipes
        query_recipes = sql.SQL("""
            SELECT recipe_id, title, image, approvalstatus, creation_date
            FROM recipes
            WHERE recipe_id = ANY(%s)
        """)
        cur.execute(query_recipes, (proposed_recipes,))
        recipes = cur.fetchall()

        recipes_data = [
            {
                "title": recipe[1],
                "image": recipe[2],
                "approval_status": recipe[3],
                "creation_date": recipe[4].strftime("%Y-%m-%d"),
                "recipe_id": recipe[0]
            }
            for recipe in recipes
        ]

        cur.close()
        conn.close()

        return jsonify({"recipes": recipes_data}), 200
    
    except psycopg2.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500

# Fetches the recipes recently viewed by a user
@recipe_details.route('/api/get_viewed_recipes', methods=['POST'])
def get_viewed_recipes():
    data = request.json
    user_id = data.get('user_id')

    if not user_id:
        return jsonify({"error": "Please provide user_id"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT viewed_recipes FROM users WHERE user_id = %s",
            (user_id,)
        )
        
        viewedRecipes = cursor.fetchone()

        viewed_recipes_list = viewedRecipes[0]
    
        if not viewed_recipes_list:
            return jsonify({"error": "No recently viewed recipes found"}), 200

        # Fetches details of the recently viewed recipes
        recipePreData = []
        for recipe in viewed_recipes_list:
            cursor.execute("""
                SELECT recipe_id, title, image, creation_date
                FROM recipes
                WHERE recipe_id = %s
            """, (recipe,))
            recipeInfo = cursor.fetchone()
            recipePreData.append(recipeInfo)

        recipes_data = [
            {
                "title": recipe[1],
                "image": recipe[2],
                "creation_date": recipe[3].strftime("%Y-%m-%d"),
                "recipe_id": recipe[0]
            }
            for recipe in recipePreData
        ]

        cursor.close()
        conn.close()

        return jsonify({"recipes": recipes_data}), 200
    
    except psycopg2.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500

# Adds a recipe to the recently viewed list for a user
@recipe_details.route('/api/add_recently_viewed', methods=['POST'])
def add_viewed_recipes():
    data = request.json
    user_id = data.get('user_id')
    recipe_id = int(data.get('recipeID'))

    if not user_id or not recipe_id:
        return jsonify({"error": "Please provide user_id and recipeID"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()

        # Adds or moves the recipe to the top of the recently viewed list
        cursor.execute("""
            UPDATE users
            SET viewed_recipes = (
            array_prepend(%s, array_remove(viewed_recipes, %s))
            )
            WHERE user_id = %s;
        """, (recipe_id, recipe_id, user_id))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({"message": "Recipe added to recently viewed list"}), 200

    except psycopg2.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500


if __name__ == '__main__':
    recipe_details.run(debug=True)
