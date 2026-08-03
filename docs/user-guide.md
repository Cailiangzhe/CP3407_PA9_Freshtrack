# FreshTrack User Guide

This guide explains how to use FreshTrack after the application has been started. For installation, MySQL configuration, and server startup instructions, see the [Deployment Guide](deployment.md).

## 1. Open FreshTrack

Use the address for the active deployment:

- Native Flask: [http://127.0.0.1:5000](http://127.0.0.1:5000)
- Docker Compose: [http://127.0.0.1:8000](http://127.0.0.1:8000)

The Docker port may differ when `APP_PORT` is changed. Do not open the HTML files directly because the account and data features require the Flask API and MySQL.

![FreshTrack login page](ui-design/login-desktop.png)

## 2. Register, Login, and Logout

### Register

1. Select **Register**.
2. Enter your name, a valid email, and a password of at least six characters.
3. Select **Create account**.
4. FreshTrack opens the new account's private pantry after successful registration.

An email can be registered only once.

### Login

1. Open **Login**.
2. Enter the registered email and password.
3. Select **Login**.

The current release does not include password reset or email recovery. The project team should keep demonstration credentials securely.

### Logout

Select **Logout** in the header. This ends the server session and returns to Login. Always log out on a shared computer.

## 3. Navigate the Workspace

| Control | Purpose |
|---|---|
| **Pantry** | Manage food, shopping, recipes, suggestions, and outcomes. |
| **Dashboard** | View pantry, near-expiry, and outcome summaries. |
| **Admin** | Open the read-only support view when the account has the `admin` role. |
| **Logout** | End the current session. |

On mobile, tables become stacked records so labels and actions remain readable.

## 4. Manage Pantry Food

![FreshTrack pantry workspace](ui-design/pantry-desktop.png)

### Add Food

Complete the **Add Food Item** form:

| Field | Requirement |
|---|---|
| Food name | A useful name such as `Milk` or `Watermelon`. |
| Category | Vegetables, Fruits, Meat, Dairy, Grains, or Other. |
| Quantity | At least `1`. |
| Purchase date | A real date in `YYYY-MM-DD` format. |
| Expiry date | A real date that is not before the purchase date. |
| Estimated price | Zero or a positive number. |

Select **Pick** to use the browser calendar, then select **Add to pantry**.

### Expiry Risk

| Label | Meaning |
|---|---|
| **Expired** | The expiry date has passed. |
| **High** | Expires today or within 3 days. |
| **Medium** | Expires in 4 to 7 days. |
| **Low** | Expires after more than 7 days. |

### Search and Use Soon

- **Search pantry** matches food names and categories without case sensitivity.
- **All Items** shows the complete pantry.
- **Use Soon** shows non-expired food due from today through the next seven days, ordered by expiry.

### Edit or Delete

Select **Edit**, change the form, and select **Update pantry item**. Use **Cancel edit** to leave edit mode. Select **Delete** to remove a pantry record immediately; check the row first because there is no undo action.

## 5. Use the Shopping List

1. Enter an item name and select **Add item**.
2. Select its checkbox after obtaining it.
3. Select **Delete** to remove it.

Completed items remain visible until deleted.

### Smart Suggestions

FreshTrack suggests pantry food with a combined quantity of `1` or less and ingredients missing from matched recipes. Select **Add** to place a suggestion on the shopping list. An item already present on the active, incomplete list is not suggested again.

## 6. Review Recipes

Recipe cards show available ingredients, ingredients still needed, preparation guidance, and an image. External TheMealDB results may also provide **View full recipe**.

FreshTrack includes fifteen local fallback recipes. Local results remain available when TheMealDB is unavailable or has no match. Add or edit pantry food to refresh recipe matching.

## 7. Record Food Outcomes

1. Select a pantry food under **Food Outcomes**.
2. Select **Eaten**, **Expired**, **Discarded**, or **Donated**.
3. Select **Record outcome**.

FreshTrack records the outcome and removes the selected item from the active pantry in one database transaction. Confirm the selection before submitting. The history table keeps the food name, outcome, and recorded time.

## 8. Read the Dashboard

![FreshTrack dashboard](ui-design/dashboard-desktop.png)

| Metric | Meaning |
|---|---|
| Total Pantry Items | Number of active pantry records. |
| Use Soon | Non-expired records due within seven days. |
| Expired | Active records past their expiry date. |
| Waste Outcomes | Recorded **Expired** and **Discarded** outcomes. |

The dashboard also lists near-expiry food and totals for Eaten, Expired, Discarded, and Donated outcomes.

## 9. Administrator Support

The Admin page is for authorised testing and demonstration support:

- the navigation control appears only for an administrator;
- normal users cannot open the page;
- the page is read-only;
- it shows recent users, pantry records, shopping items, and outcomes;
- password hashes are never displayed.

Follow [Configure the testing/admin support view](../backend/README.md#6-configure-the-testingadmin-support-view) to assign an account the `admin` role. Log out and log in again after changing the role.

## 10. Privacy and Safe Use

- The authenticated server session determines record ownership.
- Pantry, shopping, and outcome operations are private to the current account.
- Passwords are stored as hashes.
- Never share `.env` values, database passwords, or administrator credentials.

## 11. Troubleshooting

| Problem | Check |
|---|---|
| Returned to Login | The session may have expired; log in again. |
| Data does not load | Confirm Flask and MySQL are running, then check `/api/health`. |
| Date rejected | Use a real `YYYY-MM-DD` date and keep expiry on or after purchase. |
| No recipe appears | Add a clear ingredient name; external coverage varies. |
| No smart suggestion appears | Stock may be above `1`, ingredients may already exist, or the item may already be listed. |
| Admin is missing | Confirm the role is `admin`, then log out and log in again. |
| Another account's data is absent | This is expected because records are private. |

For environment, Docker, database, or startup errors, use the [Deployment Guide](deployment.md).

## 12. Demonstration Flow

1. Register and enter the private pantry.
2. Add foods with different expiry dates.
3. Search and open **Use Soon**.
4. Edit food and manage the shopping list.
5. Add a smart suggestion and review recipes.
6. Record an outcome and confirm the pantry update.
7. Explain the Dashboard summaries.
8. Show the protected Admin view with an authorised account.

See the [Delivered Solution page](delivered-solution.md) for final scope and interface evidence.
