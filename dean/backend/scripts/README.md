Recreate database script

This folder contains `recreate_db.js` which recreates the MySQL database using `schema.sql` and seeds a default admin user.

Requirements
- Node.js (>=14)
- MySQL server reachable from this machine
- Project dependencies installed (run `npm install` in `dean/`)

Usage (PowerShell)

1. Create a `.env` file at `dean/backend/.env` with at least the following variables:

DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=final_project
# optional: override admin credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=CentralAdmin321


2. From the `dean/` folder run:

# install dependencies (if not already)
npm install

# run the script
node backend/scripts/recreate_db.js

What it does
- Drops the database specified by `DB_NAME` if it exists
- Creates the database with utf8mb4 charset and imports `schema.sql`
- Ensures an `admin` user exists and sets its password to the configured value.

Important: the recreate script now INSERTS or UPDATES the `admin` row using the configured credentials. Defaults are:

- username: `admin`
- password: `CentralAdmin321`

If you run the recreate script, the admin password will be overwritten to the configured value (either from `ADMIN_PASSWORD` in `.env` or the default above).

Verification
- Connect to MySQL and run:

SELECT table_name FROM information_schema.tables WHERE table_schema = 'final_project';

- Try logging into the app using the admin credentials above.

Quick: set the admin password without recreating the DB

If you already have the database and just want to set the admin password to a specific value (for example `CentralAdmin321`), run:

```powershell
# from dean/ folder
node backend/scripts/set_admin_password.js admin CentralAdmin321
```

Or set `ADMIN_PASSWORD` in `dean/backend/.env` and run the script without args:

```powershell
node backend/scripts/set_admin_password.js
```

Notes
- The script uses the `mysql2` and `bcryptjs` packages (both are in `package.json`).
- If you prefer to run with the MySQL client directly, you can import `schema.sql` using:

mysql -h <host> -u <user> -p <db_name> < backend/schema.sql

Security
- Keep `.env` out of version control. Do not commit credentials.
