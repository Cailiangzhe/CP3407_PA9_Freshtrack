from backend.app import create_app


# Exposes the Flask application to a production WSGI server such as Gunicorn.
app = create_app()
