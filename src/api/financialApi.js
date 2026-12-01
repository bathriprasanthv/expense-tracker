
import axios from 'axios';

const API = axios.create({
  baseURL: 'https://expense-tracker-backend-b479.onrender.com/api',
});

// ─── Auth ─────────────────────────────────────────────────────────────────────

// Register User
export const registerUser = async (data) => {
  const response = await API.post('/users/register', data);
  return response.data;
};

// Login User
export const loginUser = async (data) => {
  const response = await API.post('/users/login', data);
  return response.data;
};

// ─── Financial Records ────────────────────────────────────────────────────────

// Save Financial Record
export const saveFinancialRecord = async (formData) => {
  const response = await API.post('/financial', formData);
  return response.data;
};

// Fetch All Records for a User
export const getFinancialRecords = async (userId) => {
  const response = await API.get(`/financial?user_id=${userId}`);
  return response.data;
};

// Fetch a Single Record by ID
export const getFinancialRecordById = async (id, userId) => {
  const url = userId
    ? `/financial/${id}?user_id=${userId}`
    : `/financial/${id}`;

  const response = await API.get(url);
  return response.data;
};

// Update an Existing Record
export const updateFinancialRecord = async (id, formData) => {
  const response = await API.put(`/financial/${id}`, formData);
  return response.data;
};

// Delete a Record
export const deleteFinancialRecord = async (id, userId) => {
  const url = userId
    ? `/financial/${id}?user_id=${userId}`
    : `/financial/${id}`;

  const response = await API.delete(url);
  return response.data;
};
