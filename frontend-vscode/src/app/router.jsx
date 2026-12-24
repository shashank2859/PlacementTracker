import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import { ProtectedRoute } from '../components/guards/ProtectedRoute.jsx'
import { RoleGuard } from '../components/guards/RoleGuard.jsx'
import { AppShell } from '../components/layout/AppShell.jsx'
import { USER_ROLES } from '../constants/roles.js'
import { ROUTES } from '../constants/routes.js'
import { HomeRoute } from './HomeRoute.jsx'
import { NotFoundPage } from './NotFoundPage.jsx'
import { LoginPage } from '../features/auth/pages/LoginPage.jsx'
import { RegisterPage } from '../features/auth/pages/RegisterPage.jsx'
import { AdminDashboardPage } from '../features/admin/AdminDashboardPage.jsx'
import { RecruiterDashboardPage } from '../features/recruiter/RecruiterDashboardPage.jsx'
import { StudentDashboardPage } from '../features/student/StudentDashboardPage.jsx'
import { StudentProfilePage } from '../features/student/StudentProfilePage.jsx'
import { StudentDrivesPage } from '../features/student/StudentDrivesPage.jsx'
import { StudentDriveDetailPage } from '../features/student/StudentDriveDetailPage.jsx'
import { StudentApplicationsPage } from '../features/student/StudentApplicationsPage.jsx'
import { StudentApplicationDetailPage } from '../features/student/StudentApplicationDetailPage.jsx'
import { RecruiterCompanyPage } from '../features/recruiter/RecruiterCompanyPage.jsx'
import { RecruiterDrivesPage } from '../features/recruiter/RecruiterDrivesPage.jsx'
import { RecruiterDriveDetailPage } from '../features/recruiter/RecruiterDriveDetailPage.jsx'
import { RecruiterApplicantsPage } from '../features/recruiter/RecruiterApplicantsPage.jsx'
import { RecruiterApplicationDetailPage } from '../features/recruiter/RecruiterApplicationDetailPage.jsx'
import { AdminStudentsPage } from '../features/admin/AdminStudentsPage.jsx'
import { AdminStudentDetailPage } from '../features/admin/AdminStudentDetailPage.jsx'
import { AdminRecruitersPage } from '../features/admin/AdminRecruitersPage.jsx'
import { AdminRecruiterDetailPage } from '../features/admin/AdminRecruiterDetailPage.jsx'
import { AdminCompaniesPage } from '../features/admin/AdminCompaniesPage.jsx'
import { AdminCompanyDetailPage } from '../features/admin/AdminCompanyDetailPage.jsx'
import { AdminDrivesPage } from '../features/admin/AdminDrivesPage.jsx'
import { AdminDriveDetailPage } from '../features/admin/AdminDriveDetailPage.jsx'
import { AdminPlacementRecordsPage } from '../features/admin/AdminPlacementRecordsPage.jsx'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomeRoute />} />
        <Route
          path={ROUTES.LOGIN}
          element={<LoginPage />}
        />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleGuard allowedRoles={[USER_ROLES.STUDENT]} />}>
            <Route
              path={ROUTES.STUDENT}
              element={<StudentDashboardPage />}
            />
            <Route path={ROUTES.STUDENT_PROFILE} element={<StudentProfilePage />} />
            <Route path={ROUTES.STUDENT_DRIVES} element={<StudentDrivesPage />} />
            <Route
              path={`${ROUTES.STUDENT_DRIVES}/:driveId`}
              element={<StudentDriveDetailPage />}
            />
            <Route path={ROUTES.STUDENT_APPLICATIONS} element={<StudentApplicationsPage />} />
            <Route
              path={`${ROUTES.STUDENT_APPLICATIONS}/:applicationId`}
              element={<StudentApplicationDetailPage />}
            />
            <Route path={`${ROUTES.STUDENT}/*`} element={<NotFoundPage />} />
          </Route>
          <Route element={<RoleGuard allowedRoles={[USER_ROLES.ADMIN]} />}>
            <Route
              path={ROUTES.ADMIN}
              element={<AdminDashboardPage />}
            />
            <Route path={`${ROUTES.ADMIN}/students`} element={<AdminStudentsPage />} />
            <Route path={`${ROUTES.ADMIN}/students/:studentId`} element={<AdminStudentDetailPage />} />
            <Route path={`${ROUTES.ADMIN}/recruiters`} element={<AdminRecruitersPage />} />
            <Route path={`${ROUTES.ADMIN}/recruiters/:recruiterId`} element={<AdminRecruiterDetailPage />} />
            <Route path={`${ROUTES.ADMIN}/companies`} element={<AdminCompaniesPage />} />
            <Route path={`${ROUTES.ADMIN}/companies/:companyId`} element={<AdminCompanyDetailPage />} />
            <Route path={`${ROUTES.ADMIN}/drives`} element={<AdminDrivesPage />} />
            <Route path={`${ROUTES.ADMIN}/drives/:driveId`} element={<AdminDriveDetailPage />} />
            <Route path={`${ROUTES.ADMIN}/placements`} element={<AdminPlacementRecordsPage />} />
            <Route path={`${ROUTES.ADMIN}/*`} element={<NotFoundPage />} />
          </Route>
          <Route element={<RoleGuard allowedRoles={[USER_ROLES.RECRUITER]} />}>
            <Route
              path={ROUTES.RECRUITER}
              element={<RecruiterDashboardPage />}
            />
            <Route path={ROUTES.RECRUITER_COMPANY} element={<RecruiterCompanyPage />} />
            <Route path={ROUTES.RECRUITER_DRIVES} element={<RecruiterDrivesPage />} />
            <Route
              path={`${ROUTES.RECRUITER_DRIVES}/:driveId`}
              element={<RecruiterDriveDetailPage />}
            />
            <Route
              path={`${ROUTES.RECRUITER_DRIVES}/:driveId/applicants`}
              element={<RecruiterApplicantsPage />}
            />
            <Route
              path={`${ROUTES.RECRUITER}/applications/:applicationId`}
              element={<RecruiterApplicationDetailPage />}
            />
            <Route path={`${ROUTES.RECRUITER}/*`} element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
