async function request(path, options = {}) {
  const response = await fetch(`/api/items${path}`, {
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

  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export const itemsApi = {
  list: () => request(''),
  create: (data) => request('', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  remove: (id) => request(`/${encodeURIComponent(id)}`, { method: 'DELETE' })
};
