import os
from flask import Blueprint, Flask, request, jsonify
import psycopg2
import psycopg2.extras
import json

submit_recipe = Blueprint('submit_recipe', __name__)

url = os.getenv("DATABASE_URL")

# Endpoint to fetch ingredients with autocomplete
@submit_recipe.route('/api/getingredients', methods=['GET'])
def get_ingredients():
    query = request.args.get('query', '')
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    cursor.execute("SELECT ingredient_id, name FROM ingredients WHERE name ILIKE %s AND approval_status = 'approved'", (f'%{query}%',))
    ingredients = [{'id': row[0], 'name': row[1]} for row in cursor.fetchall()]
    cursor.close()
    conn.close()
    return jsonify(ingredients)

# Endpoint to fetch units with autocomplete
@submit_recipe.route('/api/getunits', methods=['GET'])
def get_units():
    query = request.args.get('query', '')
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    cursor.execute("SELECT unit_id, unit FROM ingredient_unit WHERE unit ILIKE %s AND approval_status = 'approved'", (f'%{query}%',))
    units = [{'id': row[0], 'name': row[1]} for row in cursor.fetchall()]
    cursor.close()
    conn.close()
    return jsonify(units)

# Endpoint to fetch dietary preferences
@submit_recipe.route('/api/getpreferences', methods=['GET'])
def get_preferences():
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    cursor.execute("SELECT dietary_pref_id, preference FROM dietary_preferences WHERE approval_status = 'approved'")
    preferences = [{'id': row[0], 'name': row[1]} for row in cursor.fetchall()]
    cursor.close()
    conn.close()
    return jsonify(preferences)

# Endpoint to submit a new recipe
@submit_recipe.route('/api/submitrecipe', methods=['POST'])
def submit_new_recipe():
    data = request.json
    title = data.get('title')
    image = data.get('image')
    estimated_time = data.get('estimated_time')
    description = data.get('description')
    instructions = data.get('instructions')
    servings = data.get('servings')
    ingredients_data = data.get('ingredients_data', [])
    dietary_info = data.get('dietary_info', [])
    created_by=data.get('created_by')
    approval_status = 'Pending'

    if not title:
        return jsonify({'message': 'Missing recipe title'}), 401
    
    if not ingredients_data:
        return jsonify({'message': 'Missing ingredients'}), 401
    
    if not instructions:
        return jsonify({'message': 'Missing instructions'}), 401
    
    for ingredient in ingredients_data:
        if not ingredient[0]:
            return jsonify({'message': 'Missing ingredient name'}), 401
        if not ingredient[1]:
            return jsonify({'message': 'Missing ingredient unit'}), 401
        if not ingredient[2]:
            return jsonify({'message': 'Missing ingredient quantity'}), 401

    conn = psycopg2.connect(url)
    cursor = conn.cursor()

    try:
        # Insert new ingredients if needed
        ingredient_ids = []
        for ingredient in ingredients_data:
            ingredient_name = ingredient[0]
            unit_name = ingredient[1]
            quantity = ingredient[2]

            # Check if ingredient exists
            cursor.execute("SELECT ingredient_id FROM ingredients WHERE name = %s", (ingredient_name,))
            ingredient_result = cursor.fetchone()
            if ingredient_result:
                ingredient_id = ingredient_result[0]
            else:
                # Add new ingredient if it does not exist
                cursor.execute("INSERT INTO ingredients (name,approval_status) VALUES (%s,%s) RETURNING ingredient_id", (ingredient_name,"pending"))
                ingredient_id = cursor.fetchone()[0]
                conn.commit()
            
            # Check if unit exists
            cursor.execute("SELECT unit_id FROM ingredient_unit WHERE unit = %s", (unit_name,))
            unit_result = cursor.fetchone()
            if unit_result:
                unit_id = unit_result[0]
            else:
                # Add new ingredient unit if it does not exist
                cursor.execute(
                "INSERT INTO ingredient_unit (unit, approval_status) VALUES (%s, %s) RETURNING unit_id",
                (unit_name, "pending"))
                unit_id = cursor.fetchone()[0]
                conn.commit()
            
            ingredient_ids.append([ingredient_id, unit_id, quantity])

        # Insert new dietary preferences if needed
        dietary_pref_ids = []
        for preference in dietary_info:
            pref_name = preference

            # Check if dietary preference exists
            cursor.execute("SELECT dietary_pref_id FROM dietary_preferences WHERE preference = %s", (pref_name,))
            pref_result = cursor.fetchone()
            if pref_result:
                dietary_pref_id = pref_result[0]
            else:
                # Add new dietary preference if it does not exist
                cursor.execute("INSERT INTO dietary_preferences (preference, approval_status) VALUES (%s,%s) RETURNING dietary_pref_id", (pref_name,"pending"))
                dietary_pref_id = cursor.fetchone()[0]
                conn.commit()

            dietary_pref_ids.append(dietary_pref_id)

        # Insert the recipe with all related data
        cursor.execute("""
            INSERT INTO recipes (title, image, estimated_time, description, instructions, servings, ingredients, dietary_info, created_by, approvalstatus)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING recipe_id
        """, (
            title,
            image,
            estimated_time,
            description,
            instructions,
            servings,
            ingredient_ids,
            dietary_pref_ids,
            created_by,
            approval_status
        ))
        recipe_id = cursor.fetchone()[0]
        conn.commit()

        if created_by > -1:
            cursor.execute("""
                UPDATE users
                SET proposed_recipes = array_append(proposed_recipes, %s)
                WHERE user_id = %s
            """, (recipe_id, created_by))
            conn.commit()

        cursor.close()
        conn.close()
        return jsonify({'message': 'Recipe submitted successfully', 'recipe_id': recipe_id}), 201

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        return jsonify({'error': str(e)}), 500

# Run the Flask app
if __name__ == '__main__':
    submit_recipe.run(debug=True)
