import apiClient from '../../services/apiClient.js'

export async function getStudentProfile() {
  const response = await apiClient.get('/students/me')
  return response.data
}

export async function updateStudentProfile(profile) {
  const response = await apiClient.put('/students/me', profile)
  return response.data
}

export async function uploadStudentResume(file) {
  const formData = new FormData()
  formData.append('file', file)
  return apiClient.post('/students/me/resume', formData)
}

export async function downloadStudentResume() {
  const response = await apiClient.get('/students/me/resume', {
    responseType: 'blob',
  })
  return response.data
}

export async function deleteStudentResume() {
  return apiClient.delete('/students/me/resume')
}

export async function getAvailableDrives() {
  const response = await apiClient.get('/students/me/drives')
  return response.data
}

export async function getStudentDrive(driveId) {
  const response = await apiClient.get(`/students/me/drives/${driveId}`)
  return response.data
}

export async function getDriveEligibility(driveId) {
  const response = await apiClient.get(
    `/students/me/drives/${driveId}/eligibility`,
  )
  return response.data
}

export async function applyToDrive(driveId) {
  const response = await apiClient.post(
    `/students/me/drives/${driveId}/applications`,
  )
  return response.data
}

export async function getStudentApplications() {
  const response = await apiClient.get('/students/me/applications')
  return response.data
}

export async function getStudentApplication(applicationId) {
  const response = await apiClient.get(
    `/students/me/applications/${applicationId}`,
  )
  return response.data
}
