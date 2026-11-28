package com.hospital.hms.exception;

public class PatientNotFoundException extends RuntimeException {

    public PatientNotFoundException(Integer patientId) {
        super("Patient with ID " + patientId + " was not found");
    }
}
