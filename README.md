# Hospital Management System

A full-stack patient management application built with Java 21, Spring Boot, Spring Data JPA, MySQL 8, HTML5, Bootstrap 5, and vanilla JavaScript.

## Live Demo

Visit the application: **[hospital-management-system-4ynk.onrender.com](https://hospital-management-system-4ynk.onrender.com)**

> The free Render service may take about a minute to wake after a period of inactivity.

## UI Preview

The Add Patient screen shows the application layout and patient form:

![Hospital Management System — Home screen](docs/home_page.png)

<details>
<summary>More screens</summary>

### Add Patient

![Add Patient screen](docs/add_patient.png)

### Update Patient

![Update Patient screen](docs/update_patient.png)

### Delete Patient

![Delete Patient screen](docs/delete_page.png)

### Report Page

![Report screen](docs/report.png)

### All Patient Page

![All Patient screen](docs/all_patients.png)

</details>

## Specification

- Create, view, update, and delete patient records.
- Store patient name, age, gender, admission date, ailment, and assigned doctor.
- Require all patient fields; age must be between 0 and 120.
- Search reports by admission date range, ailment keyword, or assigned doctor.
- Persist application data in MySQL.

## Input and Output

The patient form accepts the following fields:

| Field           | Format / rule                                |
| --------------- | -------------------------------------------- |
| Patient name    | Required text, up to 100 characters          |
| Age             | Required integer, 0–120                      |
| Gender          | Required text, up to 10 characters           |
| Admission date  | Required date (`yyyy-mm-dd` in API requests) |
| Ailment         | Required text, up to 255 characters          |
| Assigned doctor | Required text, up to 100 characters          |

Example request body for `POST /api/v1/patients`:

```json
{
  "patientName": "Example Patient",
  "age": 35,
  "gender": "Other",
  "admissionDate": "2026-01-15",
  "ailment": "Sample condition",
  "assignedDoctor": "Dr. Example"
}
```

Example response for a successful create (`201 Created`):

```json
{
  "patientId": 42,
  "patientName": "Example Patient",
  "age": 35,
  "gender": "Other",
  "admissionDate": "2026-01-15",
  "ailment": "Sample condition",
  "assignedDoctor": "Dr. Example"
}
```

List and report requests return arrays of patient objects. Successful reads and updates return a patient object; delete returns `204 No Content`. Validation errors return `400 Bad Request`; a missing patient returns `404 Not Found`. API dates use ISO format; the UI displays dates as `dd-mm-yyyy`.

## REST API

Base path: `/api/v1/patients`

| Method   | Path                                                                  | Purpose                        |
| -------- | --------------------------------------------------------------------- | ------------------------------ |
| `POST`   | `/api/v1/patients`                                                    | Create a patient               |
| `GET`    | `/api/v1/patients`                                                    | List patients                  |
| `GET`    | `/api/v1/patients/{patientId}`                                        | Get one patient                |
| `PUT`    | `/api/v1/patients/{patientId}`                                        | Update a patient               |
| `DELETE` | `/api/v1/patients/{patientId}`                                        | Delete a patient               |
| `GET`    | `/api/v1/patients/reports/admissions?start=YYYY-MM-DD&end=YYYY-MM-DD` | Filter by admission date range |
| `GET`    | `/api/v1/patients/reports/ailment?ailment=keyword`                    | Filter by ailment              |
| `GET`    | `/api/v1/patients/reports/doctor?doctor=name`                         | Filter by assigned doctor      |

## Run Locally with Docker

From the repository root, start the Spring Boot application and MySQL:

```sh
cd hms
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). Stop the services with:

```sh
docker compose down
```

MySQL data is stored in the `mysql_data` named volume and is retained when the containers are stopped.
