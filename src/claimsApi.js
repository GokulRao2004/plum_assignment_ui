import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const client = axios.create({
  baseURL: API_BASE_URL,
});

export async function fetchClaims() {
  const response = await client.get('/claims');
  return response.data;
}

export async function fetchClaimById(claimId) {
  const response = await client.get(`/claims/${claimId}`);
  return response.data;
}