# Exhibit Management System - Backend Service

## About This Project

This project is an AR guide system built for Narrow Gauge Railway Museum.

Traditional museum exhibit boards are static — visitors just read text passively, which isn't very engaging or immersive. The goal of this project is to let visitors use their phone or tablet to scan an AR Marker next to an exhibit, which then triggers AR content showing images and descriptions in a more interactive and visual way.

The backend has two main responsibilities:

- **Admin Panel**: Used by museum staff to add new exhibits or update existing ones (images and descriptions) at any time. Changes take effect immediately — no need to rebuild or redeploy the app.
- **REST API**: Used by the Unity client. When a visitor scans a Marker, the client fetches the corresponding exhibit data. The data is cached on the device, so if the same exhibit is scanned again, it loads from cache and only re-fetches if the server data has been updated. This cuts down on unnecessary network traffic.

This design ensures exhibit info is always shown quickly and that visitors always see the latest content.

Built with Node.js + Express + AdminJS + MongoDB. Images are stored on Cloudinary, and AR Marker recognition is handled by Vuforia.

---

## Architecture

The admin panel and API service run in the same Node.js process. The main reason is that they share the same database and third-party service configs, and keeping them together makes deployment simpler.

**Two modules:**

1. **AdminJS Admin Panel** — A web UI for admins to create, read, update, and delete exhibits, and upload images and AR Markers
2. **REST API** — Called by the Unity client, returns exhibit data in JSON format

---

## File Structure

```
web-app/
├── components/                    # AdminJS frontend components (React/JSX)
│   ├── core/                     # Base reusable components (used by other components)
│   │   ├── EditField.jsx         # Generic editable field
│   │   ├── ShowField.jsx         # Generic read-only field display
│   │   └── ShowImage.jsx         # Generic image display
│   │
│   ├── dashboard/
│   │   └── index.jsx             # Custom admin panel homepage
│   │
│   ├── edit/                     # Components used on edit pages
│   │   ├── title.jsx             # Exhibit title input
│   │   └── introduction.jsx      # Exhibit description textarea
│   │
│   ├── show/                     # Components used on show/detail pages
│   │   ├── title.jsx             # Display exhibit title
│   │   ├── introduction.jsx      # Display exhibit description
│   │   ├── updated-at.jsx        # Display last updated time
│   │   ├── images.jsx            # Display multiple images in a carousel
│   │   └── marker.jsx            # Display Marker image + Vuforia rating check button
│   │
│   └── upload/                   # Upload components
│       ├── image.jsx             # Multi-image upload (with preview, delete, and file size indicator)
│       └── marker.jsx            # Single AR Marker image upload (with preview)
│
├── server/                        # Server-side code
│   ├── server.mjs                # Main entry point
│   │
│   ├── config/                   # Config modules
│   │   ├── database.mjs          # MongoDB connection config
│   │   ├── cloudinary.mjs        # Cloudinary image storage config
│   │   └── vuforia.mjs           # Vuforia AR cloud recognition config
│   │
│   ├── models/                   # Data models (Mongoose Schema)
│   │   └── exhibitsModels.mjs    # Exhibit data model
│   │
│   ├── controllers/              # Controllers (API business logic)
│   │   └── exhibitsControllers.mjs  # Exhibit data API controller
│   │
│   ├── routes/                   # Route config
│   │   └── routes.mjs            # REST API routes (used by Unity client)
│   │
│   ├── utils/                    # Utility functions
│   │   ├── vuforiaAPI.mjs        # Vuforia API wrapper class
│   │   ├── cloudinaryHelper.mjs  # Cloudinary image deletion helper
│   │   └── mongoosePatches.mjs   # Fix for a bug in the AdminJS Mongoose adapter
│   │
│   └── admin/                    # AdminJS admin panel config
│       ├── index.mjs             # Main AdminJS config file
│       ├── components.mjs        # Component loader config
│       │
│       ├── resources/            # Resource config
│       │   └── exhibits.mjs      # Exhibit resource config (fields, display rules)
│       │
│       └── actions/              # Data operation hooks
│           ├── exhibitsNew.mjs   # Logic that runs when creating an exhibit
│           ├── exhibitsEdit.mjs  # Logic that runs when editing an exhibit
│           └── exhibitsDelete.mjs # Logic that runs when deleting an exhibit
│
├── .env                          # Environment variables
├── package.json                  # Project dependencies
└── readme.md                     # This file
```

