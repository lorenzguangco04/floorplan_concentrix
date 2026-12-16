async function request(path, options = {}) {
  const response = await fetch(`/api/tickets${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || `Request failed (${response.status}).`);
  }
  return response.json();
}

export const ticketsApi = {
  list: (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    return request(query ? `?${query}` : '');
  },
  create: (data) => request('', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
};
