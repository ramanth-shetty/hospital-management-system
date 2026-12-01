package com.hospital.hms.service;

import com.hospital.hms.dto.PatientDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface PatientService {

    PatientDTO createPatient(PatientDTO patientDTO);

    List<PatientDTO> getAllPatients();

    PatientDTO getPatientById(Integer patientId);

    PatientDTO updatePatient(Integer patientId, PatientDTO patientDTO);

    void deletePatient(Integer patientId);

    List<PatientDTO> findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate);

    List<PatientDTO> findByAilment(String ailment);

    List<PatientDTO> findByDoctor(String doctor);

    Map<String, Long> getPatientCountByDoctor();

    Map<String, Long> getPatientCountByDepartment();
}
