import axios from 'axios';
export const isDemo = import.meta.env.VITE_DATA_MODE !== 'api';
export const api = axios.create({baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api', timeout: 12000, withCredentials: true});
let accessToken = '';
export function setAccessToken(token: string) { accessToken = token; }
export function getAccessToken() { return accessToken; }
api.interceptors.request.use(config => { if (accessToken) config.headers.Authorization = 'Bearer ' + accessToken; return config; });
export function messageOf(error: unknown): string {
  if (axios.isAxiosError(error)) return error.response?.data?.error?.message || (error.response ? 'Request failed. Please try again.' : 'Unable to connect to the BusPulse API. Check the server and .env.');
  return error instanceof Error ? error.message : 'Something went wrong.';
}
export function unwrap<T>(response: {data: {data:T} | T}): T {
  const body = response.data;
  return body && typeof body === 'object' && 'data' in body ? body.data : body as T;
}
