# Index

![CI](https://github.com/raheem-spence/index/actions/workflows/ci.yml/badge.svg)

**A home for everything in a class.** Index is a course-based collaboration platform for students. Create or join a course with a join code, post notes with attached files, and keep a class's materials in one place that only its members can see. Individual notes can also be shared with a public read-only link.

**Live app:** https://indexapp.up.railway.app
Click **Explore sample workspace** on the landing page to look around without signing up. The sample workspace resets every hour.

![Dashboard](docs/index_dashboard.png)

> **Note:** Index is designed desktop-first. A mobile and iPad friendly layout is the next thing on the roadmap, so it will look rough on smaller screens for now.

---

## Why I built it

Most note apps organize things by notebook. Students organize their lives by class. Lecture notes, slides, problem sets and study guides end up scattered across apps and group chats. Index makes the **course** the center of everything, so all the material for a class lives in one place, with the classmates who need it.

---

## Features

- Sign up and log in with session-based authentication
- Create courses and join them with a 6-character join code
- Notes within courses, with file attachments (up to 5 per note)
- Save notes for later
- Per-note sharing: course members only, or a public read-only link
- Dashboard, course pages, settings page and empty states
- In-app feedback form that emails the maintainer
- Sample workspace with pre-seeded demo data, reset automatically every hour

---

## Tech Stack

| Area | Tools |
| --- | --- |
| Backend | Java, Spring Boot, Spring Data JPA / Hibernate, Spring Security |
| Database | PostgreSQL |
| Frontend | HTML, CSS, vanilla JavaScript (ES modules) |
| Testing | JUnit 5, Mockito |
| CI/CD | GitHub Actions, Railway (deploys only after CI passes) |
| Infrastructure | Railway (hosting), AWS S3 (file storage), Resend (email API) |

---

## Architecture

```text
Frontend (vanilla JS)
    |
REST API
    |
Controller    <- HTTP and session checks
    |
Service       <- business rules and authorization
    |
Repository    <- database access
    |
PostgreSQL
```

API responses use DTOs, so entities are never exposed directly.

---

## Design Decisions

- **Session-based auth.** On login the user ID is stored in the HTTP session. There are no JWTs, which keeps things simple for a same-origin app.
- **Course-based authorization.** Access depends on course membership. Users can only read or contribute to resources in courses they belong to, and note owners control sharing for their own notes.
- **Files in S3.** Attachments are stored in AWS S3 instead of on the app server, so the server stays stateless and easy to redeploy.
- **Self-resetting demo.** A scheduled job restores the sample workspace to its baseline every hour and removes anything visitors created, so anyone can explore it safely.
- **Tested deploys.** GitHub Actions runs the test suite against a PostgreSQL service on every push, and Railway only deploys a commit once CI passes.

---

## Challenges and what I learned

**The feedback form that hung for two minutes.** After deploying, submitting feedback froze the page. Browser timing showed the request returning after about 134 seconds, and the server logs showed an SMTP connection timing out, because the host blocks outbound SMTP. I changed the flow so feedback is saved to the database first and the notification email is sent in the background through an HTTP email API. The endpoint now responds right away, and I fixed a front-end check that was treating failed responses as successes.

---

## Testing and CI

The test suite covers the note service (create, update, delete and list, including the forbidden and not-found cases) with JUnit 5 and Mockito, plus a Spring context test. CI runs everything with a PostgreSQL service container and placeholder cloud credentials, so the tests never touch real AWS or production data.

```bash
mvn test
```

---

## Run Locally

Requirements: Java, Maven and a PostgreSQL database.

```bash
git clone https://github.com/raheem-spence/index.git
cd index
# set your database and storage settings in application.properties
mvn spring-boot:run
```

Settings you will need: a PostgreSQL connection, AWS credentials and bucket for attachments (see `application.properties`), and optionally `RESEND_API_KEY` and `FEEDBACK_TO_EMAIL` for feedback emails. Without the email settings, feedback is still saved and no email is sent.

---

## Roadmap

**Next up**
- Mobile and iPad friendly layout
- Comments and discussion threads on notes

**Then**
- Course-grounded AI: ask a question and get an answer built only from that course's own files, with the source file cited
- Semantic search across a course's notes and files
- Course roles and invitations (owner, member) and notifications for new notes and replies

**Later**
- Study tools generated from course material, such as flashcards and practice questions
- In-app preview for PDF attachments

---

Built by Raheem Spence.
