# Complaint Registration Portal - Detailed Explanation

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Backend Explanation](#backend-explanation)
3. [Frontend Explanation](#frontend-explanation)
4. [Key Features Implementation](#key-features-implementation)
5. [Flow Diagrams](#flow-diagrams)

---

## Architecture Overview

This is a **MERN Stack** application following the **MVC (Model-View-Controller)** pattern:

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   React     │  HTTP   │   Express   │  Query  │   MongoDB   │
│  Frontend   │ ◄─────► │   Backend   │ ◄─────► │  Database   │
│  (View)     │  REST   │ (Controller)│         │   (Model)   │
└─────────────┘         └─────────────┘         └─────────────┘
```

### Technology Choices

**Backend:**
- **Express.js**: Lightweight, flexible web framework for Node.js
- **MongoDB**: NoSQL database - perfect for flexible document structure
- **Mongoose**: ODM for schema validation and relationships
- **Multer**: Handles multipart/form-data for file uploads
- **JWT**: Stateless authentication for admin

**Frontend:**
- **React**: Component-based UI library
- **React Router**: Client-side routing
- **Axios**: Promise-based HTTP client
- **Context API**: State management for authentication

---

## Backend Explanation

### 1. Database Models (`models/`)

#### Complaint Model (`Complaint.js`)
```javascript
{
  complaintType: String,    // Enum: predefined categories
  description: String,      // Min 10 chars validation
  contactInfo: String,      // Email or phone
  photoUrl: String,         // Stored file path
  status: String,           // Enum: Pending, In Progress, Resolved
  remarks: String,          // Admin notes
  createdAt: Date,         // Auto timestamp
  updatedAt: Date          // Auto updated on save
}
```

**Key Features:**
- Schema validation ensures data integrity
- Enums restrict values to valid options
- Pre-save hook updates `updatedAt` automatically
- Indexes can be added for faster queries

#### Admin Model (`Admin.js`)
```javascript
{
  email: String,           // Unique, lowercase
  password: String,        // Hashed with bcrypt
  createdAt: Date
}
```

**Key Features:**
- Pre-save hook hashes password before storing
- Instance method `comparePassword()` for login verification
- Passwords never stored in plain text (bcrypt with 10 salt rounds)

### 2. Controllers (`controllers/`)

Controllers handle business logic and separate concerns from routes.

#### Complaint Controller (`complaintController.js`)

**createComplaint**
- Validates required fields
- Handles optional file upload via Multer
- Creates complaint with default "Pending" status
- Returns created complaint data

**getAllComplaints** (Admin only)
- Builds dynamic query based on filters
- Supports filtering by status, type, and text search
- Uses MongoDB `$or` operator for search across multiple fields
- Sorts by creation date (newest first)

**updateComplaintStatus** (Admin only)
- Finds complaint by ID
- Updates status and/or remarks
- Automatically updates `updatedAt` timestamp
- Returns updated complaint

#### Auth Controller (`authController.js`)

**register**
- Creates new admin account
- Hashes password using bcrypt
- Generates JWT token
- Returns token and admin info

**login**
- Validates credentials
- Compares hashed password
- Generates JWT token with 30-day expiration
- Returns token for subsequent requests

### 3. Middleware (`middleware/`)

#### Authentication (`auth.js`)
```javascript
protect middleware:
1. Extract token from Authorization header
2. Verify token using JWT
3. Attach admin ID to request object
4. Call next() or return 401 error
```

Used to protect admin routes like:
- GET /api/complaints (view all)
- PUT /api/complaints/:id (update)
- DELETE /api/complaints/:id (delete)

#### File Upload (`upload.js`)
```javascript
Multer configuration:
- Storage: Disk storage in uploads/ folder
- Filename: Unique timestamp + random number
- Filter: Only image files (jpeg, jpg, png, gif)
- Limit: 5MB max file size
```

### 4. Routes (`routes/`)

RESTful API design:

**Complaint Routes:**
```
POST   /api/complaints              - Create (public)
GET    /api/complaints              - Read all (protected)
GET    /api/complaints/:id          - Read one (public)
GET    /api/complaints/user/:info   - User's complaints (public)
PUT    /api/complaints/:id          - Update (protected)
DELETE /api/complaints/:id          - Delete (protected)
```

**Auth Routes:**
```
POST   /api/auth/register           - Register admin
POST   /api/auth/login              - Login admin
GET    /api/auth/me                 - Get profile (protected)
```

### 5. Server Configuration (`server.js`)

**Middleware Stack:**
1. CORS - Enable cross-origin requests from React
2. express.json() - Parse JSON request bodies
3. express.urlencoded() - Parse form data
4. Static files - Serve uploaded images
5. Routes - Mount API routes
6. Error handler - Catch and format errors

---

## Frontend Explanation

### 1. Component Structure

```
App
├── Navbar (always visible)
├── Routes
    ├── Home
    │   └── ComplaintForm
    ├── TrackComplaint
    ├── AdminLogin
    └── AdminDashboard (protected)
```

### 2. Authentication Flow (`context/AuthContext.js`)

**Context API** provides global authentication state:

```javascript
AuthContext provides:
- admin: Current admin object
- loading: Initial auth check status
- login(email, password): Login function
- logout(): Clear session
- isAuthenticated: Boolean flag
```

**How it works:**
1. On app load, check localStorage for token
2. If token exists, validate with GET /api/auth/me
3. Store admin data in context state
4. Provide auth methods to all components

**Protected Routes:**
```javascript
<ProtectedRoute>
  <AdminDashboard />
</ProtectedRoute>

// Checks isAuthenticated, redirects if false
```

### 3. API Service Layer (`services/api.js`)

**Axios instance** with interceptor:
```javascript
api.interceptors.request:
1. Get token from localStorage
2. Attach to Authorization header
3. Send request

All admin API calls automatically include token!
```

**Organized by domain:**
- `authAPI`: login, register, getProfile
- `complaintAPI`: CRUD operations

### 4. Key Components

#### ComplaintForm (`components/ComplaintForm.js`)

**State Management:**
- `formData`: Text input values
- `photo`: Selected file
- `loading`: Submission state
- `message`: Success/error feedback

**Form Submission:**
1. Create FormData object (required for file upload)
2. Append all fields including file
3. POST to /api/complaints with multipart/form-data
4. Show success message and reset form

**File Upload:**
- Input type="file" with accept="image/*"
- Client-side validation (5MB limit)
- Preview selected filename
- Sent as multipart/form-data

#### TrackComplaint (`pages/TrackComplaint.js`)

**User Flow:**
1. Enter contact info (email or phone)
2. Search for complaints
3. Display all matching complaints
4. Show status with color coding
5. Display admin remarks if any

**Status Colors:**
- Pending: Orange (#ff9800)
- In Progress: Blue (#2196f3)
- Resolved: Green (#4caf50)

#### AdminDashboard (`pages/AdminDashboard.js`)

**Complex State Management:**
- `complaints`: All complaints from API
- `filteredComplaints`: After applying filters
- `filters`: Current filter values
- `editingId`: Track which complaint is being edited
- `updateData`: Edit form state

**Features:**

1. **Statistics Cards:**
   - Calculate counts from complaints array
   - Real-time updates on filter change

2. **Filtering System:**
   - Local filtering (fast, no API calls)
   - Multiple filter types simultaneously
   - Instant results on filter change

3. **Inline Editing:**
   - Click "Edit" to enable edit mode
   - Show select for status
   - Show input for remarks
   - Save/Cancel buttons
   - PUT request on save

4. **Table View:**
   - Responsive design
   - Truncate long descriptions
   - View photo in new tab
   - Delete with confirmation

---

## Key Features Implementation

### 1. Image Upload Flow

**Frontend:**
```javascript
1. User selects file → handleFileChange()
2. Validate size (5MB)
3. Store in state
4. On submit, create FormData
5. Append file as 'photo'
6. POST with Content-Type: multipart/form-data
```

**Backend:**
```javascript
1. Multer middleware intercepts
2. Validates file type (images only)
3. Generates unique filename
4. Saves to uploads/ folder
5. Adds file info to req.file
6. Controller saves path to database
```

**Serving Images:**
```javascript
// Backend
app.use('/uploads', express.static('uploads'))

// Frontend
<img src={`http://localhost:5000${photoUrl}`} />
```

### 2. JWT Authentication

**Login Flow:**
```
1. User enters credentials
2. POST /api/auth/login
3. Backend verifies password
4. Generate JWT token (payload: admin ID)
5. Return token to frontend
6. Store in localStorage
7. Include in all subsequent requests
```

**Token Structure:**
```javascript
{
  id: "admin_mongodb_id",
  iat: issued_at_timestamp,
  exp: expiration_timestamp
}
```

**Authorization Flow:**
```
1. Client sends token in header
2. Middleware extracts token
3. Verify signature with JWT_SECRET
4. Extract admin ID from payload
5. Attach to req.admin
6. Continue to route handler
```

### 3. Real-time Filtering

**Implementation:**
```javascript
useEffect(() => {
  applyFilters();
}, [complaints, filters]);

// Runs whenever complaints or filters change
```

**Filter Logic:**
```javascript
1. Start with all complaints
2. If status filter: filter by status
3. If type filter: filter by type
4. If search term: regex match on contact/description
5. Update filteredComplaints state
6. Table re-renders automatically
```

### 4. Status Update Flow

**Frontend:**
```
1. Admin clicks "Edit"
2. Row enters edit mode
3. Show select dropdown (status)
4. Show input field (remarks)
5. Click "Save"
6. PUT /api/complaints/:id
7. Refresh complaints list
8. Exit edit mode
```

**Backend:**
```
1. Receive PUT request
2. Verify JWT token
3. Find complaint by ID
4. Update status and/or remarks
5. Save to database
6. Return updated complaint
```

---

## Flow Diagrams

### User Complaint Submission Flow
```
User
  │
  ├─► Opens Home Page
  │
  ├─► Fills Complaint Form
  │     ├─ Select Type
  │     ├─ Enter Description
  │     ├─ Enter Contact Info
  │     └─ Upload Photo (optional)
  │
  ├─► Clicks Submit
  │
  ├─► Frontend validates
  │
  ├─► Creates FormData
  │
  ├─► POST /api/complaints
  │
Backend
  │
  ├─► Multer processes file
  │
  ├─► Validates data
  │
  ├─► Saves to MongoDB
  │
  ├─► Returns success
  │
User
  │
  └─► Sees success message
```

### Admin Authentication Flow
```
Admin
  │
  ├─► Opens /admin/login
  │
  ├─► Enters credentials
  │
  ├─► POST /api/auth/login
  │
Backend
  │
  ├─► Find admin by email
  │
  ├─► Compare passwords (bcrypt)
  │
  ├─► Generate JWT token
  │
  ├─► Return token
  │
Frontend
  │
  ├─► Store token in localStorage
  │
  ├─► Update AuthContext
  │
  ├─► Redirect to Dashboard
  │
  └─► All future requests include token
```

### Admin Update Complaint Flow
```
Admin (Dashboard)
  │
  ├─► Clicks "Edit" on complaint
  │
  ├─► Row enters edit mode
  │
  ├─► Changes status dropdown
  │
  ├─► Adds remarks
  │
  ├─► Clicks "Save"
  │
  ├─► PUT /api/complaints/:id
  │     └─ Authorization: Bearer <token>
  │
Backend
  │
  ├─► Auth middleware verifies token
  │
  ├─► Find complaint by ID
  │
  ├─► Update fields
  │
  ├─► Save to database
  │
  ├─► Return updated complaint
  │
Frontend
  │
  ├─► Show success alert
  │
  ├─► Refresh complaints list
  │
  └─► Exit edit mode
```

---

## Security Considerations

### 1. Password Security
- Never stored in plain text
- Bcrypt hashing with salt rounds
- Compare using bcrypt.compare() (timing-safe)

### 2. Authentication
- JWT tokens with expiration
- Tokens stored in localStorage (consider httpOnly cookies for production)
- Protected routes require valid token

### 3. Input Validation
- Server-side validation (never trust client)
- Mongoose schema validation
- File type and size validation
- Regex patterns for search (prevent injection)

### 4. File Upload Security
- Whitelist file types (images only)
- File size limits (5MB)
- Unique filenames (prevent overwrites)
- Stored outside web root (if possible)

### 5. CORS Configuration
- Allow specific origins (localhost for dev)
- Credentials support
- Proper headers

---

## Database Queries Examples

### Create Complaint
```javascript
await Complaint.create({
  complaintType: "Electricity",
  description: "Power outage in building A",
  contactInfo: "john@example.com",
  photoUrl: "/uploads/complaint-123456.jpg",
  status: "Pending"
});
```

### Filter Complaints
```javascript
// Find all pending complaints
await Complaint.find({ status: "Pending" });

// Search by contact info
await Complaint.find({
  contactInfo: { $regex: "john", $options: "i" }
});

// Multiple conditions
await Complaint.find({
  status: "Pending",
  complaintType: "Electricity"
}).sort({ createdAt: -1 });
```

### Update Complaint
```javascript
const complaint = await Complaint.findById(id);
complaint.status = "In Progress";
complaint.remarks = "Technician assigned";
await complaint.save(); // Triggers pre-save hook
```

---

## Performance Optimizations

1. **Database Indexes** (can be added):
   ```javascript
   complaintSchema.index({ status: 1, createdAt: -1 });
   complaintSchema.index({ contactInfo: 1 });
   ```

2. **Frontend Optimizations**:
   - Local filtering (no API calls)
   - Debounce search input (if needed)
   - Lazy loading for images
   - React.memo for expensive components

3. **Backend Optimizations**:
   - Connection pooling (Mongoose default)
   - Pagination for large datasets
   - Compress responses
   - Cache frequently accessed data

---

## Testing Scenarios

### Manual Testing Checklist

**User Flow:**
- [ ] Submit complaint without photo
- [ ] Submit complaint with photo
- [ ] Submit with invalid data (test validation)
- [ ] Track complaint by email
- [ ] Track complaint by phone
- [ ] View complaint status updates

**Admin Flow:**
- [ ] Login with correct credentials
- [ ] Login with wrong credentials
- [ ] View all complaints
- [ ] Filter by status
- [ ] Filter by type
- [ ] Search by contact info
- [ ] Update complaint status
- [ ] Add remarks
- [ ] Delete complaint
- [ ] Logout

**Edge Cases:**
- [ ] Upload file > 5MB
- [ ] Upload non-image file
- [ ] Submit without required fields
- [ ] Access admin routes without login
- [ ] Invalid JWT token
- [ ] Expired JWT token

---

## Deployment Considerations

### Environment Variables
```
Production .env should include:
- Strong JWT_SECRET (use crypto.randomBytes)
- Production MongoDB URI (MongoDB Atlas)
- Proper CORS origins
- Secure admin credentials
```

### Security Enhancements
- Use HTTPS
- httpOnly cookies for tokens
- Rate limiting
- Input sanitization
- CSP headers
- Helmet.js for security headers

### Scaling
- CDN for static assets
- Image optimization/compression
- Database replication
- Load balancing
- Caching layer (Redis)

---

This explanation covers the complete architecture, implementation details, and best practices used in the Complaint Registration Portal project.
