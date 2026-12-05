# SpareTrack

Tracks lab components that students borrow and return.

**Stack:** Java 21, Spring Boot, JDBC, PostgreSQL, Docker
**Built so far:** database tables, APIs to add and list components.
**Not built yet:** students, issue, return, overdue report, tests, login.

## 1. Create a free database
1. Sign up at aiven.io and create a **PostgreSQL** service on the free plan.
2. Note the host, port, database name, user and password.

## 2. Run on your computer
1. Install JDK 21 and IntelliJ IDEA, then open this folder (it loads `pom.xml`).
2. In the run settings for `SpareTrackApplication`, add these environment variables:

       DB_URL=jdbc:postgresql://HOST:PORT/DATABASE?sslmode=require
       DB_USER=your_user
       DB_PASSWORD=your_password

3. Run it. The tables are created automatically.

## 3. Test in Postman
`POST http://localhost:8080/components` with a raw JSON body:

    { "name": "Arduino Uno", "quantity": 10 }

Expect 201. Sending it again should give 409.
`GET http://localhost:8080/components` should list it.

## 4. Push to GitHub
Create an empty repository, then run this inside the project folder:

    git init
    git add .
    git commit -m "Add component APIs"
    git branch -M main
    git remote add origin YOUR_REPOSITORY_URL
    git push -u origin main

## 5. Deploy on Render
1. Sign in at render.com and choose **New > Web Service**.
2. Connect the GitHub repository. Choose **Docker** as the language and the **Free** instance.
3. Add `DB_URL`, `DB_USER` and `DB_PASSWORD` as environment variables.
4. Deploy, then open `https://YOUR-APP.onrender.com/components`.

The free app sleeps after 15 minutes without traffic and takes about a minute to wake.
There is no login yet, so anyone with the link can add data. Use sample data only.
Never commit your database password.
