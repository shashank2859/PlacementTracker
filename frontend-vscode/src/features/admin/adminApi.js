import apiClient from '../../services/apiClient.js'

export async function getAdminDashboard() {
  const response = await apiClient.get('/admin/dashboard')
  return response.data
}

export async function getAdminStudents(filters = {}) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value != null),
  )
  const response = await apiClient.get('/admin/students', { params })
  return response.data
}

export async function getAdminStudent(studentId) {
  const response = await apiClient.get(`/admin/students/${studentId}`)
  return response.data
}

export async function getAdminRecruiters() {
  const response = await apiClient.get('/admin/recruiters')
  return response.data
}

export async function getAdminRecruiter(recruiterId) {
  const response = await apiClient.get(`/admin/recruiters/${recruiterId}`)
  return response.data
}

export async function createAdminRecruiter(recruiter) {
  const response = await apiClient.post('/admin/recruiters', recruiter)
  return response.data
}

export async function updateAdminRecruiter(recruiterId, recruiter) {
  const response = await apiClient.put(
    `/admin/recruiters/${recruiterId}`,
    recruiter,
  )
  return response.data
}

export async function deactivateAdminRecruiter(recruiterId) {
  return apiClient.delete(`/admin/recruiters/${recruiterId}`)
}

export async function getAdminCompanies() {
  const response = await apiClient.get('/admin/companies')
  return response.data
}

export async function getAdminCompany(companyId) {
  const response = await apiClient.get(`/admin/companies/${companyId}`)
  return response.data
}

export async function createAdminCompany(company) {
  const response = await apiClient.post('/admin/companies', company)
  return response.data
}

export async function updateAdminCompany(companyId, company) {
  const response = await apiClient.put(`/admin/companies/${companyId}`, company)
  return response.data
}

export async function deactivateAdminCompany(companyId) {
  return apiClient.delete(`/admin/companies/${companyId}`)
}

export async function getAdminDrives() {
  const response = await apiClient.get('/admin/drives')
  return response.data
}

export async function getAdminDrive(driveId) {
  const response = await apiClient.get(`/admin/drives/${driveId}`)
  return response.data
}

export async function createAdminDrive(drive) {
  const response = await apiClient.post('/admin/drives', drive)
  return response.data
}

export async function updateAdminDrive(driveId, drive) {
  const response = await apiClient.put(`/admin/drives/${driveId}`, drive)
  return response.data
}

export async function deactivateAdminDrive(driveId) {
  return apiClient.delete(`/admin/drives/${driveId}`)
}

export async function openAdminDrive(driveId) {
  const response = await apiClient.post(`/admin/drives/${driveId}/open`)
  return response.data
}

export async function closeAdminDrive(driveId) {
  const response = await apiClient.post(`/admin/drives/${driveId}/close`)
  return response.data
}
