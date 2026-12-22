from flask import Flask

app = Flask(__name__)

@app.route("/")
def home():
    return """
    <h1>Welcome to Blissful Abodes</h1>
    <h2>Hotel Booking System</h2>
    <p>Book your comfortable stay with us!</p>
    """

if __name__ == "__main__":
    app.run(debug=True)
