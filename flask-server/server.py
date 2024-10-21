import os
import psycopg2
from dotenv import load_dotenv
from flask import Flask, request

CREATE_DIETARY_PREF_TYPE = (
    "CREATE TYPE dietary_prefs AS ENUM ('vegetarian', 'vegan', 'gluten free');"
)

CREATE_USERS_TABLE = (
    "CREATE TABLE IF NOT EXISTS users (user_id SERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, username TEXT NOT NULL UNIQUE, password TEXT NOT NULL, dietary_pref dietary_prefs[]);"
)

INSERT_NEW_USER = (
     "INSERT INTO users (email,username,password) VALUES (%s,%s,%s);"
)

load_dotenv()

app = Flask(__name__)
url = os.getenv("DATABASE_URL")
connection = psycopg2.connect(url)

#Users API route saurabh
@app.route("/home")
def home():
    return {"home": "home"}

@app.post("/api/create_user")
def create_user():
    data = request.get_json()
    email = data["email"]
    username = data["username"]
    password = data["password"]
    with connection:
            with connection.cursor() as cursor:
                 cursor.execute(CREATE_USERS_TABLE)
                 cursor.execute(INSERT_NEW_USER,(email,username,password))
    return{"email":email,"username":username,"password":password},201



if __name__ == "__main__":
    app.run(debug=True)