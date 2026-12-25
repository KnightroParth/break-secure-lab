"""Demo data so the lab is immediately explorable after first boot."""
from sqlalchemy.orm import Session

from .models import Order, Product, Review, User
from .security import hash_password


def seed_if_empty(db: Session) -> None:
    if db.query(User).count() > 0:
        return

    alice = User(
        email="alice@vulnbazaar.test",
        password_hash=hash_password("alice123"),
        name="Alice (admin)",
        role="admin",
        bio="Store owner and administrator.",
    )
    bob = User(
        email="bob@vulnbazaar.test",
        password_hash=hash_password("bob123"),
        name="Bob Sharma",
        role="customer",
        bio="Loves mechanical keyboards.",
    )
    db.add_all([alice, bob])
    db.flush()

    products = [
        Product(name="Aurora Mechanical Keyboard", price=7499.0, emoji="⌨️", stock=12,
                description="Hot-swappable 75% board with gasket mount, PBT keycaps and south-facing RGB."),
        Product(name="USB-C Dock — 9-in-1", price=3299.0, emoji="🔌", stock=25,
                description="HDMI 4K60, gigabit ethernet, SD reader, 100W PD pass-through and three USB-A ports."),
        Product(name="Echo Noise-Cancelling Headphones", price=9999.0, emoji="🎧", stock=8,
                description="Hybrid ANC, 40-hour battery, multipoint Bluetooth and a travel case."),
        Product(name="Raspberry Pi 5 (8GB)", price=6499.0, emoji="🖥️", stock=15,
                description="Quad-core Cortex-A76, PCIe 2.0, dual 4K display output. Great for homelabs."),
        Product(name="Hacker Hoodie — Black", price=1799.0, emoji="🧥", stock=40,
                description="Heavyweight fleece hoodie with a subtle 'sudo make me a sandwich' print."),
        Product(name="Cable Organiser Kit", price=499.0, emoji="🧰", stock=60,
                description="Reusable velcro ties, magnetic clips and under-desk trays. Tame the desk spaghetti."),
    ]
    db.add_all(products)
    db.flush()

    orders = [
        Order(user_id=bob.id, product_id=products[0].id, quantity=1, total=7499.0,
              status="delivered", shipping_address="221B Baker Street, Pune 411001"),
        Order(user_id=alice.id, product_id=products[2].id, quantity=2, total=19998.0,
              status="processing", shipping_address="42 Admin Lane, Mumbai 400001"),
        Order(user_id=bob.id, product_id=products[1].id, quantity=1, total=3299.0,
              status="shipped", shipping_address="221B Baker Street, Pune 411001"),
    ]
    db.add_all(orders)

    reviews = [
        Review(product_id=products[0].id, user_id=bob.id, author_name="Bob Sharma",
               body="<p>Thocky out of the box. <strong>10/10</strong>!</p>", rating=5),
        Review(product_id=products[0].id, user_id=alice.id, author_name="Alice (admin)",
               body="<p>Bought one for the office too. Love the gasket mount.</p>", rating=4),
    ]
    db.add_all(reviews)

    db.commit()
