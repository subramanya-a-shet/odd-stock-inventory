from fastapi import Depends, FastAPI
from models import Product
from databse import session, engine
import database_models
import sqlalchemy.orm as Session
app = FastAPI()

database_models.Base.metadata.create_all(bind=engine)

@app.get("/")
def greet():
    return {"message": "Hello, welcome to the program!"}

products = [
    Product(id=1, name="Product 1", description="Description of Product 1", price=10.99, quantity=100),
    Product(id=2, name="Product 2", description="Description of Product 2", price=19.99, quantity=50),
    Product(id=3, name="Product 3", description="Description of Product 3", price=5.99, quantity=200),
    Product(id=4, name="Product 4", description="Description of Product 4", price=15.99, quantity=75)
]

def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()

def init_db():
    db=session()

    count = db.query(database_models.Product).count()
    if count == 0:
        for product in products:
            db.add(database_models.Product(**product.model_dump()))
        db.commit()

init_db()

@app.get("/products")
def get_all_products(db: Session = Depends(get_db)):
    # db=session()
    db_products = db.query(database_models.Product).all()
    return db_products

@app.get("/product/{id}")
def get_product_by_id(id: int, db: Session = Depends(get_db)):
    product = db.query(database_models.Product).filter(database_models.Product.id == id).first()
    if not product:
        return {"error": "Product not found"}
    return product


@app.post("/product")
def add_product(product: Product, db: Session = Depends(get_db)):
    db.add(database_models.Product(**product.model_dump()))
    db.commit()
    return {"message": "Product added successfully", "product": product}

@app.put("/product/{id}")
def update_product(id: int, updated_product: Product, db: Session = Depends(get_db)):
    product = db.query(database_models.Product).filter(database_models.Product.id == id).first()
    if not product:
        return {"error": "Product not found"}
    for key, value in updated_product.model_dump().items():
        setattr(product, key, value)
    db.commit()
    return {"message": "Product updated successfully", "product": product}


@app.delete("/product/{id}")
def delete_product(id: int, db: Session = Depends(get_db)):
    product = db.query(database_models.Product).filter(database_models.Product.id == id).first()
    if not product:
        return {"error": "Product not found"}
    db.delete(product)
    db.commit()
    return {"message": "Product deleted successfully"}