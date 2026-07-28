# FreshTrack Class Diagram

The final implementation is organised around Flask blueprint routes, services, repositories, and a shared database connection. Browser controllers call the HTTP API and never access MySQL directly.

```mermaid
classDiagram
    direction LR

    class FlaskApp {
        +create_app()
        +public_page(page_name)
        +public_asset(filename)
        +health()
    }
    class AuthRoutes
    class FoodRoutes
    class ShoppingRoutes
    class OutcomeRoutes
    class AdminRoutes
    class AuthService {
        +register(name, email, password)
        +login(email, password)
        +get_user(user_id)
    }
    class FoodService {
        +list_foods(user_id)
        +create_food(user_id, data)
        +update_food(user_id, food_id, data)
        +delete_food(user_id, food_id)
    }
    class ShoppingService {
        +list_items(user_id)
        +create_item(user_id, data)
        +update_item(user_id, item_id, data)
        +delete_item(user_id, item_id)
    }
    class OutcomeService {
        +list_outcomes(user_id)
        +record_outcome(user_id, data)
    }
    class AdminService {
        +authorise(user_id)
        +get_records(user_id)
    }
    class MySQLUserRepository
    class MySQLFoodRepository
    class MySQLShoppingRepository
    class MySQLOutcomeRepository
    class MySQLAdminRepository
    class Database {
        +connect()
        +begin()
        +ping()
    }

    FlaskApp --> AuthRoutes
    FlaskApp --> FoodRoutes
    FlaskApp --> ShoppingRoutes
    FlaskApp --> OutcomeRoutes
    FlaskApp --> AdminRoutes
    AuthRoutes --> AuthService
    FoodRoutes --> FoodService
    ShoppingRoutes --> ShoppingService
    OutcomeRoutes --> OutcomeService
    AdminRoutes --> AdminService
    AuthService --> MySQLUserRepository
    FoodService --> MySQLFoodRepository
    ShoppingService --> MySQLShoppingRepository
    OutcomeService --> MySQLOutcomeRepository
    AdminService --> MySQLUserRepository
    AdminService --> MySQLAdminRepository
    MySQLUserRepository --> Database
    MySQLFoodRepository --> Database
    MySQLShoppingRepository --> Database
    MySQLOutcomeRepository --> Database
    MySQLAdminRepository --> Database
```

The complete editable source, including route and method details, is in [`diagrams/class-diagram.mmd`](diagrams/class-diagram.mmd).

## Design Interpretation

- Blueprint routes own HTTP input, authentication checks, status codes, and JSON responses.
- Services own application rules and convert repository failures into safe user-facing errors.
- Repositories own parameterised SQL and always filter private records by the authenticated user ID.
- The `Database` class owns the SQLAlchemy engine and transaction helpers.
- `AdminService` uses both the user repository and admin repository because it must verify the stored role before reading the allowlisted record snapshot.
- Password hashes remain inside authentication persistence and are never included in normal API responses or the admin view.
