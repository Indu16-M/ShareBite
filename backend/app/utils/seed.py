"""
Database seeder – run once to populate initial data.
Usage: python -m app.utils.seed
"""
from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.core.config import settings
from app.models.user import User, UserProfile, UserRole
from app.models.food import FoodCategory


CATEGORIES = [
    ("Cooked Meals", "Ready-to-eat cooked meals and dishes", "🍛"),
    ("Bakery & Bread", "Bread, pastries and baked goods", "🍞"),
    ("Fruits & Vegetables", "Fresh fruits and vegetables", "🥦"),
    ("Rice & Grains", "Rice, wheat, grains and cereals", "🌾"),
    ("Dairy Products", "Milk, cheese, yogurt and dairy", "🥛"),
    ("Beverages", "Juices, water and non-alcoholic drinks", "🧃"),
    ("Snacks", "Packaged snacks and munchies", "🍿"),
    ("Sweets & Desserts", "Sweets, cakes and desserts", "🎂"),
    ("Raw Ingredients", "Uncooked ingredients for cooking", "🧅"),
    ("Other", "Any other food items", "🍽️"),
]


def seed():
    db = SessionLocal()
    try:
        # Seed admin
        admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
        if not admin:
            admin = User(
                email=settings.ADMIN_EMAIL,
                password_hash=get_password_hash(settings.ADMIN_PASSWORD),
                role=UserRole.admin,
                is_active=True,
                is_verified=True,
            )
            db.add(admin)
            db.flush()
            profile = UserProfile(
                user_id=admin.id,
                full_name="ShareBite Admin",
                city="Delhi",
                state="Delhi",
                country="India",
            )
            db.add(profile)
            print(f"✓ Admin created: {settings.ADMIN_EMAIL}")
        else:
            print(f"  Admin already exists: {settings.ADMIN_EMAIL}")

        # Seed categories
        for name, desc, icon in CATEGORIES:
            if not db.query(FoodCategory).filter(FoodCategory.name == name).first():
                cat = FoodCategory(name=name, description=desc, icon=icon)
                db.add(cat)
                print(f"✓ Category: {name}")
            else:
                print(f"  Category exists: {name}")

        db.commit()
        print("\n✅ Seed complete.")
    except Exception as e:
        db.rollback()
        print(f"❌ Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
