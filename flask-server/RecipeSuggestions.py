import os
import psycopg2
from dotenv import load_dotenv
from urllib.parse import urlparse

load_dotenv()  # Load environment variables from .env file

# Parse DATABASE_URL from .env file
database_url = os.getenv("DATABASE_URL")
parsed_url = urlparse(database_url)

# Extract individual components from the URL
DB_NAME = parsed_url.path[1:]  # Skip the leading '/'
DB_USER = parsed_url.username
DB_PASSWORD = parsed_url.password
DB_HOST = parsed_url.hostname
DB_PORT = parsed_url.port

# Function to connect to the database
def get_db_connection():
    return psycopg2.connect(
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        host=DB_HOST,
        port=DB_PORT,
        sslmode='require'  # Enable SSL mode as required
    )

# Helper function to sort by relevance
def sort_by_relevance(query, items):
    return sorted(
        items,
        key=lambda item: (
            not item[0].lower().startswith(query.lower()),  # Prioritize items that start with the query
            item[0].lower().find(query.lower())  # Earlier occurrence of query comes first
        )
    )

# Function to get ingredient suggestions with relevance sorting
def get_ingredient_suggestions(query):
    connection = get_db_connection()
    cursor = connection.cursor()
    # Only fetch ingredients where approval_status is 'approved'
    cursor.execute(
        "SELECT name FROM ingredients WHERE name ILIKE %s AND approval_status = 'approved';",
        (f"%{query}%",)
    )
    ingredients = cursor.fetchall()
    cursor.close()
    connection.close()

    # Sort ingredients by relevance
    sorted_ingredients = sort_by_relevance(query, ingredients)
    return [row[0] for row in sorted_ingredients]  # Return only names


# Function to get recipe name suggestions with relevance sorting
def get_recipe_name_suggestions(query):
    connection = get_db_connection()
    cursor = connection.cursor()
    # Only fetch recipes where approval_status is 'approved'
    cursor.execute(
        "SELECT title, recipe_id FROM recipes WHERE title ILIKE %s AND approvalstatus = 'approved';",
        (f"%{query}%",)
    )
    recipes = cursor.fetchall()
    cursor.close()
    connection.close()

    # Sort recipes by relevance
    sorted_recipes = sort_by_relevance(query, recipes)
    return [row[0] for row in sorted_recipes]  # Return only names

