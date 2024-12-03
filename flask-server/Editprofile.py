from flask import Blueprint, request, jsonify, session  # Import session explicitly
import psycopg2
import os

url = os.getenv("DATABASE_URL")

edit_profile = Blueprint('edit_profile', __name__)

@edit_profile.route('/api/getpreferences', methods=['GET'])
def get_all_preferences():
    """
    Fetch all dietary preferences
    """
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT dietary_pref_id, preference FROM dietary_preferences")
        preferences = [{'id': row[0], 'name': row[1]} for row in cursor.fetchall()]
        return jsonify(preferences)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@edit_profile.route('/api/getuserpreferences', methods=['GET'])
def get_user_preferences():
    """
    Fetch user-specific dietary preferences
    """
    user_id = session.get("user_id")  # Restored session-based user identification
    if not user_id:
        return jsonify({"error": "User not logged in"}), 401

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT dietary_preferences FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()

        if not result or not result[0]:
            return jsonify([])

        preference_ids = result[0]
        cursor.execute("SELECT dietary_pref_id, preference FROM dietary_preferences WHERE dietary_pref_id = ANY(%s)", (preference_ids,))
        preferences = [{'id': row[0], 'name': row[1]} for row in cursor.fetchall()]
        return jsonify(preferences)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()


@edit_profile.route('/api/setuserpreferences', methods=['POST'])
def update_user_preferences():
    """
    Update user-specific dietary preferences
    """
    user_id = session.get("user_id")  # Restored session-based user identification
    data = request.json
    preferences = data.get('preferences', [])

    if not user_id:
        return jsonify({'error': 'User not logged in'}), 401

    conn = psycopg2.connect(url)
    cursor = conn.cursor()

    try:
        if preferences:
            preferences_array = "{" + ",".join(preferences) + "}"
            cursor.execute("""
                UPDATE users 
                SET dietary_preferences = %s 
                WHERE user_id = %s
            """, (preferences_array, user_id))
        else:
            cursor.execute("""
                UPDATE users 
                SET dietary_preferences = NULL 
                WHERE user_id = %s
            """, (user_id,))

        conn.commit()
        return jsonify({'message': 'Preferences updated successfully'})
    except Exception as e:
        conn.rollback()
        return jsonify({'error': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

import base64  # Import Base64 for encoding binary data

@edit_profile.route('/api/getuserpicture', methods=['GET'])
def get_user_picture():
    """
    Fetch the user's profile picture
    """
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "User not logged in"}), 401

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT profile_picture FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()

        if result and result[0]:  # Check if profile_picture exists
            # Encode the binary data to Base64
            base64_picture = base64.b64encode(result[0]).decode('utf-8')
            return jsonify({"picture_url": f"data:image/jpeg;base64,{base64_picture}"}), 200
        else:
            return jsonify({"picture_url": None}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()



@edit_profile.route('/api/updateuserpicture', methods=['POST'])
def update_user_picture():
    """
    Update the user's profile picture
    """
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "User not logged in"}), 401

    picture_file = request.files.get('profile_picture')
    if not picture_file:
        return jsonify({"error": "No file provided"}), 400

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET profile_picture = %s WHERE user_id = %s", (picture_file.read(), user_id))
        conn.commit()
        return jsonify({"message": "Profile picture updated successfully!"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()
        
@edit_profile.route('/api/getuserinfo', methods=['GET'])
def get_user_info():
    """
    To Fetch user profile details like 
    username, full name, description, email, creation_date, number of recipes created, saved and viewed
    """
    user_id = session.get("user_id")  # Restored session-based user identification
    if not user_id:
        return jsonify({"error": "User not logged in"}), 401

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("""select user_id, username, full_name, description, email, creation_date, 
                            cardinality(saved_recipes) saved_recipes,
                            cardinality(proposed_recipes) submitted_recipes,
                            cardinality(viewed_recipes) viewed_recipes
                            from users WHERE user_id = %s""", (user_id,))
        result = cursor.fetchone()
        
        if not result or not result[0]:
            return jsonify([])
        
        return jsonify({   
                    "user_id": result[0], 
                    "username": result[1],
                    "full_name": result[2],
                    "description": result[3],
                    "email": result[4],
                    "creation_date": result[5],
                    "saved_recipes": result[6],
                    "submitted_recipes": result[7],
                    "viewed_recipes": result[8]
                } )
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()