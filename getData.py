import psycopg2
import requests
import json
import sys

count = 100
iterations = 10

# Connect to the database
connection = psycopg2.connect(
    host="ep-divine-rice-a5mhtk5s.us-east-2.aws.neon.tech",
    database="neondb",
    user="neondb_owner",
    password="0FAGkxeIvB9u"
)
# Create a cursor object
cursor = connection.cursor()

url = 'https://api.spoonacular.com/recipes/random?apiKey=0c272d5b9265425ca6f647309bec5520&number='+ str(count)
new = 0
no = count*iterations
for i in range(iterations):
    # print(f'interation number: {i}')
    try:
        # Make a GET request to the API
        # print(url)
        response = requests.get(url)
        # print(f'Calling API, response: {response}')

        # Check if the request was successful
        if response.status_code == 200:
            # Parse the JSON response
            Rdata = response.json()
            # print(Rdata)
            # print('parsing done')

            for list_objs in Rdata['recipes']:
                # try:
                repTest = list_objs['title'].replace("'","''")
                # print(f'recipe: {repTest}')
                cursor.execute(f"select count(*) from recipes where title = '{repTest}'")
                row_count = cursor.fetchone()
                if row_count[0] == 0:
                    print('new Recipe!!!')
                    new = new + 1
                    diets_list = ""
                    for diets in list_objs['diets']:
                        cursor.execute(f"select count(*) from dietary_preferences where preference = '{diets}'")
                        row_count = cursor.fetchone()
                        if row_count[0] == 0:
                            cursor.execute(f"insert into dietary_preferences(preference) values('{diets}')")
                        cursor.execute(f"select dietary_pref_id from dietary_preferences where preference = '{diets}'")
                        dl1 = cursor.fetchone()
                        for dl in dl1:
                            diets_list = diets_list + str(dl) + ','
                    diets_list = "'{" + diets_list[:len(diets_list)-1] + "}'"
                    
                    ingredients_path = list_objs['extendedIngredients']
                    ingredient_list = "'{"
                    for ingredient in ingredients_path:
                        id = ingredient['id']
                        name = ingredient['name'].replace('"','""').replace("'","''")
                        unit = ingredient['unit'].replace('"','""').replace("'","''")
                        quantity = ingredient['amount']
                            
                        cursor.execute(f'select count(*) from ingredients where ingredient_id = {id}')
                        row_count = cursor.fetchone()
                        if row_count[0] == 0:
                            cursor.execute(f"insert into ingredients(ingredient_id,name) values({id},'{name}')")
                            
                        cursor.execute(f"select count(*) from ingredient_unit where unit = '{unit}'")
                        row_count = cursor.fetchone()
                        if row_count[0] == 0:
                            cursor.execute(f"insert into ingredient_unit(unit,unit_code) values('{unit}','{unit}')")
                            
                        cursor.execute(f"select unit_id from ingredient_unit where unit = '{unit}'")
                        unit_id = cursor.fetchone()
                        for ui in unit_id :
                            ingredient_list = ingredient_list + '{' + str(id) + ',' + str(ui) + ',' + str(quantity) + '},'
                    ingredient_list = ingredient_list[:len(ingredient_list)-1] + "}'"
                    # print('ingredient listed')
                        # .replace('"','""')
                    title = "'"+list_objs['title'].replace("'","''")+"'"
                    distTypes = "'{"+','.join(f'"{item}"' for item in list_objs['dishTypes']).replace("'","''")+"}'"
                    summary = "'"+list_objs['summary'].replace("'","''")+"'"
                    image = "'"+list_objs.get('image','null')+"'"
                    serving_no = "'"+str(list_objs.get('servings','2 *system generated'))+"'"
                    est_time = "'"+str(list_objs.get('readyInMinutes','30min *system generated'))+"'"
                    cuisines = "'{"+','.join(f'"{item}"' for item in list_objs['cuisines']).replace("'","''")+"}'"
                    # diets = "'{"+','.join(f'"{item}"' for item in list_objs['diets']).replace('"','').replace("'","")+"}'"
                    srcUrl = "'"+list_objs.get('sourceUrl','null')+"'"
                    # instructions1 = list_objs['instructions'].replace('"','""').replace("'","''")
                    instructions = "'"+list_objs['instructions'].replace("'","''") + "'"
                    query = 'insert into recipes(title,meal_type,estimated_time,description,image,servings,cuisine,dietary_info,sourceurl,ingredients,instructions) values(' \
                                +title+',' \
                                +distTypes+',' \
                                +est_time+',' \
                                +summary+',' \
                                +image+',' \
                                +serving_no+',' \
                                +cuisines+',' \
                                +diets_list+',' \
                                +srcUrl+',' \
                                +ingredient_list+',' \
                                +instructions \
                                +")"
                    # print(query)
                    cursor.execute(query)
                    print('query executed')
                    # except:
                        # exc_type, exc_value, exc_traceback = sys.exc_info()
                        # print(f"An error occurred: {exc_value}")
                        # continue
                else:
                    print('Recipe already exists in DB')
                    pass
        else:
            print(f"Error: {response.status_code} - {response.text}")

    except requests.exceptions.RequestException as e:
        print(f"An error occurred: {e}")

print(f'got {new} new recipes out of {no} recipes fetched from API')
connection.commit()
# print('transactions committed')
# Close the cursor and connection
cursor.close()
connection.close()
print('connection closed')







# Connect to the database
# connection = psycopg2.connect(
#     host="ep-fancy-frost-a5x3y4la.us-east-2.aws.neon.tech",
#     database="YumYentaDB",
#     user="YumYentaDB_owner",
#     password="xzFWQZtOEd70"
# )

# Create a cursor object
# cursor = connection.cursor()

# Execute a query
# cursor.execute("insert into users values(124,'abc@user.com','abc','abc')")

# Execute a query
# cursor.execute("SELECT * FROM users;")
# cursor.execute("create table test(name varchar(100),age numeric);")
# rows = cursor.fetchall()

# Print the results
# for row in rows:
    # print(row)

# connection.commit()
# Close the cursor and connection
# cursor.close()
# connection.close()