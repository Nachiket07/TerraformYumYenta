import os
from flask import Blueprint, Flask, request, jsonify
import psycopg2
import psycopg2.extras
from flask_mail import Mail, Message
from flask_cors import CORS
import string
import random


forgot_password = Blueprint('forgot_password', __name__)


url = os.getenv("DATABASE_URL")

CORS(forgot_password, resources={r"/api/*": {"origins": [
    "https://www.yumyenta.com", 
    "https://yumyenta.com", 
    "https://react-client.fly.dev", 
    "http://127.0.0.1:5173", 
    "http://localhost:5173"
]}}, supports_credentials=True)

# Endpoint to first check if email exists.
# If it exists, send an email with a one-time password
@forgot_password.route('/api/forgotpassword', methods=['GET'])
def forgotPassword():
    from server import mail
    from server import bcrypt
    
    query = request.args.get('query', '')
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    cursor.execute("SELECT email FROM users WHERE email = %s", (query,))
    result = cursor.fetchone()

    if result is None:
        return {'message': 'Email not found in the system'}, 404

    userEmail = result[0]

    oneTimePassword = ''.join(random.choices(string.ascii_letters,k=10))
    storedOneTimePasword = bcrypt.generate_password_hash(oneTimePassword).decode('utf8')
    
    cursor.execute("""
        UPDATE users
        SET one_time_password = %s
        WHERE email = %s
    """, (storedOneTimePasword, userEmail))
    conn.commit()
    cursor.close()
    conn.close()

    msg = Message( 
                'YumYenta - Password Reset', 
                sender ='yumyenta@gmail.com', 
                recipients = [userEmail] 
               ) 
    msg.body = 'Hello, your one-time password is: '+oneTimePassword
    mail.send(msg) 

    return jsonify(userEmail)


# Route to handle upating a users password
@forgot_password.route('/api/updatepassword', methods=['POST'])
def update_password():
    from server import bcrypt

    data = request.get_json()
    userId = data.get('userId')
    currentPassword = data.get('currentPassword')
    newPassword = data.get('newPassword')
    storedNewPasword = bcrypt.generate_password_hash(newPassword).decode('utf8')

    try:
        conn = psycopg2.connect(url)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT password FROM users WHERE user_id = %s",
            (userId,)
        )
        
        storedPassword = cursor.fetchone()[0]
        cursor.close()
        conn.close()

        if storedPassword is None:
            return jsonify({"error": "Error finding account, try again later!"}), 401

        if (bcrypt.check_password_hash(storedPassword,currentPassword)):  
            try:
                conn = psycopg2.connect(url)
                cursor = conn.cursor()
                cursor.execute("""
                    UPDATE users
                    SET password = %s
                    WHERE user_id = %s
                """, (storedNewPasword, userId))
                conn.commit()
                cursor.close()
                conn.close()
                return jsonify({"message": "Password Update Successful!"}), 200
            except psycopg2.Error as e:
                return jsonify({"error": str(e)}), 500
        else:
            return jsonify({"message": "Incorrect current password!"}), 401

    except psycopg2.Error as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    forgot_password.run(debug=True)
