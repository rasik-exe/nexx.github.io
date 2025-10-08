from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import json
import os
import random
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash, check_password_hash
import logging


logging.basicConfig(level=logging.INFO)

app = Flask(__name__)


app.secret_key = 'c4d0b1a2e7f3a9b8d2e6f4a7c8b9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7'


products = [

    {
        "id": 1,
        "name": "Nike Air Max Flower Design",
        "description": "Flower Design Nike shoes with premium comfort",
        "price": 300,
        "image": "static/images/shoes1.png"
    },
    {
        "id": 2,
        "name": "Nike Air Max Fancy Design",
        "description": "Fancy Design Nike shoes for everyday wear",
        "price": 45.00,
        "image": "static/images/shoes3.png"
    },
    {
        "id": 3,
        "name": "Nike Air Max Chill Design",
        "description": "Chill Design Nike shoes for relaxed style",
        "price": 45.00,
        "image": "static/images/shoes4.png"
    },
    {
        "id": 4,
        "name": "Nike Air Max Sport",
        "description": "Premium Nike shoes for active lifestyle",
        "price": 45.00,
        "image": "static/images/shoe5.png"
    },
    {
        "id": 5,
        "name": "Nike Air Max Classic",
        "description": "Classic Nike design with modern comfort",
        "price": 45.00,
        "image": "static/images/shoes7.png"
    },
    {
        "id": 6,
        "name": "Nike Air Max Urban",
        "description": "Urban style Nike shoes for city life",
        "price": 45.00,
        "image": "static/images/shoes8.png"
    },
    {
        "id": 7,
        "name": "Nike Air Max Elite",
        "description": "Elite Nike shoes for performance",
        "price": 45.00,
        "image": "static/images/shoes9.png"
    },
    {
        "id": 8,
        "name": "Nike Air Max Pro",
        "description": "Professional Nike shoes for work and play",
        "price": 45.00,
        "image":"static/images/shoes10.png"
    },
    {
        "id": 9,
        "name": " Cherry Bloosom ",
        "description": "Chasing Sunsets.",
        "price": 45.00,
        "image":"static/images/p4.jpg"
    },
    {
        "id": 10,
        "name": "Mast & Harbour Men's Classic Floral Printed Casual Shirt",
        "description": "Chasing Sunsets.",
        "price": 45.00,
        "image":"static/images/p5.jpg"
    },
    {
        "id": 11,
        "name": "HERE&NOW Men's Original Floral Printed Oversized Casual Shirt",
        "description": "Stay Wild, Stay Free.",
        "price": 45.00,
        "image":"static/images/p6.jpg"
    },
    {
        "id": 12,
        "name": "Chemistry Women's Floral Printed Spread Collar Casual Shirt",
        "description": "Good Vibes Only",
        "price": 45.00,
        "image":"static/images/p7.jpg"
    },
    {
        "id": 13,
        "name": "Chemistry Women's  Casual Shirt",
        "description": "Good Vibes Only",
        "price": 45.00,
        "image":"static/images/p8.jpg"
    },
    {
        "id": 14,
        "name": "Chemistry Women's  Black Casual Shirt",
        "description": "Good Vibes Only",
        "price": 45.00,
        "image":"static/images/p9.jpg"
    },
    {
        "id": 15,
        "name": "Mercury Cream and White Ditsy Printed Super Soft Premium Cotton Designer Shirt",
        "description": "Good Vibes Only",
        "price": 45.00,
        "image":"static/images/p9.jpg"
    },
    {
        "id": 16,
        "name": "TAGAS women's Regular Jacket Fit",
        "description": "Good Vibes Only",
        "price": 45.00,
        "image":"static/images/product_1.png"
    },
    {
        "id": 17,
        "name": "Mercury Red Ditsy Printed Super Soft Premium Cotton Designer Shir",
        "description": "Good Vibes Only",
        "price": 45.00,
        "image":"static/images/product_10.png"
    },
    {
        "id": 18,
        "name": "Chemistry Women's Voilate Casual Shirt",
        "description": "Good Vibes Only",
        "price": 45.00,
        "image":"static/images/product_12.png"
    },

    {
        "id": 19,
        "name": "Wireless Headphones",
        "price": 99.99,
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
        "description": "High-quality wireless headphones with noise cancellation"
    },
    {
        "id": 20,
        "name": "Smart Watch",
        "price": 199.99,
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
        "description": "Feature-rich smartwatch with health monitoring"
    },
    {
        "id": 21,
        "name": "Laptop Backpack",
        "price": 49.99,
        "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
        "description": "Durable laptop backpack with USB charging port"
    },
    {
        "id": 22,
        "name": "Bluetooth Speaker",
        "price": 79.99,
        "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60",
        "description": "Portable Bluetooth speaker with amazing sound quality"
    }

    
]


