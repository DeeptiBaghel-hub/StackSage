export function firebaseAuthErrorMessage(error, fallback) {
  if (error.response?.data?.message) return error.response.data.message;

  const messages = {
    'auth/email-already-in-use': 'An account already exists for this email. Sign in or reset your password.',
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/network-request-failed': 'Could not reach Firebase. Check your connection and try again.',
    'auth/requires-recent-login': 'Sign in again before changing your password.',
    'auth/too-many-requests': 'Too many attempts. Try again later.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/user-not-found': 'Incorrect email or password.',
    'auth/weak-password': 'Choose a password with at least 8 characters.',
    'auth/wrong-password': 'Incorrect email or password.',
  };

  if (error.code === 'auth/configuration-not-found') {
    return 'Email/password sign-in is not enabled for this Firebase project.';
  }
  if (error.message?.startsWith('Firebase is not configured.')) return error.message;
  return messages[error.code] || error.message || fallback;
}
