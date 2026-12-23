# LMS (React + Spring Boot + MySQL)

## Run everything with Docker (easiest)
    cp .env.example .env        # then edit .env
    docker compose up -d --build
Open http://localhost and log in with ADMIN_EMAIL / ADMIN_PASSWORD.

Logs: `docker compose logs -f backend`

## Run without Docker (development)
Needs JDK 25, Node 18+, MySQL 8 with a database named `lms_db`.

Backend (Linux/macOS):

    cd backend
    export DB_PASSWORD=... APP_JWT_SECRET=... ADMIN_EMAIL=... ADMIN_PASSWORD=...
    ./mvnw spring-boot:run

Backend (Windows PowerShell):

    cd backend
    $env:DB_PASSWORD="..."; $env:APP_JWT_SECRET="..."
    $env:ADMIN_EMAIL="..."; $env:ADMIN_PASSWORD="..."
    .\mvnw.cmd spring-boot:run

Frontend:

    cd frontend
    npm ci
    npm start

## Hosting the parts separately
Set `REACT_APP_API_URL` when building the frontend, and set `CORS_ORIGINS` on the backend
to the frontend address (for example https://yoursite.com).

## Moving your existing data
- Database: export your old `lms_db` with mysqldump and import it into the new one.
  Old plain-text passwords are hashed automatically at each user's next login.
- Files: copy your old `uploads` folder next to docker-compose.yml.

## Before going public
- Put HTTPS in front of port 80.
- Revoke the old Gmail app password and change the old database password.
- Not included: login rate limiting and database migrations.

## AI features
- Admin: **AI Generator** creates quizzes, assignments and interview questions. Review, edit, then publish.
- Student: **AI Mock Interview** asks questions one by one and scores each answer.
- Set `GEMINI_API_KEY` (free key from Google AI Studio). If a model name stops working, set `AI_MODEL` to a current one.
- Each user is limited to 40 AI calls per hour to protect the free quota.
