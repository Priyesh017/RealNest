# Generating Custom Admin Access for RealNest

By default, the backend application seeds a primary administrator account using environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) on startup. However, if you need to create additional administrator accounts dynamically without restarting the application, you can use the bundled Node.js script.

The script directly inserts an administrator user into the PostgreSQL database, correctly hashing the password with BCrypt (Strength 10) to ensure full compatibility with Spring Security.

## Prerequisites
1. **Node.js** must be installed on your system.
2. The **PostgreSQL database** must be running and accessible.

## Setup
Before using the script for the first time, you must install its dependencies. 

Open your terminal, navigate to the `server/scripts` folder, and run:
```bash
cd server/scripts
npm install
```
*(This will install the necessary `pg`, `bcryptjs`, and `uuid` libraries).*

## Usage

While inside the `server/scripts` directory, run the script passing **Name**, **Email**, and **Password**:

**Syntax:**
```bash
node create-admin.js <Name> <Email> <Password>
```

**Example:**
```bash
node create-admin.js "Jane Doe" "jane@realnest.in" "SuperSecret123"
```

### Output
If successful, you will see a confirmation message:
```text
✅ Successfully created admin user!
Name:  Jane Doe
Email: jane@realnest.in

You can now log in using this email and the provided password.
```

### Database Connection & Configuration
The script automatically looks for the `DATABASE_URL` in your `server/.env` file. It supports standard PostgreSQL URIs as well as Spring JDBC format (`jdbc:postgresql://...`), automatically converting and handling SSL settings for cloud databases like Neon DB.

If you wish to override the database target explicitly:

**Windows (PowerShell):**
```powershell
$env:DATABASE_URL="postgres://username:password@remote-host:5432/realnest"; node create-admin.js "Jane" "jane@realnest.in" "ProdPassword123"
```

**Linux/Mac:**
```bash
DATABASE_URL="postgres://username:password@remote-host:5432/realnest" node create-admin.js "Jane" "jane@realnest.in" "ProdPassword123"
```
