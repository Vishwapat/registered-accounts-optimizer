// local dev talks to the express server; the deployed demo uses same origin functions
const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:4000' : '');

async function post(path, input, fallbackError) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || fallbackError);
  }
  return data;
}

export function calculateAllocation(input) {
  return post('/api/calculate', input, 'Something went wrong calculating your allocation');
}

export function calculateInsuranceNeeds(input) {
  return post('/api/insurance', input, 'Something went wrong estimating insurance needs');
}
