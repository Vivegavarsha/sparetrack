CREATE TABLE IF NOT EXISTS students (
    id      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    roll_no VARCHAR(20)  NOT NULL UNIQUE,
    name    VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS components (
    id            INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          VARCHAR(100) NOT NULL UNIQUE,
    total_qty     INT NOT NULL CHECK (total_qty >= 0),
    available_qty INT NOT NULL,
    CHECK (available_qty >= 0 AND available_qty <= total_qty)
);

CREATE TABLE IF NOT EXISTS issues (
    id           INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id   INT  NOT NULL REFERENCES students(id),
    component_id INT  NOT NULL REFERENCES components(id),
    quantity     INT  NOT NULL CHECK (quantity > 0),
    issued_on    DATE NOT NULL,
    due_on       DATE NOT NULL,
    returned_on  DATE
);
CREATE TABLE IF NOT EXISTS users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('ADMIN', 'STUDENT')),
    student_id INTEGER UNIQUE REFERENCES students(id),
    CHECK (
        (role = 'ADMIN' AND student_id IS NULL)
        OR
        (role = 'STUDENT' AND student_id IS NOT NULL)
    )
);
