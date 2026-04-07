# Finance Data Processing and Access Control Backend

A robust backend system for managing financial records with role-based access control (RBAC), designed for a finance dashboard.

## 🚀 Features

- **User & Role Management**: Support for multiple roles (`Admin`, `Analyst`, `Viewer`) with specific permissions.
- **Financial Record Management**: Full CRUD operations for financial entries (Income/Expense) with filtering capabilities.
- **Dashboard Analytics**: Aggregated API for total income, expenses, net balance, category-wise breakdowns, and recent activity.
- **Role-Based Access Control (RBAC)**: Middleware-level security to restrict API access based on user roles.
- **Input Validation**: Validation for all incoming requests to ensure data integrity.
- **Centralized Error Handling**: Consistent error responses across the entire application.

## 🛠️ Tech Stack

- **Language**: Node.js
- **Framework**: Express.js
- **Database**: SQLite (via Sequelize ORM)
- **Security**: Helmet, CORS
- **Environment Management**: dotenv

## 📋 Setup Instructions

### Prerequisites
- Node.js (v14+)

### Installation
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd project
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

4. Configure environment variables:
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   NODE_ENV=development
   JWT_SECRET=your_super_secret_jwt_key
   ```

4. Start the server:
   ```bash
   npm start
   ```
   The server will run at `http://localhost:5000`. The SQLite database file will be created automatically in the root directory.

## 🛣️ API Documentation

### Authentication
The system uses JWT (JSON Web Tokens) for authentication. To access protected routes, you must include a Bearer token in the request header.

1. **Login**: Use the `/api/auth/login` endpoint with your email and password to obtain a token.
2. **Request**: Include the token in the `Authorization` header.

**Header**: `Authorization: Bearer <token>`

---

### 👤 User Management
| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/users` | `POST` | Admin | Create a new user |
| `/api/users` | `GET` | Admin | List all users |
| `/api/users/:id` | `GET` | Admin | Get user details |
| `/api/users/:id` | `PUT` | Admin | Update user (role, status) |
| `/api/users/:id` | `DELETE` | Admin | Delete a user |

---

### 💰 Financial Records
| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/financial-records` | `POST` | Admin | Create a financial record |
| `/api/financial-records` | `GET` | Admin, Analyst, Viewer | Get all records (supports filtering) |
| `/api/financial-records/:id` | `GET` | Admin, Analyst, Viewer | Get a single record |
| `/api/financial-records/:id` | `PUT` | Admin | Update a record |
| `/api/financial-records/:id` | `DELETE` | Admin | Delete a record |

**Filtering Options for `GET /api/financial-records`**:
- `type`: `income` or `expense`
- `category`: e.g., `Salary`, `Food`
- `dateFrom`: `YYYY-MM-DD`
- `dateTo`: `YYYY-MM-DD`

---

### 📊 Dashboard Summary
| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/financial-records/summary` | `GET` | Admin, Analyst, Viewer | Get aggregated totals, category breakdowns, and recent activity |

## 🛡️ Access Control Matrix

| Action | Viewer | Analyst | Admin |
| :--- | :---: | :---: | :---: |
| View Dashboard Summary | ✅ | ✅ | ✅ |
| View Financial Records | ✅ | ✅ | ✅ |
| Create/Edit/Delete Records | ❌ | ❌ | ✅ |
| Manage Users | ❌ | ❌ | ✅ |

## 📝 Assumptions & Trade-offs

1. **Authentication**: Implemented a full JWT-based authentication flow to ensure secure access and realistic session management.
2. **Database**: SQLite was chosen for its simplicity and zero-configuration setup, making it ideal for an assessment while still providing full relational capabilities via Sequelize.
3. **Soft Deletes**: Not implemented to keep the core logic clean, but can be easily added by adding a `deletedAt` field to the models.
4. **Validation**: Implemented a robust request validation system using `Joi` to ensure data integrity and provide clear error messages.

## 🧪 Testing the API
You can use Postman or cURL. 
Example request to get summary:
```bash
curl -H "Authorization: Bearer <TOKEN>" http://localhost:5000/api/financial-records/summary
```
