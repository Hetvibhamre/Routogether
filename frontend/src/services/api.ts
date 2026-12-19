const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('routogether_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const api = {
  // Auth
  register: (body: any) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: any) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (body: any) => apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Groups
  getGroups: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/groups${qs ? `?${qs}` : ''}`);
  },
  getGroupById: (id: string) => apiRequest(`/groups/${id}`),
  createGroup: (body: any) => apiRequest('/groups', { method: 'POST', body: JSON.stringify(body) }),
  joinGroup: (id: string, body: any) => apiRequest(`/groups/${id}/join`, { method: 'POST', body: JSON.stringify(body) }),
  leaveGroup: (id: string) => apiRequest(`/groups/${id}/leave`, { method: 'POST' }),
  getMyGroups: () => apiRequest('/groups/my/all'),

  // Matching
  findMatches: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/matching?${qs}`);
  },

  // Comparisons & Alternatives
  getComparisons: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/comparisons?${qs}`);
  },

  // Bookings
  checkoutBooking: (body: any) => apiRequest('/bookings/checkout', { method: 'POST', body: JSON.stringify(body) }),
  getMyBookings: () => apiRequest('/bookings/my'),
  getBookingDetails: (id: string) => apiRequest(`/bookings/${id}`),
  requestRefund: (body: any) => apiRequest('/bookings/refund', { method: 'POST', body: JSON.stringify(body) }),

  // Support & Notifications
  getNotifications: () => apiRequest('/support/notifications'),
  markNotificationRead: (id: string) => apiRequest(`/support/notifications/${id}/read`, { method: 'PATCH' }),
  getUserTickets: () => apiRequest('/support/tickets'),
  createTicket: (body: any) => apiRequest('/support/tickets', { method: 'POST', body: JSON.stringify(body) }),

  // Saved Route Subscriptions
  getSavedRoutes: () => apiRequest('/routes/saved'),
  saveRoute: (body: any) => apiRequest('/routes/saved', { method: 'POST', body: JSON.stringify(body) }),
  deleteSavedRoute: (id: string) => apiRequest(`/routes/saved/${id}`, { method: 'DELETE' }),

  // Admin
  getAdminOverview: () => apiRequest('/admin/overview'),
  updateGroupStatus: (id: string, body: any) => apiRequest(`/admin/groups/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
  generateCarrierEnquiry: (groupId: string, body: any = {}) => apiRequest(`/admin/groups/${groupId}/enquiry`, { method: 'POST', body: JSON.stringify(body) }),
  mergeGroups: (body: any) => apiRequest('/admin/groups/merge', { method: 'POST', body: JSON.stringify(body) }),
  recordQuotation: (body: any) => apiRequest('/admin/quotations', { method: 'POST', body: JSON.stringify(body) }),
  publishOffer: (body: any) => apiRequest('/admin/offers/publish', { method: 'POST', body: JSON.stringify(body) }),
  listProviders: () => apiRequest('/admin/providers'),
  createProvider: (body: any) => apiRequest('/admin/providers', { method: 'POST', body: JSON.stringify(body) }),
  getAdminTickets: () => apiRequest('/admin/tickets'),
  updateAdminTicket: (id: string, body: any) => apiRequest(`/admin/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  getAuditLogs: () => apiRequest('/admin/audit-logs'),
};

