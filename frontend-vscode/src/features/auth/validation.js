const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  if (!email.trim()) {
    return 'Email is required.'
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'Enter a valid email address.'
  }
  return ''
}

export function validateLogin(values) {
  const errors = {}
  const emailError = validateEmail(values.email)

  if (emailError) {
    errors.email = emailError
  }
  if (!values.password) {
    errors.password = 'Password is required.'
  }

  return errors
}

export function validateRegistration(values) {
  const errors = {}
  const emailError = validateEmail(values.email)

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  } else if (values.fullName.trim().length > 120) {
    errors.fullName = 'Full name must be 120 characters or fewer.'
  }

  if (emailError) {
    errors.email = emailError
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (values.password.length < 8 || values.password.length > 72) {
    errors.password = 'Password must be between 8 and 72 characters.'
  }

  if (!values.usn.trim()) {
    errors.usn = 'USN is required.'
  } else if (values.usn.trim().length > 30) {
    errors.usn = 'USN must be 30 characters or fewer.'
  }

  if (!values.branch) {
    errors.branch = 'Branch is required.'
  }

  return errors
}
