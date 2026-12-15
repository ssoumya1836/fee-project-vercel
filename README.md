# fee-project-
# NEXUS – Unified Campus Event & Experience Platform

NEXUS is a unified campus platform designed to enhance the student experience by bringing campus events, clubs, hotel bookings, ticket reservations, and personalized scheduling into one place.

The platform provides an integrated environment where students can discover events, explore campus activities, manage their schedules, and access related services.

---

## 📁 Project Structure

```text
fee-project/
│
├── Backend/
│   ├── lib/                  # External Java libraries
│   ├── sql/                  # Database SQL scripts
│   └── src/
│       └── main/
│           └── java/
│               └── com/nexus/
│                   ├── dao/         # Data Access Objects
│                   ├── db/          # Database connectivity
│                   ├── model/       # Java data models
│                   ├── sync/        # Data synchronization
│                   ├── util/        # Utility classes
│                   └── NexusJdbcServer.java
│   ├── run-backend.bat
│   ├── run-backend.ps1
│   └── sources.txt
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## 🚀 Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- React Router
- Zustand
- Supabase JavaScript Client
- Lucide React

### Backend
- Java
- JDBC (Java Database Connectivity)
- MySQL
- MySQL Connector/J

### Database & Synchronization
- MySQL
- SQL
- Supabase integration and synchronization

---

## ✨ Key Features

- **User Authentication:** User registration and login functionality.
- **Campus Events:** Discover and explore campus events.
- **Club Management:** Explore clubs and their activities.
- **Event Details:** View detailed event information.
- **Ticket Booking:** Book tickets for available events.
- **Hotel Booking:** Explore hotels and manage bookings.
- **Personalized Scheduling:** Save events and organize personal schedules.
- **Event Notes:** Maintain notes related to scheduled events.
- **Weather Information:** Access weather information through event-related widgets.
- **Responsive Interface:** User-friendly frontend experience.

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ssoumya1836/fee-project-.git
cd fee-project
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
```

Make sure Java is installed and configured.

Configure your MySQL database connection in:

```text
src/main/java/com/nexus/db/DBConnection.java
```

Set up the database using the SQL scripts available in:

```text
Backend/sql/
```

Ensure the MySQL Connector/J library is available in the backend library directory.

#### Run the Backend

On Windows, use the provided startup scripts:

```bash
run-backend.bat
```

Alternatively, use:

```powershell
.\run-backend.ps1
```

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

---

## 🗄️ Database Configuration

NEXUS uses MySQL with JDBC for backend database connectivity.

Database-related files are maintained in:

```text
Backend/sql/
```

The backend includes database connection and initialization utilities.

Configure your local database credentials before running the backend.

Supabase-related integration and synchronization files are also included in the project.

**Note:** Never commit database passwords, API keys, or other sensitive credentials to GitHub.

---

## 📂 Main Application Modules

| Module | Description |
|---|---|
| Authentication | User registration and login |
| Events | Campus event discovery and details |
| Clubs | Club information and activities |
| Hotels | Hotel discovery and booking |
| Tickets | Event ticket booking |
| My Schedule | Saved events and personal scheduling |
| Event Notes | Notes for scheduled events |

---

## 👥 Project Organization

The repository maintains two independent application directories:

- **Frontend:** Handles the user interface and client-side functionality.
- **Backend:** Handles Java-based server functionality, database connectivity, and data operations.

This separation supports modular development, easier maintenance, and independent testing.

---

## 🔒 Security

- Keep database credentials private.
- Do not upload `.env` files or other secret configuration files.
- Validate user input before processing database operations.
- Use secure password-handling practices.

---

## 📌 Future Enhancements

- Additional campus engagement features.
- Improved event recommendation capabilities.
- Enhanced booking and scheduling functionality.
- Further database synchronization improvements.
- Additional performance and security improvements.

---

**NEXUS – Bringing Campus Experiences Together.**
