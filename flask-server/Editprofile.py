from flask import Blueprint, request, jsonify, session
import psycopg2
import os

url = os.getenv("DATABASE_URL")

edit_profile = Blueprint('edit_profile', __name__)

# Retrieves all dietary preferences options from DB
@edit_profile.route('/api/getpreferences', methods=['GET'])
def get_all_preferences():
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

# Retrieves user selected dietary preferences from DB
@edit_profile.route('/api/getuserpreferences', methods=['GET'])
def get_user_preferences():
    user_id = session.get("user_id")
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

# Updates user dietary preferences in DB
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

# Retrieves user profile picture from DB
@edit_profile.route('/api/getuserpicture', methods=['GET'])
def get_user_picture():
    #user_id = session.get("user_id")
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        cursor.execute("SELECT profile_picture FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()

        if result and result[0]:
            base64_picture = base64.b64encode(result[0]).decode('utf-8')
            return jsonify({"picture_url": f"data:image/jpeg;base64,{base64_picture}"}), 200
        else:
            return jsonify({"picture_url": None}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

    finally:
        cursor.close()
        conn.close()


# Updates user profile picture in DB
@edit_profile.route('/api/updateuserpicture', methods=['POST'])
def update_user_picture():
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

# Retrieves user profile details for a recipes creator from DB
@edit_profile.route('/api/getcreatordetails', methods=['GET'])
def get_creator_details():
    creator_id = request.args.get('creator_id', type=int)

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        if(creator_id>-1):
            cursor.execute("SELECT username,profile_picture,description,creation_date FROM users WHERE user_id = %s", (creator_id,))
            result = cursor.fetchone()

            creationDate = result[3].strftime("%Y-%m-%d")

            if result and result[1]:
                base64_picture = base64.b64encode(result[1]).decode('utf-8')
                creatorDetails=[{
                "picture_url": f"data:image/jpeg;base64,{base64_picture}",
                "username": result[0],
                "description": result[2],
                "creation_date": creationDate
                }]   
            else:
                creatorDetails=[{
                "picture_url": "",
                "username": result[0],
                "description": result[2],
                "creation_date": creationDate
                }]   
        else:
            creatorDetails=[{
                "picture_url": "",
                "username": "YumYenta",
                "description": "This recipe was created by the YumYenta team",
                "creation_date": "8/1/2024"
                            }]  
        
        return jsonify(creatorDetails), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

# Retrieves user profile details for a specified user from DB
@edit_profile.route('/api/get_user_details', methods=['POST'])
def get_user_details():
    data = request.json
    user_id = data.get("user_id")

    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
        cursor.execute("""
            SELECT
                username,
                dietary_preferences,
                full_name,
                description,
                email,
                saved_recipes,
                proposed_recipes,
                viewed_recipes,
                creation_date
            FROM users
            WHERE user_id = %s
        """, (user_id,))

        user = cursor.fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        user_details = {
            "username": user["username"],
            "dietary_preferences": user["dietary_preferences"],
            "full_name": user["full_name"],
            "description": user["description"],
            "email": user["email"],
            "saved_recipes": user["saved_recipes"],
            "proposed_recipes": user["proposed_recipes"],
            "viewed_recipes": user["viewed_recipes"],
            "creation_date": user["creation_date"].strftime("%Y-%m-%d"),
        }

        cursor.close()
        conn.close()

        return jsonify(user_details), 200

    except psycopg2.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500
    
# Retrieves a users full name from DB
@edit_profile.route('/api/getFullName', methods=['GET'])
def get_user_fullname():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "User not logged in"}), 401

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT full_name FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()

        if not result or not result[0]:
            return jsonify([])
        
        full_name = result[0]

        return jsonify({"full_name" : full_name})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

# Updates a users full name in DB
@edit_profile.route('/api/setFullName', methods=['POST'])
def update_user_FullName():

    data = request.json
    user_id = data.get('userId',)
    fullName = data.get('fullName',)

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET full_name = %s WHERE user_id = %s", (fullName, user_id))
        conn.commit()
        return jsonify({"message": "Full name updated successfully!"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

# Retrieves a users description from DB
@edit_profile.route('/api/getUserDescription', methods=['GET'])
def get_user_description():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "User not logged in"}), 401

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT description FROM users WHERE user_id = %s", (user_id,))
        result = cursor.fetchone()

        if not result or not result[0]:
            return jsonify([])
        
        description = result[0]

        return jsonify({"description" : description})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

# Updates a users description in DB
@edit_profile.route('/api/setUserDescription', methods=['POST'])
def update_user_description():

    data = request.json
    user_id = data.get('userId',)
    description = data.get('description',)

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET description = %s WHERE user_id = %s", (description, user_id))
        conn.commit()
        return jsonify({"message": "Description updated successfully!"}), 200
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()