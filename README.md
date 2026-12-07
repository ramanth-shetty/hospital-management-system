# Hospital Management System

A full-stack web application for managing hospital patient records. Staff can create, view, update, and delete patient records, then filter records through admission, ailment, and doctor reports.

**Live application:** [https://hospital-management-system-4ynk.onrender.com](https://hospital-management-system-4ynk.onrender.com)

> The free Render service may sleep when idle and take some time to respond to its first request.

## Project Overview

The application uses a Spring Boot REST API and a responsive HTML frontend served by the same application. Patient data is validated by the backend and persisted in a MySQL database.

### Key Features

- Add, view, update, and delete patient records.
- Validate required patient fields and enforce an age range of 0–120.
- Restrict patient names entered through the web forms to English letters and spaces.
- Select gender using radio buttons.
- Select an ailment and an assigned doctor from dropdowns.
- Browse the configured sample doctors and their illustrative departments on the Home page.
- Filter patient reports by admission date range, ailment, or assigned doctor.
- Display patient tables, recent admissions, inline form errors, confirmation dialogs, and toast notifications.
- Present UI dates as `dd-mm-yyyy`; API dates use ISO `yyyy-mm-dd`.

The doctor directory's departments and availability are illustrative sample data; the application does not implement appointment scheduling or doctor-capacity management.

## Technologies

| Area                    | Technologies                                                           |
| ----------------------- | ---------------------------------------------------------------------- |
| Frontend                | HTML5, CSS3, Bootstrap 5, Bootstrap Icons, vanilla JavaScript          |
| Backend                 | Java 21, Spring Boot, Spring Web MVC, Spring Data JPA, Bean Validation |
| Database                | MySQL 8, Hibernate                                                     |
| Local run and packaging | Docker, Docker Compose, Maven                                          |
| Cloud hosting           | Render web service with an external MySQL provider                     |

## User Interface Screenshots

Images are stored in the repository's [`screenshots/`](screenshots/) folder and display in GitHub's README preview.

### Home

![Hospital Management System Home page](https://raw.githubusercontent.com/ramanth-shetty/hospital-management-system/main/screenshots/home_page.png)

<details>
<summary>View other application screens</summary>

### Add Patient

![Add Patient form](https://raw.githubusercontent.com/ramanth-shetty/hospital-management-system/main/screenshots/add_patient.png)

### Update Patient

![Update Patient form](https://raw.githubusercontent.com/ramanth-shetty/hospital-management-system/main/screenshots/update_patient.png)

### Delete Patient

![Delete Patient page](https://raw.githubusercontent.com/ramanth-shetty/hospital-management-system/main/screenshots/delete_page.png)

### Reports

![Patient reports page](https://raw.githubusercontent.com/ramanth-shetty/hospital-management-system/main/screenshots/report.png)

### All Patients

![All patients table](https://raw.githubusercontent.com/ramanth-shetty/hospital-management-system/main/screenshots/all_patients.png)

</details>

## Database and Environment Configuration

The application connects to MySQL and uses Hibernate `ddl-auto=update` to update the schema. The patient table is named `Patients`.

Configure these environment variables for a deployment or when running the application directly:

| Variable                              | Purpose                                    | Local default                                                                                          |
| ------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `SPRING_DATASOURCE_URL`               | JDBC URL for the MySQL database            | `jdbc:mysql://localhost:3306/hospital_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `SPRING_DATASOURCE_USERNAME`          | Database username                          | `hms`                                                                                                  |
| `SPRING_DATASOURCE_PASSWORD`          | Database password                          | `hms_password`                                                                                         |
| `SPRING_DATASOURCE_DRIVER_CLASS_NAME` | MySQL JDBC driver                          | `com.mysql.cj.jdbc.Driver`                                                                             |
| `PORT`                                | HTTP port supplied by the hosting platform | `8080`                                                                                                 |

The defaults are for local development only. Do not use them for a public database. For cloud deployment, create a MySQL database with your chosen provider, then set the host, port, database name, username, password, and any provider-required TLS parameters in the hosting platform's environment-variable settings. Keep production credentials out of source control.

Example JDBC URL for a MySQL provider that supports and requires TLS:

```text
jdbc:mysql://<host>:<port>/<database>?sslMode=REQUIRED
```

Follow the database provider's current connection instructions; use `sslMode=REQUIRED` only if its endpoint supports MySQL TLS.

## Run Locally

### Recommended: Docker Compose

Prerequisites: Git and Docker Desktop (with Docker Compose).

1. Clone the public repository and enter the application folder:

   ```bash
   git clone https://github.com/ramanth-shetty/hospital-management-system.git
   cd hospital-management-system/hms
   ```

2. Build and start the application and MySQL:

   ```bash
   docker compose up --build
   ```

3. Open [http://localhost:8080](http://localhost:8080).

4. Stop the services when finished:

   ```bash
   docker compose down
   ```

Compose starts the application after MySQL passes its health check. The `mysql_data` named volume preserves database data when the containers are stopped. The Compose credentials are for local development; replace them before using a non-local environment.

### Run with Maven

To run Spring Boot without Docker, first install Java 21 and Maven, and make a MySQL database available using the local defaults above or your own environment variables. From the `hms/` directory, run:

```bash
mvn spring-boot:run
```

The application listens on port `8080` by default. To run tests, use:

```bash
mvn test
```

## API Endpoints

Base URL: `/api/v1/patients`

| Method   | Endpoint                                                              | Purpose                        | Success response                |
| -------- | --------------------------------------------------------------------- | ------------------------------ | ------------------------------- |
| `POST`   | `/api/v1/patients`                                                    | Create a patient               | `201 Created` with patient JSON |
| `GET`    | `/api/v1/patients`                                                    | List all patients              | `200 OK` with a JSON array      |
| `GET`    | `/api/v1/patients/{patientId}`                                        | Get a patient by ID            | `200 OK` with patient JSON      |
| `PUT`    | `/api/v1/patients/{patientId}`                                        | Update a patient               | `200 OK` with patient JSON      |
| `DELETE` | `/api/v1/patients/{patientId}`                                        | Delete a patient               | `204 No Content`                |
| `GET`    | `/api/v1/patients/reports/admissions?start=YYYY-MM-DD&end=YYYY-MM-DD` | Filter by admission date range | `200 OK` with a JSON array      |
| `GET`    | `/api/v1/patients/reports/ailment?ailment=keyword`                    | Search by ailment              | `200 OK` with a JSON array      |
| `GET`    | `/api/v1/patients/reports/doctor?doctor=name`                         | Search by assigned doctor      | `200 OK` with a JSON array      |

### Patient Request Fields and Validation

| Field            | Requirement                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `patientName`    | Required; up to 100 characters. The web form accepts English letters and spaces; this character restriction is client-side. |
| `age`            | Required integer from 0 to 120 inclusive.                                                                                   |
| `gender`         | Required; the web form offers Male, Female, and Other.                                                                      |
| `admissionDate`  | Required; API format is `yyyy-mm-dd`.                                                                                       |
| `ailment`        | Required; the web form offers a predefined list of ailments.                                                                |
| `assignedDoctor` | Required; the web form offers the six configured sample doctors.                                                            |

The backend validates required values and field lengths; the name character restriction and the gender, ailment, and doctor choices are enforced by the web form.

Example `POST /api/v1/patients` request:

```json
{
  "patientName": "Example Patient",
  "age": 35,
  "gender": "Other",
  "admissionDate": "2026-01-15",
  "ailment": "Fever",
  "assignedDoctor": "Dr. Sagar"
}
```

Example successful response:

```json
{
  "patientId": 42,
  "patientName": "Example Patient",
  "age": 35,
  "gender": "Other",
  "admissionDate": "2026-01-15",
  "ailment": "Fever",
  "assignedDoctor": "Dr. Sagar"
}
```

Invalid input returns `400 Bad Request`; requests for a patient that does not exist return `404 Not Found`.

## Core Backend Modules

The Spring Boot backend follows a layered structure:

- **Controller:** Maps REST requests and returns HTTP responses.
- **Service:** Applies patient-management and report operations.
- **Repository:** Uses Spring Data JPA to access patient records.
- **Entity and DTO:** Represent the persisted patient and validated API data.
- **Exception handling:** Formats validation and not-found errors.

## Author

- **Name:** Ramanth Shetty
- **USN:** 4AL24CS161
