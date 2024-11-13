import psycopg2

# Connect to the database
connection = psycopg2.connect(
    host="ep-divine-rice-a5mhtk5s.us-east-2.aws.neon.tech",
    database="neondb",
    user="neondb_owner",
    password="0FAGkxeIvB9u"
)
drop_tables = ('''drop table ingredient_unit;''',
                '''drop table dietary_preferences;''',
                '''drop table feedback;''',
                '''drop table ingredients;''',
                '''drop table recipes;''',
                '''drop table users;''')
tables = ('''create table Ingredient_Unit(unit_id serial primary key, 
                                        unit text,
                                        unit_code text,
                                        attribute1 numeric,
                                        attribute2 numeric,
                                        attribute3 text,
                                        attribute4 text,
                                        attribute5 boolean,
                                        attribute6 date,
                                        created_by numeric default -1,
                                        creation_date date default CURRENT_TIMESTAMP,
                                        last_updated_by numeric default -1,
                                        last_update_date date default CURRENT_TIMESTAMP
                                        );''',
        '''create table Ingredients(ingredient_id serial primary key, 
                                    name text,
                                    attribute1 numeric,
                                    attribute2 numeric,
                                    attribute3 text,
                                    attribute4 text,
                                    attribute5 boolean,
                                    attribute6 date,
                                    created_by numeric default -1,
                                    creation_date date default CURRENT_TIMESTAMP,
                                    last_updated_by numeric default -1,
                                    last_update_date date default CURRENT_TIMESTAMP
                                    );''',
            '''create table feedback(feedback_id serial primary key, 
                                    recipe_id numeric,
                                    title text,
                                    message text,
                                    rating numeric,
                                    user_id numeric,
                                    attribute1 numeric,
                                    attribute2 numeric,
                                    attribute3 numeric,
                                    attribute4 text,
                                    attribute5 text,
                                    attribute6 text,
                                    attribute7 text,
                                    attribute8 boolean,
                                    attribute9 date,
                                    attribute10 date,
                                    created_by numeric default -1,
                                    creation_date date default CURRENT_TIMESTAMP,
                                    last_updated_by numeric default -1,
                                    last_update_date date default CURRENT_TIMESTAMP
                                    );''',
            '''create table recipes(recipe_id serial primary key, 
                                    title text,
                                    meal_type text[],
                                    Estimated_time text,
                                    description text,
                                    image text,
                                    instructions text,
                                    ingredients numeric[],
                                    servings numeric,
                                    cuisine text[],
                                    dietary_info numeric[],
                                    feedback numeric[],
                                    sourceURL text,
                                    attribute1 numeric,
                                    attribute2 numeric,
                                    attribute3 numeric,
                                    attribute4 text,
                                    attribute5 text,
                                    attribute6 text,
                                    attribute7 text,
                                    attribute8 boolean,
                                    attribute9 date,
                                    attribute10 date,
                                    created_by numeric default -1,
                                    creation_date date default CURRENT_TIMESTAMP,
                                    last_updated_by numeric default -1,
                                    last_update_date date default CURRENT_TIMESTAMP
                                    );''',
            '''create table dietary_preferences(dietary_pref_id serial primary key, 
                                                preference text,
                                                attribute1 numeric,
                                                attribute2 numeric,
                                                attribute3 text,
                                                attribute4 text,
                                                attribute5 boolean,
                                                attribute6 date,
                                                created_by numeric default -1,
                                                creation_date date default CURRENT_TIMESTAMP,
                                                last_updated_by numeric default -1,
                                                last_update_date date default CURRENT_TIMESTAMP
                                                );''',
            '''create table users(user_id serial primary key, 
                                username text,
                                password text,
                                email text,
                                dietary_preferences numeric[],
                                saved_recipes numeric[],
                                proposed_recipes numeric[],
                                reviewed_recipes numeric[],
                                isAdmin boolean,
                                attribute1 numeric,
                                attribute2 numeric,
                                attribute3 numeric,
                                attribute4 text,
                                attribute5 text,
                                attribute6 text,
                                attribute7 text,
                                attribute8 boolean,
                                attribute9 date,
                                attribute10 date,
                                created_by numeric default -1,
                                creation_date date default CURRENT_TIMESTAMP,
                                last_updated_by numeric default -1,
                                last_update_date date default CURRENT_TIMESTAMP
                                );'''
        )
# Create a cursor object
cursor = connection.cursor()

# Execute a query
for drop_table in drop_tables:
    # cursor.execute(drop_table)
    pass

for table in tables:
    cursor.execute(table)

# cursor.execute('truncate table recipes;')
# cursor.execute('drop table recipes;')
# cursor.execute('''create table recipes(recipe_id serial primary key, 
#                                     title text,
#                                     meal_type text[],
#                                     Estimated_time text,
#                                     description text,
#                                     image text,
#                                     instructions text,
#                                     ingredients numeric[][],
#                                     servings numeric,
#                                     cuisine text[],
#                                     dietary_info text[],
#                                     feedback numeric[],
#                                     sourceURL text,
#                                     attribute1 numeric,
#                                     attribute2 numeric,
#                                     attribute3 numeric,
#                                     attribute4 text,
#                                     attribute5 text,
#                                     attribute6 text,
#                                     attribute7 text,
#                                     attribute8 boolean,
#                                     attribute9 date,
#                                     attribute10 date,
#                                     created_by numeric,
#                                     creation_date date,
#                                     last_updated_by numeric,
#                                     last_update_date date)''')

# cursor.execute('drop table ingredient_instance;')

connection.commit()
# Close the cursor and connection
cursor.close()
connection.close()



'''create table Ingredient_Instance(Instance_id serial primary key, 
                                            ingredient text,
                                            quantity numeric,
                                            UOM numeric,
                                            attribute1 numeric,
                                            attribute2 numeric,
                                            attribute3 text,
                                            attribute4 text,
                                            attribute5 boolean,
                                            attribute6 date,
                                            created_by numeric,
                                            creation_date date,
                                            last_updated_by numeric,
                                            last_update_date date
                                            );'''