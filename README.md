# CampusFlow — Intelligent Campus Scheduling & Optimization Platform

<p align="center">
  <strong>Automating Academic Scheduling Through Constraint Optimization and AI</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%2019-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/Backend-Node.js-green?style=flat-square" />
  <img src="https://img.shields.io/badge/Scheduling-Google%20OR--Tools-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/Database-PostgreSQL-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/AI-LangChain%20%7C%20LLM-purple?style=flat-square" />
</p>

---

## Overview

**CampusFlow** is an intelligent campus scheduling and resource optimization platform designed to automate complex university scheduling operations.

Traditional timetable management involves manually assigning faculty members, classrooms, student groups, courses, and time slots while ensuring that no scheduling conflicts occur. As the number of academic sessions and resource constraints increases, manual scheduling becomes inefficient and difficult to maintain.

CampusFlow addresses this problem using **Constraint Programming and Operations Research**, powered by Google OR-Tools CP-SAT.

The platform provides automated academic timetable generation, examination scheduling, event booking management, and dynamic rescheduling while considering faculty availability, classroom capacity, student-group conflicts, room requirements, and scheduling preferences.

It also integrates an AI-powered campus assistant to help users interact with campus scheduling information through natural-language queries.

## Key Features

### 1. Intelligent Academic Timetable Generation

- Automatically generates academic timetables using Google OR-Tools CP-SAT.
- Assigns courses to available faculty members, classrooms, and time slots.
- Prevents faculty scheduling conflicts.
- Prevents overlapping sessions for student groups.
- Considers classroom capacity and room requirements.
- Supports faculty availability and fixed scheduling constraints.
- Optimizes timetable quality using soft constraints and penalty-based objectives.

### 2. Examination Scheduling

- Generates examination schedules independently of regular academic timetables.
- Assigns examinations to suitable dates and time slots.
- Supports multi-room allocation for examinations.
- Considers student-group conflicts.
- Ensures room capacity requirements are satisfied.
- Minimizes unnecessary classroom allocation.

### 3. Dynamic Timetable Rescheduling

Handles unexpected scheduling disruptions such as:

- Faculty unavailability.
- Classroom maintenance.
- Scheduling conflicts.
- Changes in existing academic sessions.

The rescheduling engine uses optimization penalties to minimize unnecessary changes to existing timetable assignments.

### 4. Event and Room Booking Management

- Manages campus event booking requests.
- Supports room and resource requirements.
- Considers room capacity and availability.
- Supports booking priorities and scheduling requirements.

### 5. Role-Based Dashboards

Provides dedicated interfaces for different campus stakeholders:

| Role | Responsibilities |
|---|---|
| Admin | Manage campus resources and scheduling operations |
| Faculty | View academic timetables and relevant information |
| Coordinator | Manage academic scheduling activities |
| Club Representative | Submit and manage event booking requests |

### 6. AI-Powered Campus Assistant

Integrates an LLM-powered assistant using the Groq API.

Capabilities include:

- Natural-language interaction with campus information.
- Retrieving relevant timetable and faculty information.
- Answering room availability-related questions.
- Providing contextual responses using campus data.
- Deterministic fallback responses for supported queries when the LLM is unavailable.

---

## System Architecture

CampusFlow follows a modular architecture consisting of a frontend application, Node.js backend, Python scheduling service, and PostgreSQL database.

```text
                  CAMPUSFLOW PLATFORM
                           |
                           |
                  React Frontend
                     (Vite)
                           |
                           |
                 Node.js / Express
                     Backend
                           |
              +------------+------------+
              |            |            |
              |            |            |
          REST APIs    AI Assistant   Database
              |         (Groq LLM)   (PostgreSQL)
              |
              |
       Python FastAPI Service
              |
       Google OR-Tools CP-SAT
              |
       +------+-------+-------+
       |              |       |
   Timetable       Exam   Rescheduling
    Solver        Solver     Solver
       |              |       |
       +--------------+-------+
                      |
              Optimized Schedule
```

### Architecture Components

**Frontend**

React provides the user interface for managing academic resources, viewing schedules, interacting with the campus assistant, and accessing role-specific dashboards.

**Backend**

Node.js and Express handle authentication, authorization, REST APIs, business logic, and communication with the scheduling service.

**Scheduling Microservice**

Python and FastAPI provide an independent scheduling engine using Google OR-Tools. Different optimization modules handle academic timetables, examinations, and rescheduling.

**Database**

PostgreSQL stores structured campus information, including faculty, rooms, courses, student groups, sessions, examinations, bookings, and schedules.

Prisma ORM manages database access and relational data operations.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Scheduling Engine | Python, FastAPI |
| Optimization | Google OR-Tools CP-SAT |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Validation | Zod, Pydantic |
| AI Integration | Groq API, Llama 3.3 |
| Deployment | Render |

---

## Optimization Engine

The core of CampusFlow is its constraint-based optimization engine.

Instead of assigning timetable slots through simple conditional logic, the system models scheduling as a Constraint Satisfaction and Optimization Problem.

### Constraint Programming

Each academic session must be assigned a valid combination of:

- Day
- Time slot
- Faculty member
- Classroom

The CP-SAT solver explores possible assignments while respecting hard constraints and minimizing soft constraint penalties.

### Hard Constraints

Hard constraints must always be satisfied in a valid schedule.

Examples include:

1. A faculty member cannot teach two sessions simultaneously.
2. A classroom cannot host multiple sessions at the same time.
3. A student group cannot attend overlapping sessions.
4. Classroom capacity must satisfy student requirements.
5. Room types must match course requirements.
6. Faculty availability must be respected.
7. Fixed scheduling assignments must remain unchanged.
8. Lab duration and placement requirements must be satisfied.

