import psycopg2

conn = psycopg2.connect(
    "postgresql://yumyenta:yumyenta_password@localhost:5432/yumyenta_db"
)

cursor = conn.cursor()

cursor.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public';")

print("Tables:")
for row in cursor.fetchall():
    print(row)

cursor.close()
conn.close()