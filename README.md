# CampusFlow --- Intelligent Campus Scheduling Platform

```{=html}
<p align="center">
```
`<strong>`{=html}Automating campus timetables and resource allocation
with constraint optimization`</strong>`{=html}
```{=html}
</p>
```
```{=html}
<p align="center">
```
`<img src="https://img.shields.io/badge/Frontend-React-blue?style=flat-square" />`{=html}
`<img src="https://img.shields.io/badge/Backend-Node.js-green?style=flat-square" />`{=html}
`<img src="https://img.shields.io/badge/Optimization-Google%20OR--Tools-orange?style=flat-square" />`{=html}
`<img src="https://img.shields.io/badge/Database-PostgreSQL-blue?style=flat-square" />`{=html}
`<img src="https://img.shields.io/badge/AI-Groq%20LLM-purple?style=flat-square" />`{=html}
```{=html}
</p>
```
## What is CampusFlow?

CampusFlow is a campus scheduling platform that helps universities
coordinate academic timetables, examinations, classrooms, faculty,
student groups and campus event bookings.

Instead of relying on manual assignments, it uses **Google OR-Tools
CP-SAT** to generate schedules while respecting resource availability
and scheduling constraints. A separate Python scheduling service works
with the Node.js backend, while PostgreSQL stores the campus and
scheduling data.

The application also includes role-based dashboards and an AI-powered
assistant for asking questions about campus scheduling information.

## What the system currently does

-   **Academic timetable generation:** assigns teaching sessions to
    suitable days, time slots, faculty members and classrooms.
-   **Conflict prevention:** models constraints such as faculty clashes,
    room double-booking, student-group overlaps, room capacity, room
    type and faculty availability.
-   **Examination scheduling:** generates exam allocations, including
    multi-room allocation where required, while accounting for
    student-group and room conflicts.
-   **Timetable rescheduling:** provides a separate optimization model
    intended to find replacement assignments while minimizing
    unnecessary changes to the existing schedule.
-   **Event and room booking:** supports campus booking requests and
    their room, capacity and scheduling requirements.
-   **Role-based access:** provides role-specific experiences for
    administrators, faculty, coordinators and club representatives.
-   **AI campus assistant:** integrates the Groq API to answer supported
    natural-language questions using campus data, with deterministic
    fallback handling for supported queries.

## How it works

``` text
User
 |
 v
React + Vite frontend
 |
 v
Node.js + Express backend
 |                 |
 |                 +----> Groq-powered campus assistant
 |
 +----> PostgreSQL (through Prisma)
 |
 +----> Python FastAPI scheduling service
                |
                v
          Google OR-Tools CP-SAT
                |
       +--------+---------+
       |        |         |
   Timetable   Exam   Rescheduling
    solver    solver     solver
       |
       v
  Schedule result
```

1.  A user works with the application through the React frontend.
2.  The Node.js/Express backend handles API requests, authentication,
    authorization and application logic.
3.  Campus entities and scheduling records are stored in PostgreSQL and
    accessed through Prisma.
4.  When an optimization task is required, the backend communicates with
    the Python FastAPI scheduling service.
5.  The relevant OR-Tools solver models the scheduling variables,
    applies hard constraints and optimizes soft preferences.
6.  The resulting schedule can be returned to the application for review
    and further workflow actions.

### How the optimization works

A teaching session needs a valid combination of **day, time slot,
faculty member and classroom**.

The CP-SAT model uses decision variables to represent possible
assignments.

**Hard constraints** are rules that a valid solution must respect, such
as: - A faculty member cannot teach two sessions at the same time. - A
room cannot host two sessions at the same time. - A student group cannot
attend overlapping sessions. - Room capacity and room-type requirements
must be satisfied. - Faculty availability and fixed assignments must be
respected.

**Soft constraints** express preferences that the solver tries to
improve, such as avoiding less desirable time slots, improving room
utilization and reducing changes during rescheduling.

