# 🎓 Campus Event & Workshop Hub

**Discover. Participate. Connect.**

Campus Event & Workshop Hub is a responsive web application designed to bring all campus events and workshops together in one place. It allows students to explore upcoming activities, book tickets, save their favorite events, and access their tickets easily.

The platform also provides an administration interface where organizers can manage events, monitor venue capacity, and check in attendees.

---

## 📌 Project Overview

The main goal of this project is to simplify event management within the university by providing a centralized platform for students and organizers.

### 🎯 Objectives
- Discover all upcoming campus events and workshops.
- Browse events through a calendar or list view.
- Book tickets quickly and easily.
- Save favorite events for later.
- Allow organizers to manage events and attendees.
- Track ticket bookings and venue capacity.

---

## ✨ Features

### 👥 Visitor
- Browse the landing page.
- Explore the events calendar.
- View event details.
- Search and filter events.
- Register or log in.

### 🎓 Student (Logged-in User)
- Book tickets for available events.
- View upcoming and past tickets.
- Save and remove favorite events.
- Display tickets at the event entrance.
- Cancel a booking before the event starts.

### 🔐 Admin (Organizer)
- Create and edit events.
- Manage event information and available seats.
- View and search attendee lists.
- Validate tickets and check in attendees.
- Monitor venue capacity and booking statistics.

---

## 🛠️ Technologies Used

The project uses frontend technologies to build an interactive and responsive user interface.

- HTML5
- CSS3
- JavaScript
- JSON for local demo data

**Note:** React is an optional alternative depending on the development track chosen by the team.

---

## 📱 Responsive Design

The application is designed to work on different screen sizes:

- **360px:** Mobile phones.
- **768px:** Tablets.
- **1280px:** Desktop and laptops.

The interface follows a mobile-first approach to ensure a smooth user experience.

---

## 🎨 Design Guidelines

The application follows the ITC visual identity.

| Element | Color |
|---|---|
| Primary Red | `#C8161D` |
| Dark Red | `#8E1015` |
| Main Text | `#161B22` |
| Secondary Text | `#4A4F57` |
| Background | `#F2F2F3` |

Typography: Arial or Inter.

---

## 📂 Project Structure

The project structure depends on the selected development track.

For the HTML, CSS and JavaScript track:

```text
Campus-Event-Workshop-Hub/
│
├── index.html
├── pages/
│   ├── events.html
│   ├── event-details.html
│   ├── login.html
│   ├── my-tickets.html
│   ├── saved-events.html
│   ├── admin-events.html
│   ├── check-in.html
│   └── venues.html
│
├── css/
│   ├── style.css
│   └── theme.css
│
├── js/
│   ├── data.js
│   ├── auth.js
│   └── ...
│
├── data/
│   ├── events.json
│   ├── users.json
│   ├── tickets.json
│   └── venues.json
│
└── README.md
```

---

## ⚙️ Business Rules

The application follows these main rules:

1. Each student can book only one ticket per event.
2. Tickets cannot be booked when no seats are available.
3. The number of event seats cannot exceed the venue capacity.
4. Students can cancel tickets before the event starts.
5. Past events remain visible, but ticket booking is closed.
6. A ticket cannot be checked in more than once.

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Open the project

```bash
cd Campus-Event-Workshop-Hub
```

### 3. Run the application

Open `index.html` in your browser.

You can also use the **Live Server** extension in Visual Studio Code for a better development experience.

---

## 🔑 Demo Accounts

The application uses simulated authentication with local demo data.

| Role | Email | Password |
|---|---|---|
| Student | student@example.com | student123 |
| Admin | admin@example.com | admin123 |

*These are example credentials. Replace them with the actual demo accounts configured in the project.*

---

## 👩‍💻 Team Members

**Squad 2 – ITC Frontend Team**

| Member | Role / Contribution |
|---|---|
| [Member 1] | [Contribution] |
| [Member 2] | [Contribution] |
| [Member 3] | [Contribution] |
| [Member 4] | [Contribution] |
| [Member 5] | [Contribution] |

---

## 🌐 Live Demo

[Add your deployed website link here]

## 📸 Screenshots

Add screenshots of the main application pages here:

- Landing Page
- Events Calendar
- Event Details
- Login / Register
- My Tickets
- Saved Events
- Admin Dashboard
- Attendees Check-in
- Venue Capacity

---

## 📌 Project Scope

This is a **frontend-only academic project**.

- Data is provided through local JSON files.
- Changes are stored in the browser.
- Authentication is simulated.
- No backend server or database is required.
- Online payments, live chat, and real notifications are not included.

---

## 📅 Project Information

- **Project:** Campus Event & Workshop Hub
- **Squad:** 2
- **Organization:** ITC
- **Team:** Frontend Development
- **Version:** 1.0
- **Date:** December 2026

---

**BUILD. LEARN. CREATE. INSPIRE.** ❤️
