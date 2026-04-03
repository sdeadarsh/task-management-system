import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  // Remove default Content-Type to allow FormData to set its own
});
