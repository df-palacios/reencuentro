import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const api = axios.create({ baseURL: API_URL });

export function urlFoto(path: string): string {
  if (path.startsWith('http')) return path;
  return `${API_URL}${path}`;
}
