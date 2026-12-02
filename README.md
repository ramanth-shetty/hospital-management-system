# hospital-management-system
Full-stack Hospital Management System built with Java Spring Boot, Spring Data JPA, and MySQL, paired with a responsive HTML5, Bootstrap 5, and Vanilla JS frontend. Supports full patient CRUD operations and real-time reporting by admission dates, ailment, and assigned doctor via REST APIs.

## Run with Docker

From the `hms/` directory, start the application and MySQL database:

```sh
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). Stop the services with:

```sh
docker compose down
```

MySQL data is kept in the `mysql_data` named volume.
