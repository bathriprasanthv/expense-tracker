import axios from 'axios';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (isLocalhost
    ? 'http://localhost:5000/api'
    : 'https://expense-tracker-backend-b479.onrender.com/api');

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Attach JWT token on every request
API.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ─── Auth & Profile ───────────────────────────────────────────────────────────
export const registerUser = async (data) => (await API.post('/users/register', data)).data;
export const loginUser = async (data) => (await API.post('/users/login', data)).data;
export const getProfile = async () => (await API.get('/users/profile')).data;
export const updateProfile = async (data) => (await API.put('/users/profile', data)).data;
export const changePassword = async (data) => (await API.put('/users/password', data)).data;

// ─── Analytics & AI Assistant ─────────────────────────────────────────────────
export const getAnalyticsSummary = async (params = {}) =>
  (await API.get('/analytics/summary', { params })).data;

export const askFinancialAssistant = async (question, pageContext) =>
  (await API.post('/ai/chat', { question, pageContext })).data;

export const getAiStatus = async () => (await API.get('/ai/status')).data;
export const getAiHistory = async () => (await API.get('/ai/history')).data;
export const clearAiHistory = async () => (await API.delete('/ai/history')).data;

export async function streamCopilotChat({
  question,
  pageContext,
  onToken,
  onTool,
  onDone,
  onError,
  signal,
}) {
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('token') : null;
  const resp = await fetch(`${API_BASE_URL}/ai/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ question, pageContext }),
    signal,
  });

  if (!resp.ok || !resp.body) {
    const errText = await resp.text().catch(() => 'Stream failed');
    throw new Error(errText || `HTTP ${resp.status}`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const rawEvent of events) {
      const lines = rawEvent.split('\n');
      let eventName = 'message';
      let dataLine = '';
      for (const line of lines) {
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLine += line.slice(5).trim();
      }
      if (!dataLine) continue;
      let parsed;
      try {
        parsed = JSON.parse(dataLine);
      } catch {
        continue;
      }
      if (eventName === 'token' && onToken) onToken(parsed.delta || '');
      else if (eventName === 'tool' && onTool) onTool(parsed);
      else if (eventName === 'done' && onDone) onDone(parsed);
      else if (eventName === 'error' && onError) onError(parsed);
    }
  }
}

// ─── Financial Modules CRUD Factory ───────────────────────────────────────────
function createModuleApi(basePath) {
  return {
    list: async (params = {}) => (await API.get(basePath, { params })).data,
    create: async (payload) => (await API.post(basePath, payload)).data,
    update: async (id, payload) => (await API.put(`${basePath}/${id}`, payload)).data,
    remove: async (id) => (await API.delete(`${basePath}/${id}`)).data,
  };
}

export const incomeApi = createModuleApi('/income');
export const expensesApi = createModuleApi('/expenses');
export const savingsApi = createModuleApi('/savings');
export const assetsApi = createModuleApi('/assets');
export const insuranceApi = createModuleApi('/insurance');
export const loansApi = createModuleApi('/loans');

// ─── Legacy Financial Records (preserved for backward compatibility) ──────────
export const saveFinancialRecord = async (formData) => (await API.post('/financial', formData)).data;
export const getFinancialRecords = async () => (await API.get('/financial')).data;
export const getFinancialRecordById = async (id) => (await API.get(`/financial/${id}`)).data;
export const updateFinancialRecord = async (id, formData) => (await API.put(`/financial/${id}`, formData)).data;
export const deleteFinancialRecord = async (id) => (await API.delete(`/financial/${id}`)).data;

export default API;
