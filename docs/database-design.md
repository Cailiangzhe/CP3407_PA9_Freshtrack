# FreshTrack Database Design

FreshTrack stores account, pantry, shopping, and outcome data in the dedicated MySQL database `freshtrack_cp3407`. Every user-owned table contains a foreign key to `users.id` so privacy rules are represented in both the application and database design.

```mermaid
erDiagram
    USERS ||--o{ FOODS : owns
    USERS ||--o{ SHOPPING_ITEMS : owns
    USERS ||--o{ FOOD_OUTCOMES : records
    FOODS o|--o{ FOOD_OUTCOMES : source_item

    USERS {
        varchar id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role
        timestamp created_at
    }
    FOODS {
        varchar id PK
        varchar user_id FK
        varchar name
        varchar category
        decimal quantity
        date purchase_date
        date expiry_date
        decimal price
        timestamp created_at
        timestamp updated_at
    }
    SHOPPING_ITEMS {
        varchar id PK
        varchar user_id FK
        varchar name
        boolean completed
        timestamp created_at
    }
    FOOD_OUTCOMES {
        varchar id PK
        varchar user_id FK
        varchar food_id FK
        varchar food_name
        enum outcome
        timestamp recorded_at
    }
```

Editable Mermaid source: [`diagrams/database-erd.mmd`](diagrams/database-erd.mmd). SQL implementation: [`../backend/schema.sql`](../backend/schema.sql).

## Online ERD Tool Evidence

The database relationship model is also provided as an editable diagrams.net ERD. Its entities, keys, ownership cardinalities, delete rules, and indexes are cross-checked against `backend/schema.sql`.

![FreshTrack database ERD](diagrams/database-erd-online.svg)

- Online editor: [diagrams.net](https://app.diagrams.net/)
- Editable source: [`database-erd-online.drawio`](diagrams/database-erd-online.drawio)
- Repository preview: [`database-erd-online.svg`](diagrams/database-erd-online.svg)

## Table Decisions

| Table | Purpose | Important constraints |
|---|---|---|
| `users` | Stores account identity and role. | Unique email; passwords stored only as hashes; role limited to `user` or `admin`. |
| `foods` | Stores current pantry records. | Required owner; positive quantity; indexed by owner and expiry date. |
| `shopping_items` | Stores the private shopping checklist. | Required owner; indexed by owner and completion state. |
| `food_outcomes` | Stores historical eaten, expired, discarded, or donated results. | Required owner; nullable food reference; keeps `food_name` after pantry removal. |

## Integrity and Performance

- Foreign keys use `ON DELETE CASCADE` for user-owned data so deleting an account cannot leave orphan records.
- The optional outcome-to-food foreign key uses `ON DELETE SET NULL`; historical outcome text remains available after the pantry item is removed.
- Recording a food outcome and removing the pantry item happens in one transaction.
- Composite indexes support the most common private queries: expiry ordering, active shopping items, and recent outcomes.
- Application repositories use parameterised SQLAlchemy `text()` statements to prevent SQL injection.
