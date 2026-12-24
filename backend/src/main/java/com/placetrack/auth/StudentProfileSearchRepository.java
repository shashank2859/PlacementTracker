package com.placetrack.auth;

import java.math.BigDecimal;
import java.util.List;

public interface StudentProfileSearchRepository {

    List<StudentProfile> search(
            String name,
            String usn,
            StudentBranch branch,
            BigDecimal minCgpa,
            BigDecimal maxCgpa
    );
}
