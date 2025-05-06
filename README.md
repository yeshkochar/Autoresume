# CertiStore & AutoResume

A web application for certificate storage and resume generation, providing users with tools to manage and showcase their professional credentials.

## Features

- User authentication & profile management
- Certificate upload and storage
- Education, skills, and experience tracking
- Resume generation with certificates
- PDF export of resumes

## Setup Instructions for MacOS

### Prerequisites

1. Node.js (v18 or newer)
2. PostgreSQL database 
3. npm package manager

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/certistore.git
cd certistore
```

2. Install dependencies:
```bash
npm install
```

3. Create a local PostgreSQL database:
```bash
createdb certistore
```

4. Set up the environment variables by creating a `.env` file (or copy from example):
```bash
# Copy the example file
cp .env.local.example .env

# Edit with your username (default works for many MacOS installations)
nano .env
```

5. Create the database schema:
```bash
npm run db:push
```

6. Seed the database with initial data:
```bash
npm run db:seed
```

### Running the Application

Start the development server:
```bash
npm run dev
```

Visit the application at http://localhost:8080

### Default Login Credentials

- Username: `demo`
- Password: `password123`

## Data Transfer Between Remote and Local Environments

The project includes scripts to help you transfer data from a remote database to your local development environment.

### Exporting Data from Remote Database

To export data from a remote database (like the one on Replit):

1. Ensure your `.env` file contains the connection string to the remote database:
```
DATABASE_URL=postgresql://username:password@remote-host/database
```

2. Run the export script:
```bash
node scripts/export-data.js
```

This will create two files in the `exports` directory:
- `certistore-export.json` - JSON backup of all data
- `certistore-import.sql` - SQL script for manual imports

### Importing Data to Local Database

To import the exported data into your local database:

1. Update your `.env` file to point to your local database:
```
DATABASE_URL=postgresql://yourusername:@localhost:5432/certistore
```

2. Run the import script:
```bash
node scripts/import-data.js
```

This will prompt for confirmation before replacing your local data.

## MacOS Troubleshooting

### Database Connection Issues

If you encounter database connection problems:
```bash
# Check if PostgreSQL is running
brew services list | grep postgres

# Start PostgreSQL service if it's not running
brew services start postgresql
```

### Port Already in Use

If port 8080 is in use:
```bash
# Edit .env file to use a different port
echo "PORT=3000" >> .env

# Then restart the application
npm run dev
```

### Permissions Errors

If you encounter permission errors with the PostgreSQL database:
```bash
# Use createdb with your username
createdb -U yourusername certistore
```

Update your DATABASE_URL in .env:
```
DATABASE_URL=postgresql://yourusername:yourpassword@localhost:5432/certistore
```

### MacOS Setup Script

For a more automated setup, you can use the included setup script:

```bash
bash scripts/setup-macos.sh
```

This script will:
1. Check for and install required dependencies using Homebrew
2. Create a PostgreSQL database if needed
3. Create a suitable .env file
4. Set up the database schema
5. Seed the database with initial data

## License

© 2025 CertiStore & AutoResume. All rights reserved.