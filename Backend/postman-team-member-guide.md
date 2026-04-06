# Postman Team Member API Guide

## Authentication Setup

Before making any requests to protected endpoints, you need to obtain an admin JWT token.

### 1. Get Admin Authentication Token

**Endpoint:** `POST /api/auth/login`
**Headers:**

```
Content-Type: application/json
```

**Request Body:**

```json
{
  "email": "admin@example.com",
  "password": "adminpassword"
}
```

**Response:**

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Set Token in Postman:**

1. Copy the token from the response
2. Go to Authorization tab
3. Select "Bearer Token"
4. Paste the token in the token field

## Team Member API Endpoints

### 1. GET All Team Members (Public)

**Endpoint:** `GET /api/team`

**Description:** Retrieves all active team members sorted by orderIndex

**Headers:** None required (Public endpoint)

**Response:**

```json
[
  {
    "_id": "64a1b2c3d4e5f67890123456",
    "emName": "John Smith",
    "position": "Senior Developer",
    "description": "Full-stack developer with 5+ years experience",
    "linkedinUrl": "https://linkedin.com/in/johnsmith",
    "imagePath": "/uploads/team/john-smith.jpg",
    "isActive": true,
    "orderIndex": 1,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  {
    "_id": "64a1b2c3d4e5f67890123457",
    "emName": "Jane Doe",
    "position": "UI/UX Designer",
    "description": "Creative designer specializing in user experience",
    "linkedinUrl": "https://linkedin.com/in/janedoe",
    "imagePath": "/uploads/team/jane-doe.jpg",
    "isActive": true,
    "orderIndex": 2,
    "createdAt": "2024-01-15T10:35:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  }
]
```

### 2. GET Team Member by ID (Public)

**Endpoint:** `GET /api/team/{{memberId}}`

**Description:** Retrieves a specific team member by ID

**Headers:** None required (Public endpoint)

**Path Variables:**

- `memberId`: The MongoDB ObjectId of the team member

**Response (Success - 200):**

