# Quizora — Smart Examination & Proctoring Platform

**Tagline:** *Smarter Exams. Fairer Assessments.*

Quizora is a full-stack online examination and automated browser-proctoring platform built with **React.js (Vite)**, **Java Spring Boot**, **Spring Security (JWT)**, and **MySQL**.

## Architecture
- **Frontend:** React.js, Vite, React Router DOM, Axios, CSS3
- **Backend:** Java 21, Spring Boot, Spring Web, Spring Data JPA, Spring Security, JJWT
- **Database:** MySQL 8 (users, exams, questions, esults, proctoring_logs)

## Core Features
1. **Authentication & RBAC:** Student & Teacher registration/login with BCrypt password hashing and JWT tokens.
2. **Teacher Dashboard:** Create exams, manage MCQs, view student results, and monitor proctoring alerts.
3. **Student Dashboard & Exam Engine:** Timed MCQ tests, question palette, auto-submit on timeout, and instant grading.
4. **Browser Proctoring:** Detects tab switching (isibilitychange) and focus loss (lur), issues warnings, and logs violations.

## Local Setup
1. Create MySQL database quizora_db (or run database/schema.sql).
2. Update MySQL credentials in ackend/src/main/resources/application.properties and run ./mvnw spring-boot:run inside ackend/.
3. Run 
pm install && npm run dev inside rontend/.
