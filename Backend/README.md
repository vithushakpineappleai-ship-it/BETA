# PineappleAI Backend API

This is the backend API for the PineappleAI website, built with Node.js, Express, and MongoDB.

## Features

- User authentication and authorization
- Content management for about, services, products, blogs, etc.
- Job posting and application management
- Client project and company project management
- Contact form handling
- File upload functionality

## Installation

1. Clone the repository
2. Navigate to the backend directory: `cd Backend`
3. Install dependencies: `npm install`
4. Create a `.env` file based on the `.env.example` and configure your environment variables
5. Start the development server: `npm run dev`

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
NODE_ENV = development
PORT = 5000
MONGO_URI = mongodb+srv://<username>:<password>@cluster.mongodb.net/pineappleai_db?retryWrites=true&w=majority
JWT_SECRET = your_jwt_secret_key_here
JWT_EXPIRE = 30d
CLOUDINARY_CLOUD_NAME =
CLOUDINARY_API_KEY =
CLOUDINARY_API_SECRET =
```

**Important**: Before running the application, you need to set up your MongoDB database:

1. Create a MongoDB Atlas account (or use another MongoDB service)
2. Create a new cluster and database
3. Replace `<username>` and `<password>` in the MONGO_URI with your actual MongoDB credentials
4. Update the database name if needed (currently `pineappleai_db`)
5. Make sure to add your IP address to the MongoDB Atlas IP whitelist

Alternatively, you can set up a local MongoDB instance and update the MONGO_URI accordingly.

For Cloudinary integration (file uploads), you'll need to sign up for an account and add your credentials.

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user
- `POST /api/auth/logout` - Logout a user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### About

- `GET /api/about` - Get about content
- `POST /api/about` - Create about content
- `PUT /api/about/:id` - Update about content
- `DELETE /api/about/:id` - Delete about content

### Services

- `GET /api/services` - Get all services
- `POST /api/services` - Create a service
- `PUT /api/services/:id` - Update a service
- `DELETE /api/services/:id` - Delete a service

### Industries

- `GET /api/industries` - Get all industries
- `POST /api/industries` - Add new industry
- `PUT /api/industries/:id` - Update industry
- `DELETE /api/industries/:id` - Delete industry

### Tech Stack

- `GET /api/tech-stack` - Get all technologies
- `POST /api/tech-stack` - Add new technology
- `PUT /api/tech-stack/:id` - Update technology
- `DELETE /api/tech-stack/:id` - Delete technology

### Products

- `GET /api/products` - Get all products
- `POST /api/products` - Add new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Client Reviews

- `GET /api/client-reviews` - Get all client reviews
- `POST /api/client-reviews` - Add new client review
- `PUT /api/client-reviews/:id` - Update client review
- `DELETE /api/client-reviews/:id` - Delete client review

### Company Projects

- `GET /api/company-projects` - Get all company projects
- `POST /api/company-projects` - Add new company project
- `PUT /api/company-projects/:id` - Update company project
- `DELETE /api/company-projects/:id` - Delete company project

### Client Projects

- `GET /api/client-projects` - Get all client projects
- `POST /api/client-projects` - Add new client project
- `PUT /api/client-projects/:id` - Update client project
- `DELETE /api/client-projects/:id` - Delete client project

### Team Members

- `GET /api/team` - Get all team members
- `POST /api/team` - Add new team member
- `PUT /api/team/:id` - Update team member
- `DELETE /api/team/:id` - Delete team member

### Contact Management

**Public Endpoints:**
- `POST /api/contacts` - Submit new contact form (public access)

**Admin Endpoints:**
- `GET /api/contacts` - Get all contact submissions with pagination and filtering
- `GET /api/contacts/stats` - Get contact statistics and recent submissions
- `GET /api/contacts/:id` - Get specific contact by ID
- `PUT /api/contacts/:id` - Update contact details or status
- `DELETE /api/contacts/:id` - Delete contact submission

**Query Parameters for GET /api/contacts:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `status` - Filter by status (new, in_progress, resolved)
- `search` - Search by name, email, or service

**Contact Data Structure:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+94 771-234-5678",
  "service": "Web Development",
  "message": "I need help with my website project",
  "status": "new"
}
```

**Validation Rules:**
- Name: 2-50 characters, alphanumeric with spaces, dots, hyphens, apostrophes
- Email: Valid email format
- Phone: Optional, 10-25 characters with valid characters (+, -, spaces, parentheses)
- Service: Required, non-empty
- Message: Required, minimum 10 characters

**Rate Limiting:** Contact submissions are rate-limited to prevent spam.

### Job Postings

- `GET /api/jobs` - Get all job postings
- `POST /api/jobs` - Create new job posting
- `PUT /api/jobs/:id` - Update job posting
- `DELETE /api/jobs/:id` - Delete job posting

### Job Applications

- `GET /api/applications` - Get all job applications
- `POST /api/applications` - Submit new application (with file upload)
- `PUT /api/applications/:id` - Update application status
- `DELETE /api/applications/:id` - Delete application

### Blogs

- `GET /api/blogs` - Get all published blogs
- `POST /api/blogs` - Create a blog
- `PUT /api/blogs/:id` - Update a blog
- `DELETE /api/blogs/:id` - Delete a blog

### Contact

- `POST /api/contact` - Submit a contact form
- `GET /api/contact` - Get all contacts (admin only)
- `PUT /api/contact/:id` - Update a contact (admin only)
- `DELETE /api/contact/:id` - Delete a contact (admin only)

### Careers/Jobs

- `GET /api/careers/jobs` - Get all active jobs
- `POST /api/careers/jobs` - Create a job
- `PUT /api/careers/jobs/:id` - Update a job
- `DELETE /api/careers/jobs/:id` - Delete a job

### Job Applications

- `POST /api/job-applications` - Submit a job application
- `GET /api/job-applications` - Get all job applications (admin only)
- `PUT /api/job-applications/:id` - Update a job application (admin only)
- `DELETE /api/job-applications/:id` - Delete a job application (admin only)

### Client Projects

- `GET /api/client-projects` - Get all client projects
- `POST /api/client-projects` - Create a client project
- `PUT /api/client-projects/:id` - Update a client project
- `DELETE /api/client-projects/:id` - Delete a client project

### Company Projects

- `GET /api/company-projects` - Get all company projects
- `POST /api/company-projects` - Create a company project
- `PUT /api/company-projects/:id` - Update a company project
- `DELETE /api/company-projects/:id` - Delete a company project

## License

MIT
