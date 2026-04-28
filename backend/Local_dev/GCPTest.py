import psycopg2

# Direct connection string
#url = "postgresql://neondb_owner:neondb_owner@35.202.241.8:5432/neondb"
url = "postgresql://neondb_owner:neondb_owner@localhost:5433/neondb"


try:
    # Establish connection
    conn = psycopg2.connect(url)
    cursor = conn.cursor()
    query = ""
    querycounts  = 0
    while True:

        query = input("Enter the sql query to execute on GCP, enter exit to quit the program:")
        if query.lower() == "exit":
            break
        # Simple test query
        cursor.execute(query + ";")
        result = cursor.fetchall()
        if querycounts == 0:
            print("✅ Connection successful!")
        print("Result of query is :", )
        for row in result:
            print(row)
        querycounts += 1


    # Clean up
    cursor.close()
    conn.close()

except Exception as e:
    print("❌ Connection failed:")
    print(e)
