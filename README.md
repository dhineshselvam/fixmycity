# Fix My City

A comprehensive civic issue reporting and management platform that enables citizens to report local problems and allows government agencies to track and resolve them efficiently.

## Features

- **Citizen Reporting**: Report civic issues with photos, location, and detailed descriptions
- **Interactive Map**: Visualize reported issues on an interactive map
- **Issue Tracking**: Track the status of reported issues from submission to resolution
- **Government Dashboard**: Centralized dashboard for government agencies to manage issues
- **Heatmap Analytics**: Visual representation of issue density across different areas
- **User Management**: Role-based access control (Citizen, Government, Admin)
- **Category Management**: Organize issues by categories (garbage, potholes, etc.)

## Technology Stack

### Backend
- **Framework**: Django 
- **Database**: SQLite (with MySQL/PostgreSQL ready)
- **API**: Django REST Framework
- **Language**: Python 3.x

### Frontend
- **Framework**: React.js
- **Styling**: CSS3
- **HTTP Client**: Axios/Fetch API
- **Maps**: Interactive mapping library

## Project Structure

```
fixmycity/
├── backend/                    # Django backend application
│   ├── civic_issues/          # Main app for issue management
│   │   ├── models.py          # Database models
│   │   ├── views.py           # API views
│   │   ├── serializers.py     # DRF serializers
│   │   ├── urls.py            # URL routing
│   │   └── management/        # Django management commands
│   ├── fixmycity_backend/     # Project settings
│   ├── media/                 # User-uploaded files
│   ├── manage.py
│   └── requirements.txt       # Python dependencies
│
├── frontend/                   # React frontend application
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── admin/        # Admin components
│   │   │   ├── auth/         # Authentication components
│   │   │   ├── citizen/      # Citizen-facing components
│   │   │   ├── government/   # Government components
│   │   │   └── common/       # Shared components
│   │   ├── contexts/         # React context for state
│   │   ├── services/         # API services
│   │   └── utils/            # Utility functions
│   ├── public/
│   └── package.json          # Node.js dependencies
│
├── database/                   # Database schemas and scripts
└── .gitignore
```

## Installation

### Prerequisites
- Python 3.8+
- Node.js 14+ and npm
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Apply migrations:
```bash
python manage.py migrate
```

6. Create a superuser (admin):
```bash
python manage.py createsuperuser
```

7. Populate initial data:
```bash
python manage.py populate_categories
```

8. Start the development server:
```bash
python manage.py runserver
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### Issues
- `GET /api/issues/` - List all issues
- `POST /api/issues/` - Create a new issue
- `GET /api/issues/{id}/` - Get issue details
- `PATCH /api/issues/{id}/` - Update issue status

### Categories
- `GET /api/categories/` - List all categories

### Users
- `GET /api/users/` - List users (admin only)
- `POST /api/users/` - Create a new user (admin only)

## Usage

### For Citizens
1. Register an account
2. Login to your account
3. Click "Report Issue" to submit a new civic problem
4. Use the interactive map to view nearby issues
5. Track your reported issues in the Issue Tracker

### For Government Users
1. Access the Government Dashboard
2. View all reported issues on the map/heatmap
3. Manage issue assignments and statuses
4. Generate reports on issue resolution

### For Admins
1. Access the Admin Dashboard
2. Manage user accounts
3. Manage issue categories
4. Monitor system activity

## Configuration

Create a `.env` file in the backend directory:
```
DEBUG=True
SECRET_KEY=your-secret-key
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
```

## Testing

### Backend Tests
```bash
cd backend
python manage.py test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions or issues, please open an issue on the GitHub repository.

## Authors

FixMyCity Development Team

---

**Last Updated**: February 2026
