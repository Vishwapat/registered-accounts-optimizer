const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function calculateAllocation(input) {
  const res = await fetch(`${API_URL}/api/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong calculating your allocation');
  }
  return data;
}
