# Add Food Sequence Diagram

This sequence represents the final Flask/MySQL implementation of US04. It includes browser and service validation, session-based ownership assignment, and explicit success and error paths.

```mermaid
sequenceDiagram
    actor User
    participant Page as pantry.html and pantry.js
    participant API as FreshTrackApi
    participant Route as Food route
    participant Service as FoodService
    participant Repo as MySQLFoodRepository
    participant DB as MySQL

    User->>Page: Enter food details
    Page->>Page: Validate required fields and date order
    Page->>API: createFood(food data)
    API->>Route: POST /api/foods with session cookie

    alt Session is missing
        Route-->>API: 401 Authentication required
        API-->>Page: Safe error
        Page-->>User: Return to login
    else Session is valid
        Route->>Service: create_food(session user_id, data)
        Service->>Service: Parse dates, decimals, and field limits

        alt Submitted data is invalid
            Service-->>Route: FoodValidationError
            Route-->>API: 400 validation message
            API-->>Page: Validation message
            Page-->>User: Correct the form
        else Submitted data is valid
            Service->>Repo: create(food owned by session user)
            Repo->>DB: Parameterised INSERT transaction
            DB-->>Repo: Stored record
            Repo-->>Service: Browser-safe food object
            Service-->>Route: Created food
            Route-->>API: 201 success
            API-->>Page: Created food
            Page->>Page: Refresh pantry, recipes, and smart suggestions
            Page-->>User: Display updated pantry and success toast
        end
    end
```

Editable source: [`diagrams/add-food-sequence.mmd`](diagrams/add-food-sequence.mmd).
