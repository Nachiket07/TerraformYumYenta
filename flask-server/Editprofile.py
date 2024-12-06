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
    # Retrieve user_id from query parameters or session fallback
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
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

@edit_profile.route('/api/getcreatordetails', methods=['GET'])
def get_creator_details():
    """
    Fetch the user's profile picture
    """
    creator_id = request.args.get('creator_id', type=int)

    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    try:
        if(creator_id>-1):
            cursor.execute("SELECT username,profile_picture,description,creation_date FROM users WHERE user_id = %s", (creator_id,))
            result = cursor.fetchone()

            if result and result[1]:  # Check if profile_picture exists
                # Encode the binary data to Base64
                base64_picture = base64.b64encode(result[1]).decode('utf-8')
                creatorDetails=[{
                "picture_url": f"data:image/jpeg;base64,{base64_picture}",
                "username": result[0],
                "description": result[2],
                "creation_date": result[3]
                }]   
            else:
                creatorDetails=[{
                "picture_url": "",
                "username": result[0],
                "description": result[2],
                "creation_date": result[3]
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


@edit_profile.route('/api/get_user_details', methods=['POST'])
def get_user_details():
    """
    Fetch detailed information for a user based on user_id
    """
    # Extract user_id from the request
    data = request.json
    user_id = data.get("user_id")

    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        # Connect to the database
        conn = psycopg2.connect(url)
        cursor = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)

        # Query to fetch user details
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

        # Prepare the response data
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

        # Close the database connection
        cursor.close()
        conn.close()

        return jsonify(user_details), 200

    except psycopg2.Error as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500