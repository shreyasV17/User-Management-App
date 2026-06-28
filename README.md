# User Management App

A responsive Angular 16 web application for managing users via the
[JSONPlaceholder](https://jsonplaceholder.typicode.com/) mock REST API.

---

## Features

- View all users in a sortable, paginated Material table
- Search across all fields in real time
- Filter popup by first name, last name, email, and department
- Add new users (simulated via POST)
- Edit existing users (simulated via PUT)
- Delete users with confirmation dialog (simulated via DELETE)
- Client-side form validation with descriptive error messages
- Snackbar notifications for all actions
- Fully responsive down to mobile
- 404 not-found page for invalid routes

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Framework | Angular 16                        |
| UI        | Angular Material 16 + CSS         |
| HTTP      | Angular HttpClient + RxJS         |
| Forms     | Angular Reactive Forms            |
| API       | JSONPlaceholder /users endpoint   |

---

## Prerequisites

- Node.js >= 16.x
- npm >= 8.x
- Angular CLI 16

```bash
npm install -g @angular/cli@16
```

---

## Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/your-username/user-management-app.git
cd user-management-app

# 2. Install dependencies
npm install

# 3. Start the development server
ng serve

# 4. Open in browser
# Navigate to http://localhost:4200
```

---

## Project Structure

src/app/

├── core/

│   ├── models/

│   │   └── user.model.ts          # User & FilterCriteria interfaces

│   └── services/

│       └── user.service.ts        # API calls + error handling

├── features/

│   └── users/

│       ├── user-list/             # Table, search, sort, pagination

│       ├── user-form/             # Add & Edit form with validation

│       └── filter-popup/          # Filter dialog component

├── shared/

│   ├── components/

│   │   ├── confirm-dialog/        # Reusable delete confirmation

│   │   └── not-found/             # 404 page

│   └── material.module.ts         # All Material imports in one place

└── app.module.ts

---

## Assumptions

1. **Data mapping** — JSONPlaceholder's `name` field is split on the first
   space into `firstName` and `lastName`. The `company.name` field is
   mapped to `department`.

2. **Simulated mutations** — JSONPlaceholder does not persist POST, PUT,
   or DELETE requests. The app reflects changes locally after a
   successful API response.

3. **IDs for new users** — JSONPlaceholder returns `id: 11` for every
   POST. New users are displayed with this ID locally.

4. **Pagination default** — The default page size is 10 records.

5. **Optional fields** — Phone and website are optional in the form.
   They are stored on the user object but not displayed in the table.

---

## Available Scripts

```bash
ng serve          # Development server at localhost:4200
ng build          # Production build in /dist
ng test           # Unit tests via Karma
ng lint           # Lint the project
```

---