users = {
    # Example user with hashed password
    "testuser@example.com": {
        "name": "Test User",
        "password_hash": generate_password_hash("password123")
    }
}

@app.route('/')
def home():
    return render_template('index.html')

# @app.route('/api/products')
# def get_products():
#     return jsonify(products)


def convert_to_inr(usd_amount):
    inr_rate = 84  # Example conversion rate
    return round(usd_amount * inr_rate, 2)

@app.route('/api/products')
def get_products():
    converted_products = []
    for product in products:
        p = product.copy()
        p["price"] = convert_to_inr(p["price"])  # Overwrite USD with INR
        converted_products.append(p)
    return jsonify(converted_products)


@app.route('/api/add_to_cart', methods=['POST'])
def add_to_cart():
    if 'cart' not in session:
        session['cart'] = []
    
    product_id = request.json.get('product_id')
    product = next((p for p in products if p['id'] == product_id), None)
    
    if product:
        cart = session['cart']
        for item in cart:
            if item['id'] == product_id:
                item['quantity'] += 1
                break
        else:
            new_product = product.copy()
            new_product['quantity'] = 1
            cart.append(new_product)
        
        session['cart'] = cart
        return jsonify({'success': True, 'cart_count': len(cart)})
    
    return jsonify({'success': False})

# @app.route('/api/cart')
# def get_cart():
#     cart = session.get('cart', [])
#     return jsonify(cart)

@app.route('/api/cart')
def get_cart():
    cart = session.get('cart', [])
    converted_cart = []
    for item in cart:
        i = item.copy()
        i["price"] = convert_to_inr(i["price"])
        converted_cart.append(i)
    return jsonify(converted_cart)


@app.route('/api/update_cart', methods=['POST'])
def update_cart():
    product_id = request.json.get('product_id')
    quantity = request.json.get('quantity')
    
    cart = session.get('cart', [])
    new_cart = [item for item in cart if item['id'] != product_id or quantity > 0]
    
    for item in new_cart:
        if item['id'] == product_id:
            item['quantity'] = quantity
            break
    
    session['cart'] = new_cart
    return jsonify({'success': True})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    user_data = users.get(email)
    
    if user_data and check_password_hash(user_data['password_hash'], password):
        session['user'] = {'email': email, 'name': user_data.get('name', 'User')}
        logging.info(f"User logged in: {email}")  
        return jsonify({'success': True, 'user': session['user'], 'message': 'Login successful!'})
    else:
        logging.warning(f"Failed login attempt for email: {email}") 
        return jsonify({'success': False, 'message': 'Invalid email or password.'})

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    email = data.get('email')
    username = data.get('username')
    password = data.get('password')
    
    if not all([email, password]):
        return jsonify({'success': False, 'message': 'Email and password are required.'}), 400
    
    if email in users:
        logging.warning(f"Signup failed: Email already registered: {email}") 
        return jsonify({'success': False, 'message': 'This email is already registered.'}), 409
    
    hashed_password = generate_password_hash(password)
    
    users[email] = {
        'name': username if username else email,
        'password_hash': hashed_password
    }
    
    session['user'] = {'email': email, 'name': username if username else email}
    logging.info(f"New user signed up: {email} with username: {username}") 
    return jsonify({'success': True, 'user': session['user'], 'message': 'Account created successfully!'})

@app.route('/api/logout')
def logout():
    user_email = session.get('user', {}).get('email')
    if user_email:
        logging.info(f"User logged out: {user_email}")
    
    session.pop('user', None)
    session.pop('cart', None)
    return jsonify({'success': True})

@app.route('/api/contact', methods=['POST'])
def contact():
    name = request.json.get('name')
    email = request.json.get('email')
    message = request.json.get('message')
    
    logging.info(f"Contact form submission from {name} ({email})") 
    
    return jsonify({'success': True, 'message': 'Thank you for your message!'})

@app.route('/api/user')
def get_user():
    user = session.get('user')
    return jsonify(user if user else {'authenticated': False})

@app.route('/api/checkout', methods=['POST'])
def checkout():
    session.pop('cart', None)
    return jsonify({'success': True, 'message': 'Order placed successfully!'})

if __name__ == '__main__':
    app.run(debug=True)