---

## Module Breakdown

### `components/` — AdminJS Frontend Components

I wrote a set of custom React components for the AdminJS admin panel to replace the default field display and upload UI. They're split into five subfolders.

**`core/`** — Base components, not registered directly in AdminJS, but used by other components

| File | Description |
|------|-------------|
| `EditField.jsx` | Generic editable field supporting both `input` and `textarea`. Comes with two presets: `EditTitle` (green) and `EditIntroduction` (orange textarea) |
| `ShowField.jsx` | Generic read-only field display, supports both inline and block layout. Comes with three presets: `ShowTitle`, `ShowIntroduction`, `ShowUpdatedAt` |
| `ShowImage.jsx` | Image carousel component, exports `ShowImages`, used by `show/images.jsx` |

**`dashboard/`**

| File | Description |
|------|-------------|
| `index.jsx` | Custom admin homepage that shows the total number of exhibits and provides quick links to create an exhibit, manage the list, or log out |

**`edit/`** — Edit page components (used in the create/edit exhibit form)

| File | Description |
|------|-------------|
| `title.jsx` | Exhibit title input field |
| `introduction.jsx` | Exhibit description multi-line textarea |

**`show/`** — Show page components (used when viewing exhibit details)

| File | Description |
|------|-------------|
| `title.jsx` | Display exhibit title |
| `introduction.jsx` | Display exhibit description text |
| `updated-at.jsx` | Display last updated time |
| `images.jsx` | Display multiple exhibit images |
| `marker.jsx` | Display the Marker image and a button to check its Vuforia tracking rating (0–5) in real time |

**`upload/`** — Upload components (used in the create/edit exhibit form)

| File | Description |
|------|-------------|
| `image.jsx` | Multi-image upload with preview, ability to delete existing images, file size indicators, and a red warning for files over 10MB |
| `marker.jsx` | Single AR Marker image upload with instant preview on selection, and shows the current Marker when editing |

---

### `server/server.mjs` — Main Entry Point

The startup entry for the service. It runs the following steps in order:

1. Load environment variables
2. Connect to MongoDB, configure Cloudinary, initialize Vuforia
3. Create the Express app, mount AdminJS and API routes
4. Start the server and listen on port 5000

---

### `config/` — Third-Party Service Config

Each of the three third-party services has its own initialization file to keep things tidy.

| File | Description | Exports |
|------|-------------|---------|
| `database.mjs` | MongoDB connection | `connectDatabase(uri)` |
| `cloudinary.mjs` | Cloudinary image storage config | `configureCloudinary(config)`, `cloudinary` instance |
| `vuforia.mjs` | Vuforia AR cloud recognition init | `initializeVuforia(accessKey, secretKey)` |

---

### `models/exhibitsModels.mjs` — Exhibit Data Model

Defines the structure of exhibit data in MongoDB (Mongoose Schema):

| Field | Type | Description |
|-------|------|-------------|
| `title` | String | Exhibit name, must be unique |
| `introduction` | String | Exhibit description text |
| `images` | [String] | Array of Cloudinary URLs for exhibit images |
| `targetId` | String | Marker Target ID returned by Vuforia |
| `markerImageUrl` | String | Cloudinary URL for the AR Marker image |
| `createdAt` / `updatedAt` | Date | Timestamps automatically managed by Mongoose |

---

### `controllers/exhibitsControllers.mjs` — API Controller

