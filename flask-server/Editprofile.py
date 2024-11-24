import psycopg2
from flask import Blueprint, request, jsonify
from psycopg2 import sql
import os

# Load database URL from environment variables
url = os.getenv("DATABASE_URL")

# Create a blueprint for user preferences
edit_profile = Blueprint('edit_profile', __name__)

@edit_profile.route('/api/getuserpreferences', methods=['GET'])
def get_user_preferences():
    """
    Fetch user-specific dietary preferences
    """
    user_id = request.args.get('user_id', None)

    if not user_id:
        return jsonify({'error': 'Missing user_id'}), 400

    conn = psycopg2.connect(url)
    cursor = conn.cursor()

    try:
        # Fetch dietary preferences for the user
        cursor.execute("""
            SELECT dietary_preferences 
            FROM users 
            WHERE user_id = %s
        """, (user_id,))
        result = cursor.fetchone()

        if not result or result[0] is None:
            return jsonify([])  # No preferences set

        # Convert fetched Decimal IDs to a list of strings
        dietary_pref_ids = [str(pref_id) for pref_id in result[0]]

        # Fetch preference names for the preference IDs
        cursor.execute("""
            SELECT dietary_pref_id, preference 
            FROM dietary_preferences 
            WHERE dietary_pref_id = ANY(%s::integer[])
        """, (dietary_pref_ids,))
        preferences = [{'id': row[0], 'name': row[1]} for row in cursor.fetchall()]

        cursor.close()
        conn.close()

        return jsonify(preferences)

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        return jsonify({'error': str(e)}), 500


@edit_profile.route('/api/setuserpreferences', methods=['POST'])
def update_user_preferences():
    """
    Update user-specific dietary preferences
    """
    data = request.json
    user_id = data.get('user_id')
    preferences = data.get('preferences', [])  # List of preference IDs

    if not user_id:
        return jsonify({'error': 'Missing user_id'}), 400

    conn = psycopg2.connect(url)
    cursor = conn.cursor()

    try:
        if preferences:  # If preferences are provided
            # Format preferences as a PostgreSQL array string
            preferences_array = "{" + ",".join(preferences) + "}"

            # Validate preference IDs (ensure they exist in the dietary_preferences table)
            cursor.execute("""
                SELECT dietary_pref_id 
                FROM dietary_preferences 
                WHERE dietary_pref_id = ANY(%s::integer[])
            """, (preferences,))
            valid_preferences = [str(row[0]) for row in cursor.fetchall()]  # Ensure IDs are strings

            if set(preferences) != set(valid_preferences):
                return jsonify({'error': 'One or more invalid dietary preference IDs'}), 400

            # Update the user's dietary preferences
            cursor.execute("""
                UPDATE users 
                SET dietary_preferences = %s 
                WHERE user_id = %s
            """, (preferences_array, user_id))

        else:  # If no preferences are provided (user removed all preferences)
            cursor.execute("""
                UPDATE users 
                SET dietary_preferences = NULL 
                WHERE user_id = %s
            """, (user_id,))

        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({'message': 'Preferences updated successfully'})

    except Exception as e:
        conn.rollback()
        cursor.close()
        conn.close()
        return jsonify({'error': str(e)}), 500


# Run the Flask app
if __name__ == '__main__':
    edit_profile.run(debug=True)