The timetable, examination and rescheduling problems are handled by
separate solver modules.

## Technology stack

  Area             Technologies
  ---------------- -----------------------------------------
  Frontend         React, Vite, React Router, Tailwind CSS
  Backend          Node.js, Express.js
  Scheduling API   Python, FastAPI
  Optimization     Google OR-Tools CP-SAT
  Database         PostgreSQL, Prisma ORM
  Authentication   JWT, bcrypt
  Validation       Zod, Pydantic
  AI assistant     Groq API, Llama model

## Repository structure

``` text
CampusScheduling/
├── Backend/                 # Express API, controllers, routes and Prisma
├── Frontend/                # React application
├── scheduler/               # FastAPI service and optimization solvers
│   └── app/
│       └── solvers/
│           ├── timetable_solver.py
│           ├── exam_solver.py
│           └── reschedule_solver.py
├── CrunchWeek_StarterPack/  # Hackathon starter material
├── exports/                 # Generated/exported scheduling data
├── render.yaml
└── README.md
```

## Dataset used

The hackathon dataset used during development contains:

  Resource                      Count
  --------------------------- -------
  Classrooms                       27
  Faculty members                  40
  Student groups                   14
  Courses                          62
  Teaching sessions               189
  Weekly teaching hours           243
  Event booking requests           25
  Mid-semester examinations        41

These figures describe the supplied dataset, not production usage or
performance benchmarks.

## Run locally

### Prerequisites

-   Git
-   Node.js and npm
-   Python
-   PostgreSQL

### 1. Clone the repository

``` bash
git clone https://github.com/ANSHUMAN-JYOTIRANJAN/CampusScheduling.git
cd CampusScheduling
```

### 2. Configure and run the backend

``` bash
cd Backend
npm install
```

Create the backend `.env` file with the database connection string, JWT
secret and Groq API key required by the application. Use the variable
names expected by the backend configuration; do not commit secrets.

Generate the Prisma client and apply the project's migrations:

``` bash
npx prisma generate
npx prisma migrate deploy
```

Start the backend using the development script defined in
`Backend/package.json` (for example, `npm run dev` if that script is
present).

### 3. Run the scheduling service

Open another terminal:

``` bash
cd scheduler
python -m venv venv
```

Activate the virtual environment:

``` bash
# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

Install the dependencies and start the FastAPI application using the
entry point configured in the repository:

``` bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If the application entry point or module path differs in your checkout,
use the path defined by the scheduler source.

### 4. Run the frontend

Open another terminal:

``` bash
cd Frontend
npm install
npm run dev
```

Open the local URL printed by Vite.

## Current development focus

The next development work is focused on strengthening the existing
platform:

1.  **RAG-based campus knowledge retrieval:** ingest academic
    regulations, examination rules and campus documents; chunk and embed
    them; store vectors in Qdrant; retrieve relevant passages with
    source references.
2.  **LangGraph workflow integration:** route user requests between
    policy retrieval, structured campus-data queries and scheduling
    tools.
3.  **Safer scheduling actions:** validate extracted requirements, check
    permissions and require confirmation before publishing schedule
    changes.
4.  **Rescheduling workflow completion:** connect approval actions to
    the optimization service and persist approved schedule changes and
    history.
5.  **Explainable optimization:** show the constraints and preferences
    that influenced a solver result.
6.  **Testing and documentation:** add reproducible solver tests, API
    tests, screenshots and a short end-to-end demo.

These are development goals, not claims that the features are already
complete.

## Repository

[GitHub ---
CampusScheduling](https://github.com/ANSHUMAN-JYOTIRANJAN/CampusScheduling)

------------------------------------------------------------------------

```{=html}
<p align="center">
```
`<strong>`{=html}CampusFlow --- Smarter scheduling for connected
campuses.`</strong>`{=html}
```{=html}
</p>
```