```json
{
  "_id": "64a1b2c3d4e5f67890123456",
  "emName": "John Smith",
  "position": "Senior Developer",
  "description": "Full-stack developer with 5+ years experience",
  "linkedinUrl": "https://linkedin.com/in/johnsmith",
  "imagePath": "/uploads/team/john-smith.jpg",
  "isActive": true,
  "orderIndex": 1,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Response (Not Found - 404):**

```json
{
  "message": "Team member not found"
}
```

### 3. POST Create Team Member (Admin Protected)

**Endpoint:** `POST /api/team`

**Description:** Creates a new team member

**Headers:**

```
Authorization: Bearer {{your_admin_token}}
Content-Type: application/json
```

**Request Body (JSON):**

```json
{
  "emName": "Michael Johnson",
  "position": "Project Manager",
  "description": "Experienced project manager with expertise in agile methodologies",
  "linkedinUrl": "https://linkedin.com/in/michaeljohnson",
  "isActive": true,
  "orderIndex": 3
}
```

**Alternative Request Body (with image upload):**

```json
{
  "emName": "Sarah Wilson",
  "position": "Marketing Specialist",
  "description": "Digital marketing expert with focus on growth strategies",
  "linkedinUrl": "https://linkedin.com/in/sarahwilson",
  "isActive": true,
  "orderIndex": 4
}
```

_Note: For image uploads, use form-data instead of JSON and include the image file_

**Form-Data Request (for image upload):**

```
emName: Sarah Wilson
position: Marketing Specialist
description: Digital marketing expert with focus on growth strategies
linkedinUrl: https://linkedin.com/in/sarahwilson
isActive: true
orderIndex: 4
image: [Select file from your computer]
```

**Response (Success - 201):**

```json
{
  "message": "Team member added successfully",
  "Team": {
    "_id": "64a1b2c3d4e5f67890123458",
    "emName": "Michael Johnson",
    "position": "Project Manager",
    "description": "Experienced project manager with expertise in agile methodologies",
    "linkedinUrl": "https://linkedin.com/in/michaeljohnson",
    "imagePath": null,
    "isActive": true,
    "orderIndex": 3,
    "createdAt": "2024-01-15T11:00:00.000Z",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

**Response (Validation Error - 400):**

```json
{
  "message": "Error adding team member",
  "error": "TeamMember validation failed: emName: Path `emName` is required., position: Path `position` is required."
}
```

**Response (Authentication Error - 401):**

```json
{
  "success": false,
  "message": "Not authorized, no admin token provided"
}
```

### 4. PUT Update Team Member (Admin Protected)

**Endpoint:** `PUT /api/team/{{memberId}}`

**Description:** Updates an existing team member

**Headers:**

```
Authorization: Bearer {{your_admin_token}}
Content-Type: application/json
```

**Path Variables:**

- `memberId`: The MongoDB ObjectId of the team member to update

**Request Body (JSON - partial update):**

```json
{
  "emName": "Michael Johnson Jr.",
  "position": "Senior Project Manager",
  "description": "Senior project manager with 8+ years experience in enterprise solutions",
  "linkedinUrl": "https://linkedin.com/in/michaeljohnsonjr",
  "isActive": true,
  "orderIndex": 1
}
```

**Request Body (JSON - status change only):**

```json
{
  "isActive": false
}
```

**Form-Data Request (for image update):**

```
emName: Updated Name
position: Updated Position
description: Updated description
linkedinUrl: https://linkedin.com/in/updatedprofile
isActive: true
orderIndex: 2
image: [Select new image file]
```

**Response (Success - 200):**

```json
{
  "message": "Team member updated successfully",
  "teamMember": {
    "_id": "64a1b2c3d4e5f67890123458",
    "emName": "Michael Johnson Jr.",
    "position": "Senior Project Manager",
    "description": "Senior project manager with 8+ years experience in enterprise solutions",
    "linkedinUrl": "https://linkedin.com/in/michaeljohnsonjr",
    "imagePath": "/uploads/team/michael-johnson-jr.jpg",
    "isActive": true,
    "orderIndex": 1,
    "createdAt": "2024-01-15T11:00:00.000Z",
    "updatedAt": "2024-01-15T12:00:00.000Z"
  }
}
```

**Response (Not Found - 404):**

```json
{
  "message": "Team member not found"
}
```

### 5. DELETE Team Member (Admin Protected)

**Endpoint:** `DELETE /api/team/{{memberId}}`

**Description:** Deletes a team member (soft delete by setting isActive to false)

**Headers:**

```
Authorization: Bearer {{your_admin_token}}
```

**Path Variables:**

- `memberId`: The MongoDB ObjectId of the team member to delete

**Response (Success - 200):**

```json
{
  "message": "Team member deleted successfully"
}
```

**Response (Not Found - 404):**

```json
{
  "message": "Team member not found"
}
```

## Field Validation Rules

### Required Fields

- **emName** (String): Team member's name - Required
- **position** (String): Job position/title - Required

### Optional Fields

- **description** (String): Bio/description of the team member
- **linkedinUrl** (String): LinkedIn profile URL
- **imagePath** (String): Path to uploaded image file
- **isActive** (Boolean): Whether the team member is currently active (default: true)
- **orderIndex** (Number): Display order index (default: 0)

### Validation Examples

**Valid Request:**

```json
{
  "emName": "John Smith",
  "position": "Developer",
  "description": "Software developer",
  "linkedinUrl": "https://linkedin.com/in/johnsmith",
  "isActive": true,
  "orderIndex": 1
}
```

**Invalid Request (missing required fields):**

```json
{
  "description": "Software developer"
}
```

_Response: 400 Bad Request with validation error_

## Error Responses

### Common Error Codes

**400 Bad Request**

- Missing required fields
- Invalid field formats
- Validation errors

**401 Unauthorized**

- Missing authentication token
- Invalid/expired token
- Insufficient permissions

**404 Not Found**

- Team member with specified ID doesn't exist

**500 Internal Server Error**

- Database connection issues
- Server-side processing errors

## Postman Collection Setup

### Environment Variables

Create a Postman environment with these variables:

- `baseUrl`: `http://localhost:5000` (or your API base URL)
- `adminToken`: Your JWT token (set after login)

### Request Examples

1. **Get All Team Members**

   - Method: GET
   - URL: `{{baseUrl}}/api/team`

2. **Get Team Member by ID**

   - Method: GET
   - URL: `{{baseUrl}}/api/team/64a1b2c3d4e5f67890123456`

3. **Create Team Member**

   - Method: POST
   - URL: `{{baseUrl}}/api/team`
   - Headers: `Authorization: Bearer {{adminToken}}`
   - Body: JSON with required fields

4. **Update Team Member**

   - Method: PUT
   - URL: `{{baseUrl}}/api/team/64a1b2c3d4e5f67890123456`
   - Headers: `Authorization: Bearer {{adminToken}}`
   - Body: JSON with fields to update

5. **Delete Team Member**
   - Method: DELETE
   - URL: `{{baseUrl}}/api/team/64a1b2c3d4e5f67890123456`
   - Headers: `Authorization: Bearer {{adminToken}}`

## Testing Tips

1. **Always authenticate first** - Get your admin token before making protected requests
2. **Use realistic data** - Test with actual names, positions, and URLs
3. **Test edge cases** - Try empty fields, invalid URLs, and special characters
4. **Check response codes** - Ensure you're getting the expected HTTP status codes
5. **Verify data persistence** - After POST/PUT, use GET to verify changes were saved
