from sqlalchemy import create_engine, text


class Database:
    """Owns the shared SQLAlchemy engine used by MySQL repositories."""

    def __init__(self, database_url):
        self.engine = create_engine(database_url, pool_pre_ping=True, future=True)

    def connect(self):
        """Open a database connection for a repository operation."""
        return self.engine.connect()

    def begin(self):
        """Open a transaction that commits when its context exits successfully."""
        return self.engine.begin()

    def ping(self):
        """Verify that MySQL accepts a simple query."""
        with self.connect() as connection:
            connection.execute(text("SELECT 1"))

