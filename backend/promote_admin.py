
from database import SessionLocal
from models import User

db = SessionLocal()

try:
    username = input("Enter your registered username: ")

    user = db.query(User).filter(
        User.username == username
    ).first()

    if user:
        user.role = "admin"
        db.commit()
        print("Account successfully promoted to ADMIN.")
    else:
        print("User not found. Check your username.")

finally:
    db.close()
