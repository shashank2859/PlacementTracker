import apiClient from '../../services/apiClient.js'

export async function getRecruiterProfile() {
  const response = await apiClient.get('/recruiter/me')
  return response.data
}

export async function getRecruiterDrives() {
  const response = await apiClient.get('/recruiter/drives')
  return response.data
}

export async function getRecruiterDrive(driveId) {
  const response = await apiClient.get(`/recruiter/drives/${driveId}`)
  return response.data
}

export async function getDriveApplicants(driveId) {
  const response = await apiClient.get(
    `/recruiter/drives/${driveId}/applications`,
  )
  return response.data
}

export async function getRecruiterApplicant(applicationId) {
  const response = await apiClient.get(
    `/recruiter/applications/${applicationId}`,
  )
  return response.data
}