### Soft Constraints

Soft constraints represent scheduling preferences that the optimizer attempts to satisfy.

Examples include:

- Avoiding undesirable late-day sessions.
- Improving classroom utilization.
- Reducing unnecessary changes during rescheduling.
- Improving overall timetable quality.

### Separate Optimization Modules

| Module | Responsibility |
|---|---|
| `timetable_solver.py` | Academic timetable generation |
| `exam_solver.py` | Examination scheduling and room allocation |
| `reschedule_solver.py` | Timetable recovery after disruptions |

This modular design allows each scheduling problem to be modeled and optimized independently.

---

## Project Structure

```text
CampusScheduling/
│
├── Backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── package.json
│   └── server.js
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── hooks/
│   │   └── App.jsx
│   └── package.json
│
├── scheduler/
│   ├── app/
│   │   ├── solvers/
│   │   │   ├── timetable_solver.py
│   │   │   ├── exam_solver.py
│   │   │   └── reschedule_solver.py
│   │   ├── main.py
│   │   └── ...
│   └── requirements.txt
│
├── CrunchWeek_StarterPack/
│
├── exports/
│
├── render.yaml
└── README.md
```

*Note: Adjust the directory names above if your latest repository structure differs.*

---

## Dataset and Scheduling Scale

The project was developed around a hackathon-provided campus scheduling dataset.

| Resource | Dataset Size |
|---|---:|
| Classrooms | 27 |
| Faculty Members | 40 |
| Student Groups | 14 |
| Courses | 62 |
| Teaching Sessions | 189 |
| Weekly Teaching Hours | 243 |
| Event Booking Requests | 25 |
| Mid-Semester Examinations | 41 |

These values represent the supplied scheduling dataset and demonstrate the scale of the optimization problem.

---

## Getting Started

Follow the instructions below to set up the project locally.

### Prerequisites

Install the following:

- Node.js
- npm
- Python 3.10+
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ANSHUMAN-JYOTIRANJAN/CampusScheduling.git

cd CampusScheduling
```

### 2. Configure the Backend

```bash
cd Backend

npm install
```

Create a `.env` file using the environment variables required by the backend.

Example configuration:

```env
PORT=5000

DATABASE_URL="postgresql://username:password@localhost:5432/campusflow"

JWT_SECRET=your_secret_key

GROQ_API_KEY=your_groq_api_key
```

Make sure the variable names match the actual configuration in your backend.

### 3. Configure the Database

After creating your PostgreSQL database, configure the Prisma connection.

```bash
npx prisma generate

npx prisma migrate deploy
```

If you are setting up a fresh development database and your project uses Prisma migrations, follow your existing migration workflow.

### 4. Start the Backend

```bash
npm run dev
```

Use the actual development script defined in `Backend/package.json`.

### 5. Configure the Python Scheduling Service

Open a separate terminal.

```bash
cd scheduler
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Linux / macOS:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI service using the actual application entry point:

```bash
uvicorn app.main:app --reload
```

The scheduler API documentation should be accessible at:

```text
http://localhost:8000/docs
```

### 6. Start the Frontend

Open another terminal.

```bash
cd Frontend

npm install

npm run dev
```

Open the local Vite URL displayed in your terminal.

---

## Environment Variables

Never commit API keys, passwords, JWT secrets, or database credentials to GitHub.

Create separate environment files for the backend, frontend, and scheduler as required.

Use `.env.example` files to document required configuration without exposing real credentials.

---

## Future Enhancements

The following features are planned improvements for making CampusFlow more intelligent, reliable, and production-ready.

### 1. RAG-Powered Campus Knowledge Assistant

Build a Retrieval-Augmented Generation pipeline using:

- LangChain for document ingestion and retrieval.
- Gemini Embeddings for semantic representation.
- Qdrant for vector storage.
- Groq or Gemini for language generation.

The assistant will retrieve information from academic policies, examination regulations, faculty guidelines, room usage policies, and institutional documents.

Answers will include relevant source references.

### 2. LangGraph-Based Scheduling Workflows

Introduce an intelligent workflow that can:

- Understand natural-language scheduling requests.
- Identify the user's intent.
- Retrieve relevant institutional policies.
- Query structured campus information.
- Invoke scheduling and rescheduling tools.
- Validate generated schedules.
- Request user approval before publishing changes.

### 3. Explainable Optimization

Provide explanations for optimization decisions, including:

- Why a particular classroom was selected.
- Why a faculty member was assigned to a time slot.
- Which constraints prevented an alternative assignment.
- How soft constraint penalties affected the final schedule.

### 4. Schedule Versioning and Audit History

- Maintain historical timetable versions.
- Compare schedule changes.
- Support rollback to previous versions.
- Record scheduling decisions and administrative changes.

### 5. Advanced Analytics

- Classroom utilization analytics.
- Faculty workload distribution.
- Scheduling efficiency metrics.
- Constraint violation monitoring.
- Solver execution performance.

---

## Why CampusFlow?

CampusFlow combines multiple areas of computer science and software engineering into a single practical system:

- Constraint Programming and Operations Research.
- Full-stack web application development.
- Microservices architecture.
- Relational database design.
- AI-powered natural-language interfaces.
- Resource allocation and optimization.

Rather than treating scheduling as a simple CRUD problem, CampusFlow approaches it as a real-world optimization challenge.

---

## Repository

**GitHub:** https://github.com/ANSHUMAN-JYOTIRANJAN/CampusScheduling

---

<p align="center">
  <strong>CampusFlow — Making Campus Scheduling Smarter.</strong>
</p>
