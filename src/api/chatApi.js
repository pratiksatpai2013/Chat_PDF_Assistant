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

  return apiClient.post('http://127.0.0.1:8000/api/upload-pdf/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Checks the processing status of a document.
 * @param {string} documentId The unique ID of the document.
 * @returns {Promise<any>} The response containing the status (e.g., "processing", "ready", "failed").
 */
export const getDocumentStatus = (documentId) => {
  return apiClient.get(`/api/status/${documentId}`);
};

/**
 * Sends a user's message to the backend.
 * @param {string} message The user's message.
 * @returns {Promise<any>} The response from the server, containing the answer.
 */
export const sendMessage = (message) => {
  return apiClient.post('/api/chat', { question: message });
};