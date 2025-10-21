// api/login.js

export default function handler(request, response) {
  // Check if the request method is POST
  if (request.method !== 'POST') {
    return response.status(405).json({ message: 'Method Not Allowed' });
  }

  // Securely get credentials from Environment Variables
  const correctUsername = process.env.APP_USERNAME;
  const correctPassword = process.env.APP_PASSWORD;

  // Get credentials from the request body
  const { username, password } = request.body;

  if (username === correctUsername && password === correctPassword) {
    // Respond with success
    response.status(200).json({ success: true, message: 'Login successful' });
  } else {
    // Respond with failure
    response.status(401).json({ success: false, message: 'Invalid username or password' });
  }
}