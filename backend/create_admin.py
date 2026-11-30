
from getpass import getpass

from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.user import User
from app.core.security import hash_password


def create_admin():
    print("\n===================================")
    print("  MEALBRIDGE AI - ADMIN SETUP")
    print("===================================\n")

    full_name = input("Administrator full name: ").strip()
    email = input("Administrator email: ").strip().lower()
    phone = input("Administrator phone (optional): ").strip() or None

    if not full_name or not email:
        print("\nName and email are required.")
        return

    password = getpass("Create admin password: ")
    confirm_password = getpass("Confirm admin password: ")

    if len(password) < 12:
        print("\nPassword must contain at least 12 characters.")
        return

    if password != confirm_password:
        print("\nPasswords do not match.")
        return

    db: Session = SessionLocal()

    try:
        existing_user = (
            db.query(User)
            .filter(User.email == email)
            .first()
        )

        if existing_user:
            print("\nAn account with this email already exists.")
            print("No changes were made.")
            return

        admin_user = User(
            full_name=full_name,
            email=email,
            phone=phone,
            password_hash=hash_password(password),
            role="admin",
            is_active=True,
        )

        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)

        print("\nAdministrator account created successfully!")
        print(f"Name: {admin_user.full_name}")
        print(f"Email: {admin_user.email}")
        print(f"Role: {admin_user.role}")
        print(f"User ID: {admin_user.id}")

    except Exception:
        db.rollback()
        print("\nAdmin account creation failed.")
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
