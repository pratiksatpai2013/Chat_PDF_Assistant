import axios from 'axios';

// The base URL should point to your FastAPI backend
const API_URL = 'http://localhost:8000'; // Default FastAPI port is 8000

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Uploads a PDF file to the backend.
 * @param {File} file The PDF file to upload.
 * @returns {Promise<any>} The response from the server.
 */
export const uploadPdf = (file) => {
  const formData = new FormData();
  formData.append('file', file);

  return apiClient.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Sends a message to the chat API.
 * @param {string} message The user's message.
 * // We might need a session_id later to maintain conversation context
 * @param {string} sessionId A unique identifier for the chat session.
 * @returns {Promise<any>} The response from the server.
 */
export const sendMessage = (message, sessionId) => {
  return apiClient.post('/chat', {
    message: message,
    session_id: sessionId, // Good practice for stateless backends
  });
};