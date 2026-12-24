package com.placetrack.auth;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Repository
public class StudentProfileSearchRepositoryImpl
        implements StudentProfileSearchRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<StudentProfile> search(
            String name,
            String usn,
            StudentBranch branch,
            BigDecimal minCgpa,
            BigDecimal maxCgpa
    ) {
        CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
        CriteriaQuery<StudentProfile> query =
                criteriaBuilder.createQuery(StudentProfile.class);
        Root<StudentProfile> profile = query.from(StudentProfile.class);
        profile.fetch("user", JoinType.INNER);

        List<Predicate> predicates = new ArrayList<>();
        if (name != null) {
            predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(profile.<String>get("fullName")),
                    "%" + escapeLikePattern(name.toLowerCase(Locale.ROOT)) + "%",
                    '\\'
            ));
        }
        if (usn != null) {
            predicates.add(criteriaBuilder.equal(profile.<String>get("usn"), usn));
        }
        if (branch != null) {
            predicates.add(criteriaBuilder.equal(
                    profile.<StudentBranch>get("branch"),
                    branch
            ));
        }
        if (minCgpa != null) {
            predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                    profile.<BigDecimal>get("cgpa"),
                    minCgpa
            ));
        }
        if (maxCgpa != null) {
            predicates.add(criteriaBuilder.lessThanOrEqualTo(
                    profile.<BigDecimal>get("cgpa"),
                    maxCgpa
            ));
        }

        query.select(profile)
                .where(predicates.toArray(Predicate[]::new))
                .orderBy(
                        criteriaBuilder.asc(profile.get("fullName")),
                        criteriaBuilder.asc(profile.get("usn"))
                );
        return entityManager.createQuery(query).getResultList();
    }

    private String escapeLikePattern(String value) {
        return value
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }
}
