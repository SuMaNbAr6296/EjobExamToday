# Complaint Registration Portal

A full-stack web application for managing complaints with user submission and admin management capabilities.

## Project Overview

The Complaint Registration Portal allows:
- **Users** to submit complaints with details and optional photo evidence
- **Admins** to view, filter, update status, and manage all complaints

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Multer** - File upload handling
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React.js** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **CSS3** - Styling

## Features

### User Features
1. **Complaint Registration Form**
   - Complaint Type (Electricity, Maintenance, Water, Plumbing, Other)
   - Description (minimum 10 characters)
   - Contact Info (email or phone)
   - Photo Upload (optional, max 5MB)
   - Default status: "Pending"

2. **Track Complaints**
   - Users can view their submitted complaints
   - See status updates (Pending → In Progress → Resolved)
   - View admin remarks

### Admin Features
1. **Admin Login**
   - JWT-based authentication
   - Protected routes

2. **Dashboard**
   - View all complaints in table format
   - Statistics cards (Total, Pending, In Progress, Resolved)

3. **Filter & Search**
   - Filter by status
   - Filter by complaint type
   - Search by contact info or description

4. **Update Complaints**
   - Change status (Pending, In Progress, Resolved)
   - Add remarks/notes
   - Delete complaints

## Project Structure

```
complaint-portal/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   └── complaintController.js # Complaint CRUD operations
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   └── upload.js            # Multer configuration
│   ├── models/
│   │   ├── Admin.js             # Admin schema
│   │   └── Complaint.js         # Complaint schema
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   └── complaintRoutes.js   # Complaint endpoints
│   ├── uploads/                 # Uploaded images directory
│   ├── .env                     # Environment variables
│   ├── package.json
│   └── server.js                # Entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js        # Navigation component
    │   │   ├── Navbar.css
    │   │   ├── ComplaintForm.js # Complaint submission form
    │   │   └── ComplaintForm.css
    │   ├── context/
    │   │   └── AuthContext.js   # Authentication context
    │   ├── pages/
    │   │   ├── Home.js          # Landing page
    │   │   ├── TrackComplaint.js # User complaint tracking
    │   │   ├── TrackComplaint.css
    │   │   ├── AdminLogin.js    # Admin login page
    │   │   ├── AdminLogin.css
    │   │   ├── AdminDashboard.js # Admin dashboard
    │   │   └── AdminDashboard.css
    │   ├── services/
    │   │   └── api.js           # API service layer
    │   ├── App.js               # Main app component
    │   ├── App.css
    │   └── index.js             # Entry point
    ├── .env
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register admin (use once)
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get admin profile (protected)

### Complaints
- `POST /api/complaints` - Create complaint (public)
- `GET /api/complaints` - Get all complaints (protected)
- `GET /api/complaints/:id` - Get single complaint (public)
- `GET /api/complaints/user/:contactInfo` - Get user's complaints (public)
- `PUT /api/complaints/:id` - Update complaint status (protected)
- `DELETE /api/complaints/:id` - Delete complaint (protected)

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd complaint-portal/backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/complaint_portal
JWT_SECRET=your_jwt_secret_key_change_this_in_production
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Create admin account (one-time setup):
```bash
# Start the server first
npm start

# Then make a POST request to register admin
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

6. Start the backend server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd complaint-portal/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the React app:
```bash
npm start
```

Frontend will run on `http://localhost:3000`

## Usage Guide

### For Users

1. **Submit a Complaint**
   - Go to home page
   - Fill out the complaint form
   - Optionally upload a photo
   - Submit

2. **Track Your Complaints**
   - Click "Track Complaint" in navbar
   - Enter your email or phone number
   - View all your complaints and their status

### For Admins

1. **Login**
   - Go to "Admin Login"
   - Default credentials:
     - Email: `admin@example.com`
     - Password: `admin123`

2. **View Dashboard**
   - See statistics (total, pending, in progress, resolved)
   - View all complaints in table format

3. **Filter Complaints**
   - Use filters for status, type, or search
   - Click "Reset Filters" to clear

4. **Update Complaint**
   - Click "Edit" on any complaint
   - Change status
   - Add remarks
   - Click "Save"

5. **Delete Complaint**
   - Click "Delete" on any complaint
   - Confirm deletion

## Database Schema

### Complaint Model
```javascript
{
  complaintType: String (enum: Electricity, Maintenance, Water, Plumbing, Other)
  description: String (min 10 chars)
  contactInfo: String
  photoUrl: String (optional)
  status: String (enum: Pending, In Progress, Resolved)
  remarks: String (optional)
  createdAt: Date
  updatedAt: Date
}
```

### Admin Model
```javascript
{
  email: String (unique)
  password: String (hashed)
  createdAt: Date
}
```

## Security Features

1. **Password Hashing** - Using bcryptjs
2. **JWT Authentication** - Token-based auth for admin routes
3. **Protected Routes** - Admin dashboard requires authentication
4. **File Upload Validation** - Only images, max 5MB
5. **Input Validation** - Server-side validation for all inputs
6. **CORS** - Configured for security

## Testing the Application

### Test User Flow
1. Open `http://localhost:3000`
2. Submit a complaint with test data
3. Go to "Track Complaint"
4. Enter the contact info you used
5. Verify complaint appears with "Pending" status

### Test Admin Flow
1. Login at `http://localhost:3000/admin/login`
2. Verify dashboard shows the test complaint
3. Try filtering by status
4. Edit the complaint status
5. Add remarks
6. Save changes
7. Go back to track complaint to verify updates

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify network access (for MongoDB Atlas)

### File Upload Issues
- Check uploads folder exists in backend
- Verify Multer configuration
- Check file size (max 5MB)

### CORS Errors
- Ensure backend CORS is configured
- Check API_URL in frontend .env
- Verify ports (5000 for backend, 3000 for frontend)

### Authentication Issues
- Clear localStorage
- Check JWT_SECRET in .env
- Verify admin credentials
- Check token expiration (30 days)

## Future Enhancements

- Email notifications for status updates
- SMS integration
- Complaint priority levels
- Multiple admin roles
- Complaint assignment to specific admins
- Analytics and reporting
- Export complaints to CSV/PDF
- Real-time updates using WebSockets
- Mobile app version

## License

MIT

## Author

Created as an assignment project for evaluating full-stack development skills.
