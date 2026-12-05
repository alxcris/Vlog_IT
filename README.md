![Vlog IT Preview](./frontend/public/vlog-it.png)

### Vlog_IT

---

**Vlog_IT** is a Full-Stack Web Application where users can post images and vlogs about anything they find worth posting, and other users can like their posts. Vlog_IT was built using **React**, **NodeJS** & **Express**, and **MongoDB** for the Database.

## Features (Tasks & Bonuses Completed)

---

- **User Authentication:**
  - **User Registration:** Create a new account using a full name, email, phone number, and password with validation
  - **User Login:** Authenticate with email and password, generating a JWT token and saving user details in `localStorage` so sessions persist across page refreshes
  - **Stateful Navbar & Routing:** Displays `Login` and `Register` when logged out, or `Vlogs`, `Profile`, and `Logout` when logged in, using React Router DOM
- **Profile & Vlog Management:**
  - **User Profile:** View account details, subscriber/like count, edit profile info (`Full Name` and `telephone`), and filter your own vlogs by tags
  - **Create Vlog:** Post new vlogs via modal with title, description, tags, video URLs, and image upload from PC
  - **Edit & Delete Vlogs (Bonus):** Edit your own vlogs or delete your own posts from the profile page
- **Authorization & Admin Rights (Bonus):**
  - **Protected Routes & Ownership:** Middleware verifies JWT tokens (`verifyToken`) and checks post ownership before allowing edits or deletions
  - **Admin Role:** Users with `role: "admin"` can delete any vlog post in the application
- **Feed, Likes & Filtering:**
  - **Like / Unlike System:** Toggle likes on vlogs with persistent storage in MongoDB (`likes` array), visual state toggle, and live like counter updates
  - **Leaderboard (`MOST LIKED`):** Displays the top 3 vlogs sorted descending by number of likes
  - **Tag Filtering & Search:** Search vlogs by title, open the `Filters` menu to search and pick tags using OR logic (matching posts that contain at least one selected tag), clear active filters, and view post details/view counts

## How I've Approached the Code

---

- **Authentication & `localStorage`:** During login (`POST /login`), passwords are verified with `bcrypt.compare` and a JWT token is signed. On the frontend, `token` and `user` are stored in `localStorage` and sent in the `Authorization: Bearer <token>` header for protected endpoints (`/profile`, `/vlogs`, `/vlogs/:id/like`).
- **Video & Image Upload from PC:** Using a hidden `<input type="file" />` wrapped in a styled `<label>` alongside drag-and-drop, videos are sent via `FormData` and handled on the backend by **Multer** (`upload.single("video")`), which saves the video file in `backend/uploads/` (served statically via `express.static("uploads")`) and stores its path in `videoUrl`. Images are converted in the browser with `FileReader.readAsDataURL()` to Base64 strings and saved in `image`. When opening a vlog in `Vlogs.jsx`, it renders a `<video controls>` player if `videoUrl` exists, or falls back to the thumbnail image.
- **Likes, Leaderboard & OR Filtering:** Each vlog stores an array of user IDs in `likes`. Pressing the like button (`POST /vlogs/:id/like`) adds or removes the current user's ID and refreshes the top 3 list (`GET /vlogs/top`). Filtering (`GET /vlogs?tags=...`) checks if a vlog contains at least one of the selected tags (`OR` logic).
- **Authorization:** The `verifyToken` middleware decodes the JWT and attaches `req.user` (`id` and `role`). Edit/delete routes verify `vlog.author.toString() === req.user.id`, while deletion also permits `req.user.role === "admin"`.

## Tech Stack

---

- **Frontend:** React, HTML, Vite, CSS
- **Backend:** Node.js, Express.js, MongoDB

## Running the Application

---

### Prerequisites

- Node.js & npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/alxcris/Vlog_IT
cd Vlog_IT
```

After cloning the Repository, open 2 terminals (one for the Backend and one for the Frontend).

### 2. Backend Setup

To install dependencies and start the Backend, run these commands in the first terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder with the following variables:

```env
MONGO_URL=your_mongodb_connection_string
PORT=6969
JWT_SECRET=your_jwt_secret_key
```

Then start the server:

```bash
node server.js
```

Wait a bit for the Backend to start, and after you see the message `"Server Runs!"`, move to the second terminal.

### 3. Frontend Setup

To install dependencies and start the Frontend, run these commands in the second terminal:

```bash
cd frontend
npm install
npm run dev
```

And the Frontend will open at the shown LocalHost Link (`http://localhost:5173`).

## What I've Learned Over the 3 Weeks

---

- I have learned a bit about NodeJS and Express since I have never used them before for a Backend.
- I have learned how to implement the LogIn/SignUp logic and how the encryption works.
- I have learned more HTML and CSS tags, also including file structure and how they can colide.
- I have learned even more about how REST works since I had knowledge about it already.
- I have learned how to adapt to new technologies since as I've said, I've never used Node before, and since the deadline was approaching
I had to learn how to adapt and be able to learn and read as much stuff as I can to finish the Website.