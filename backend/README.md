# FreshTrack Flask and MySQL Setup

## 1. Install Python dependencies

```bash
python -m pip install -r requirements.txt
```

## 2. Create the database

Open MySQL Workbench with an administrator account and run `backend/schema.sql`.

Create a dedicated local application account and grant access only to the FreshTrack database:

```sql
CREATE USER IF NOT EXISTS 'freshtrack_app'@'localhost'
IDENTIFIED BY 'replace-with-a-local-password';

GRANT SELECT, INSERT, UPDATE, DELETE
ON freshtrack_cp3407.*
TO 'freshtrack_app'@'localhost';

FLUSH PRIVILEGES;
```

Use a private local password instead of the placeholder. Do not commit the password.

## 3. Configure environment variables

Create `.env` from `.env.example` and enter the local MySQL password and a long random Flask secret key.

```text
FRESHTRACK_ENV=development
FLASK_DEBUG=0
FLASK_SECRET_KEY=replace-with-a-long-random-value
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_DATABASE=freshtrack_cp3407
MYSQL_USER=freshtrack_app
MYSQL_PASSWORD=replace-with-your-local-password
```

The `.gitignore` file excludes `.env` from Git. Development debug mode is disabled by default. FreshTrack serves only the approved HTML pages and files inside `assets/`; configuration, backend source, tests, and project documentation are not public web resources.

For a production deployment, set `FRESHTRACK_ENV=production`, keep `FLASK_DEBUG=0`, and provide a long random `FLASK_SECRET_KEY`. The application refuses to start in production without an explicit secret key and marks its session cookie as secure.

## 4. Run the backend

```bash
python run.py
```

Open `http://127.0.0.1:5000/` in a browser.

The database health endpoint is available at:

```text
http://127.0.0.1:5000/api/health
```

A successful connection returns:

```json
{
  "database": "connected",
  "status": "ok"
}
```

## 5. MySQL-backed API routes

The authentication routes create the Flask session used by all private data endpoints.
The browser never sends or chooses a user ID for pantry, shopping-list, or outcome records.

```text
GET    /api/foods
POST   /api/foods
PUT    /api/foods/<food_id>
DELETE /api/foods/<food_id>

GET    /api/shopping-items
POST   /api/shopping-items
PUT    /api/shopping-items/<item_id>
DELETE /api/shopping-items/<item_id>

GET    /api/food-outcomes
POST   /api/food-outcomes

GET    /api/admin/records  (admin only)
```

Recording a food outcome inserts the history record and removes the matching pantry food in one MySQL transaction.

## 6. Configure the testing/admin support view

Register a normal account through the application, then use an administrator connection in MySQL Workbench to assign that test account the admin role:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

Log out and log in again so the Flask session reloads the updated role. Open:

```text
http://127.0.0.1:5000/admin.html
```

The page is read-only and displays up to 200 recent records from each project table. Password hashes are never selected or returned. Unauthenticated requests receive `401`, and authenticated non-admin users receive `403`.

## 7. Run tests

Run the JavaScript and mock-login tests:

```bash
npm test
```

Run only the JavaScript mock-login tests:

```bash
npm run test:mock
```

Run the Flask backend tests without connecting to MySQL:

```bash
npm run test:backend
```