Three controller functions, one for each API endpoint:

| Function | Description |
|----------|-------------|
| `getExhibit` | Returns the full exhibit data by `targetId` |
| `checkExhibit` | Returns only the `updatedAt` timestamp, used by the client to decide whether to refresh the cache |
| `getMarkerRating` | Queries Vuforia for the Marker's recognition quality rating |

---

### `routes/routes.mjs` — API Routes

| Route | Description |
|-------|-------------|
| `GET /get?targetId=xxx` | Get full exhibit data |
| `GET /check?targetId=xxx` | Check if exhibit data has been updated |
| `GET /marker-rating?targetId=xxx` | Get Marker recognition rating |

**Unity usage example (C#):**

The Unity client calls through an `APIManager` singleton. The `baseURL` is configured in the Inspector (defaults to `http://localhost:5000` for local development, changed to the Railway domain after deployment):

```csharp
// Usage example
APIManager.Instance.GetExhibitData(
    targetId: "abc123",
    onSuccess: (data) => { /* use data.title, data.introduction, etc. */ },
    onError:   (err)  => { Debug.LogError(err); }
);
```

`APIManager.cs` uses a Coroutine + `UnityWebRequest` internally:

```csharp
// GET /get?targetId=abc123  →  returns full exhibit data (ExhibitData JSON)
string url = $"{baseURL}/get?targetId=abc123";

using (UnityWebRequest request = UnityWebRequest.Get(url))
{
    request.timeout = 10;
    yield return request.SendWebRequest();

    if (request.result != UnityWebRequest.Result.Success)
    {
        Debug.LogError($"[APIManager] Request failed: {request.error}");
        yield break;
    }

    string json = request.downloadHandler.text;
    ExhibitData data = JsonUtility.FromJson<ExhibitData>(json);
}
```

---

### `utils/` — Utility Functions

| File | Description |
|------|-------------|
| `vuforiaAPI.mjs` | Wraps the Vuforia Web Services API, handles uploading and deleting Markers |
| `cloudinaryHelper.mjs` | Extracts image IDs from URLs and deletes images from Cloudinary |
| `mongoosePatches.mjs` | Fixes a crash in the AdminJS Mongoose adapter when handling array fields |

---

### `admin/` — AdminJS Admin Panel Config

- **`index.mjs`**: Creates the AdminJS instance, registers the Mongoose adapter, loads resource config
- **`components.mjs`**: Registers the custom React components I wrote
- **`resources/exhibits.mjs`**: Configures how exhibits appear on each admin page (list/edit/show), including field display rules and custom component bindings
- **`actions/`**: Three hook files that fire automatically when create/edit/delete operations are triggered in the admin panel, handling image and Marker uploads and deletions

| File | When it fires |
|------|---------------|
| `exhibitsNew.mjs` | When the create form is submitted |
| `exhibitsEdit.mjs` | When the save form is submitted |
| `exhibitsDelete.mjs` | When an exhibit is deleted (single or bulk) |

---

## Environment Variables

Before running, create a `.env` file in the project root:

```env
# MongoDB
MONGODB_URI=mongodb+srv://...

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Vuforia
VUFORIA_SERVER_ACCESS_KEY=your_access_key
VUFORIA_SERVER_SECRET_KEY=your_secret_key

# AdminJS login credentials
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_password

# Cookie signing secret (any random string)
ADMIN_COOKIE_SECRET=your_random_secret
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start the server
node server/server.mjs
```

Once running, you can access:
- **Admin panel**: http://localhost:5000/admin
- **API**: http://localhost:5000/get?targetId=xxx

---

## Data Flow

### Adding an Exhibit via Admin Panel

```
Fill in the form and upload images/Marker in AdminJS
    ↓
the action hook in exhibitsNew.mjs / exhibitsEdit.mjs runs
    ↓
Images are uploaded to Cloudinary, image URLs are returned
    ↓
Marker image is uploaded to Vuforia, targetId is returned
    ↓
URLs and targetId are saved to MongoDB
```

### Unity Client Fetching Exhibit Data

```
Unity scans an AR Marker and gets the targetId
    ↓
Sends an HTTP GET request to /get?targetId=xxx
    ↓
Server queries MongoDB and returns JSON data
    ↓
Unity parses the data, downloads images, and displays them
```

---

## API Reference

All endpoints use `GET` requests and require no authentication.

---

### GET `/get`

Returns the full data for an exhibit.

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `targetId` | string | Yes | Target ID returned by Vuforia |

**Request example**
```
GET /get?targetId=abc123def456
```

**Success response** `200 OK`
```json
{
  "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
  "title": "Narrow Gauge Train",
  "introduction": "This is a narrow gauge train from northern England...",
  "images": [
    "https://res.cloudinary.com/xxx/image/upload/v1/sample1.jpg",
    "https://res.cloudinary.com/xxx/image/upload/v1/sample2.jpg"
  ],
  "targetId": "abc123def456",
  "markerImageUrl": "https://res.cloudinary.com/xxx/image/upload/v1/marker.jpg",
  "createdAt": "2024-01-01T00:00:00.000Z", // when the exhibit was first added
  "updatedAt": "2024-06-01T12:00:00.000Z"  // when it was last modified; Unity uses this to check if cache needs updating
}
```

**If exhibit doesn't exist** `200 OK`
```json
{}
```

---

### GET `/check`

Returns only the `updatedAt` timestamp for an exhibit, to support client-side caching.

When a visitor scans an exhibit for the first time, the client fetches the full data via `/get` and saves it to the device. On subsequent scans of the same exhibit, it calls `/check` first to compare timestamps — if the timestamp matches the cached version, it uses the cache; if the server has newer data, it re-fetches via `/get`. This avoids sending the full image URLs and text every single scan.

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `targetId` | string | Yes | Target ID returned by Vuforia |

**Success response** `200 OK`
```json
{
  "updatedAt": "2024-06-01T12:00:00.000Z"
}
```

**If exhibit doesn't exist** `404 Not Found`
```json
{
  "updatedAt": ""
}
```

---

### GET `/marker-rating`

Queries Vuforia for the tracking rating (0–5) of a given Marker. A higher rating means more stable recognition. I use this endpoint in the admin panel to show each exhibit Marker's tracking rating.

**Parameters**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `targetId` | string | Yes | Target ID returned by Vuforia |

**Success response** `200 OK`
```json
{
  "status": "success",
  "trackingRating": 4,
  "name": "Narrow Gauge Train"
}
```

**Error responses**

| Status | Description |
|--------|-------------|
| `400` | `targetId` not provided |
| `404` | Target not found in Vuforia |
| `500` | Vuforia service request failed |

---

## Deployment (Railway)

I deployed this service on Railway, with automatic deployments triggered from the GitHub repository.

### First-Time Deployment

1. Push the code to a GitHub repository
2. Go to [Railway](https://railway.app), create a new project, choose **Deploy from GitHub repo**, and connect the repository
3. Railway will automatically detect `package.json` and run `npm start`
4. Go to the project's **Variables** page and add all the environment variables listed above
5. Once added, click **Deploy**. Railway will assign a domain when deployment is complete.

### Updating After Deployment

Push new commits to GitHub and Railway will automatically detect the changes and redeploy.

### Deployed URLs

- **Admin panel**: `https://web-app-production-a5fe.up.railway.app/admin`
- **API**: `https://web-app-production-a5fe.up.railway.app/get?targetId=xxx`

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Backend framework | Express.js |
| Database | MongoDB + Mongoose |
| Admin panel | AdminJS |
| Image storage | Cloudinary |
| AR recognition | Vuforia Web Services |
| Admin UI components | React (JSX) |
| Deployment | Railway |
