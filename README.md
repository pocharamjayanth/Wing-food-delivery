<div align="center">

# 🪽 Wing

### Neighbourhood kitchens, delivered steaming hot.

A full-stack food delivery platform with restaurant discovery, a live cart, checkout, real-time order tracking and a kitchen admin dashboard, built on the **MERN** stack.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://wing-food-delivery.onrender.com/)
[![Demo Video](https://img.shields.io/badge/Demo_Video-Watch-1F1F1F?"C:\Users\Admin\OneDrive\Videos\Screen Recordings\Screen Recording 2026-12-18 172235.mp4")](docs/demo.mp4)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)

<a href="docs/demo.mp4"><img src="docs/discover.png" alt="Wing: restaurant discovery" width="850"></a>

</div>

---

## 📑 Contents

1. [Project name and description](#1-project-name-and-description)
2. [Features and functionality](#2-features-and-functionality)
3. [Technologies used](#3-technologies-used)
4. [Application architecture](#4-application-architecture)
5. [Setup and installation](#5-setup-and-installation)
6. [Running the application](#6-running-the-application)
7. [Screenshots and demo](#7-screenshots-and-demo)
8. [AI development experience (Code0)](#8-ai-development-experience-code0)
9. [Specific tasks where I used Code0](#9-specific-tasks-where-i-used-code0)
10. [Testing, known limitations and roadmap](#10-testing-known-limitations-and-roadmap)

---

## 1. Project name and description

**Wing** is a food delivery app for neighbourhood kitchens (the demo is set in Indiranagar, Bengaluru).

**The problem:** ordering food means switching between finding a restaurant, reading menus, managing a cart, paying and then waiting without knowing what is happening. Restaurants, in turn, need a simple way to see and move orders along.

**The solution:** Wing puts the whole journey in one flow, from sign-up to a delivered order, and gives kitchens a dashboard to run the queue.

| | |
|---|---|
| **Live demo** | https://wing-food-delivery.onrender.com/ |
| **Repository** | https://github.com/pocharamjayanth/Wing-food-delivery |
| **Demo video** | [`docs/demo.mp4`](docs/demo.mp4) |
| **Author** | Jayanth Pocharam |

---

## 2. Features and functionality

### 👤 Customer
- **Sign up and sign in** with a branded auth screen.
- **Discover restaurants** by search, cuisine chips (North Indian, South Indian, Biryani, Andhra, Sweets & Chai), a *Pure Veg* toggle and sorting.
- **Browse menus** by category with prices, veg/non-veg markers and customer reviews.
- **Smart cart** with quantity steppers, subtotal, delivery fee and a live total.
- **Checkout** with delivery address, phone number, drop-off instructions and a choice of **UPI**, **card** or **cash on delivery**.
- **Live order tracking** through *Placed → Preparing → Out for delivery → Delivered*, with an estimated arrival time.
- **Order history** that persists between visits.

### 🍳 Kitchen admin
- **Order dashboard** with active orders, today's revenue and average prep time.
- **Status filters** and one-click actions (*Mark Preparing*, *Mark Out for Delivery*, *Mark Delivered*).
- Status changes show up instantly in the customer's tracking view.

### 🔌 REST API (Express + MongoDB)
- Register and log in with **bcrypt**-hashed passwords and **JWT**.
- List and search restaurants, and fetch a single restaurant with its menu.
- Create and list orders with validation, 5% GST and delivery fee calculated on the server.

---

## 3. Technologies used

| Layer | Technology | Why |
|---|---|---|
| Frontend | **React 19**, **Vite** | fast dev server and builds, component-based UI |
| Styling | **Tailwind CSS** | consistent design system without custom CSS sprawl |
| Backend | **Node.js**, **Express 5** | lightweight, familiar REST API layer |
| Database | **MongoDB** + **Mongoose** | flexible documents for restaurants with nested menus, schema validation |
| Auth | **bcryptjs**, **JSON Web Tokens** | secure password storage and stateless sessions |
| Deployment | **Render** | simple hosting for the live demo |
| AI tooling | **Code0** (VS Code extension) | debugging, review and deployment prep |

---

## 4. Application architecture

```mermaid
flowchart LR
  U((Customer / Kitchen)) --> FE["React + Vite app<br/>App.jsx, AuthPage, Checkout, Admin"]
  FE --> CTX["Cart and order state<br/>AppContext + localStorage"]
  FE --> MOCK["Sample restaurant data<br/>mockData.js"]
  FE -.-> API["API client<br/>api.js"]
  API -.-> SRV["Express server<br/>server.js"]
  SRV --> AUTH["/api/auth"]
  SRV --> REST["/api/restaurants"]
  SRV --> ORD["/api/orders"]
  AUTH --> MODELS["Mongoose models<br/>User, Restaurant, Order, Review"]
  REST --> MODELS
  ORD --> MODELS
  MODELS --> DB[("MongoDB")]
```

*Solid lines are active in the deployed UI today. Dotted lines are the REST API that is built and tested on the backend and is the next step to wire into the UI.*

### Folder structure

```
Wing-food-delivery/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── models/               # User, Restaurant, Order, Review schemas
│   ├── routes/               # auth.js, restaurants.js, orders.js
│   ├── seed.js               # loads sample restaurants and menus
│   └── server.js             # Express app, CORS, route mounting
├── frontend/
│   └── src/
│       ├── App.jsx           # main screens and state
│       ├── api.js            # API client
│       ├── pages/AuthPage.jsx
│       ├── context/AppContext.jsx
│       └── data/mockData.js  # sample restaurants and orders
└── docs/                     # screenshots and demo video
```

### API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/restaurants?search=&vegOnly=` | List and search restaurants |
| GET | `/api/restaurants/:slug` | Restaurant with full menu |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders` | List orders |

---

## 5. Setup and installation

**Prerequisites:** Node.js (current LTS), npm, and a MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas)).

```bash
# 1. Clone the repository
git clone https://github.com/pocharamjayanth/Wing-food-delivery.git
cd Wing-food-delivery

# 2. Install backend dependencies
cd backend && npm install

# 3. Install frontend dependencies
cd ../frontend && npm install
```

### Environment variables

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/wing
JWT_SECRET=replace-with-a-long-random-string
CLIENT_URL=http://localhost:5173
```

| Variable | Description |
|---|---|
| `PORT` | Port for the API (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `CLIENT_URL` | Frontend origin allowed by CORS |

Load the sample restaurants and menus:

```bash
cd backend
node seed.js
```

---

## 6. Running the application

Open **two terminals**.

```bash
# Terminal 1: API on http://localhost:5000
cd backend
npm run dev
```

```bash
# Terminal 2: frontend on http://localhost:5173
cd frontend
npm run dev
```

Then open **http://localhost:5173**. Or try the hosted version: **https://wing-food-delivery.onrender.com/**

Production build of the frontend:

```bash
cd frontend
npm run build      # outputs to frontend/dist
```

---

## 7. Screenshots and demo

### 🎬 Demo video

> [**▶ Watch the full walkthrough (`docs/demo.mp4`)**](docs/demo.mp4): sign-up, discovery, cart, checkout, order tracking and the kitchen dashboard in about 75 seconds.

### Customer journey

| Create an account | Discover restaurants |
|:---:|:---:|
| <img src="docs/signup.png" alt="Sign up screen" width="420"> | <img src="docs/discover.png" alt="Restaurant discovery" width="420"> |

| Menu and cart | Checkout and payment |
|:---:|:---:|
| <img src="docs/menu-cart.png" alt="Menu and cart" width="420"> | <img src="docs/checkout.png" alt="Checkout" width="420"> |

| Live order tracking | Kitchen admin dashboard |
|:---:|:---:|
| <img src="docs/tracking.png" alt="Order tracking" width="420"> | <img src="docs/admin.png" alt="Admin dashboard" width="420"> |

---

## 8. AI development experience (Code0)

I used the **Code0 VS Code extension** as a pair-programming assistant throughout the build, and it helped me a lot. It was most useful for understanding errors quickly, reviewing code I had written and preparing the project for deployment.

**How I worked with it**

1. **Describe, then inspect.** I gave Code0 the exact error or the file in question and asked it to explain what was happening.
2. **Read every suggestion.** I never pasted a change I could not explain.
3. **Verify independently.** I confirmed each change myself with the Vite build, the browser, the API and the deployed site.
4. **Keep what I understand.** Anything Code0 suggested that I could not justify was discarded.

The biggest benefits were speed (build errors went from minutes to seconds) and learning (reviews made me notice error-handling and configuration details I would otherwise have missed).

---

## 9. Specific tasks where I used Code0

### Task 1: Fixing a build-breaking duplicate import
| | |
|---|---|
| **How Code0 helped** | Explained the Vite error `Identifier 'useState' has already been declared` and pointed to the repeated React import in `frontend/src/App.jsx`. |
| **What I verified** | Opened `App.jsx`, removed the duplicate import myself and watched the Vite terminal recompile with zero errors. |
| **Outcome** | The frontend builds and runs again. |

### Task 2: Preparing the repository for deployment
| | |
|---|---|
| **How Code0 helped** | Reviewed the project for deployment: build command, publish directory and `.gitignore` entries. |
| **What I verified** | Ran `npm run build` locally, confirmed that `dist/` was generated and that `.env` and `node_modules` are not tracked by Git. |
| **Outcome** | The app is deployed publicly on Render. |

### Task 3: Reviewing Express error handling
| | |
|---|---|
| **How Code0 helped** | Reviewed `server.js` and the route files for missing validation and unhandled errors. |
| **What I verified** | Called the endpoints myself with valid and invalid input and checked the status codes and JSON responses. |
| **Outcome** | A clearer list of validation gaps, documented below in the known limitations. |

---

## 10. Testing, known limitations and roadmap

### What I tested
- ✅ Full customer flow in the browser: sign up → discover → add to cart → checkout → track → history.
- ✅ Kitchen dashboard status changes reflected in order tracking.
- ✅ Production build (`npm run build`) and the live deployment.
- ✅ API endpoints called directly with valid and invalid input.

### Known limitations
- The web UI currently runs on sample data with `localStorage`; it is **not yet connected** to the REST API.
- `GET /api/orders` is not restricted to the logged-in user, and orders are not yet tied to the authenticated user.
- The order endpoint trusts item prices sent by the client; they should be read from the database.
- There are no endpoints yet for reviews or order status updates.
- There are no automated tests yet.

### Roadmap
- [ ] Connect the React app to the API (restaurants, auth, orders)
- [ ] Protect order routes with JWT middleware
- [ ] Calculate prices server-side from the database
- [ ] Add status-update and review endpoints
- [ ] Add Jest and Supertest API tests

---

<div align="center">

**Built by [Jayanth Pocharam](https://github.com/pocharamjayanth)**
B.Tech CSE (AI & ML), GITAM University, Hyderabad

</div>
