const API_PORT = process.env.E2E_API_PORT || 5050;

function uniqueEmail(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

// Creates an isolated test session through the test-only API endpoint and
// loads it into the browser without depending on live Firebase credentials.
async function registerNewUser(page, { name = 'Test User', prefix = 'user' } = {}) {
  const email = uniqueEmail(prefix);
  const password = 'password12345';

  const response = await page.request.post(`http://localhost:${API_PORT}/api/test/session`, {
    data: { name, email },
  });
  if (!response.ok()) throw new Error(`Could not create E2E session (${response.status()}).`);
  const { token } = await response.json();
  await page.goto('/');
  await page.evaluate((value) => localStorage.setItem('token', value), token);
  await page.reload();

  return { name, email, password };
}

module.exports = { uniqueEmail, registerNewUser };
