
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

let isInterceptorInstalled = false;

export function installGlobalFetchInterceptor() {
  if (typeof window === 'undefined' || isInterceptorInstalled) return;
  isInterceptorInstalled = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

    // Normalize relative API paths if NEXT_PUBLIC_API_URL was empty during string interpolation
    const isRelativeApiPath =
      url.startsWith('/admin/') ||
      url.startsWith('/user/') ||
      url.startsWith('/super-admin/') ||
      url.startsWith('/notifications') ||
      url.startsWith('/profile/') ||
      url === '/login' ||
      url === '/logout' ||
      url === '/register' ||
      url === '/user';

    if (isRelativeApiPath) {
      url = `${API_URL}${url}`;
    }

    const isBackendRequest =
      isRelativeApiPath ||
      (API_URL && url.startsWith(API_URL)) ||
      url.includes(':8000/api');

    let nextInit = init;
    if (isBackendRequest) {
      const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
      const lang = localStorage.getItem('app_language') || 'ar';
      if (!headers.has('Accept-Language')) {
        headers.set('Accept-Language', lang);
      }
      if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
      }
      const token = localStorage.getItem('auth_token');
      if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      nextInit = { ...init, headers };
    }

    const response = await originalFetch(input instanceof Request ? new Request(url, nextInit) : url, nextInit);

    if (isBackendRequest) {
      const isAuthEndpoint = url.endsWith('/login') || url.endsWith('/register');
      if (response.status === 401 && !isAuthEndpoint) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        window.dispatchEvent(new Event('auth-changed'));
        if (window.location.pathname !== '/login') {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = '/login';
        }
      } else if (response.status === 403 && !isAuthEndpoint) {
        try {
          const cloned = response.clone();
          const body = await cloned.json();
          if (body?.code === 'SUBSCRIPTION_SUSPENDED') {
            if (
              window.location.pathname.startsWith('/portal') &&
              window.location.pathname !== '/portal/subscription-expired'
            ) {
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              window.location.href = '/portal/subscription-expired';
            }
          }
        } catch {
          // Non-JSON 403 response, ignore
        }
      }
    }

    return response;
  };
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  const language = typeof window !== 'undefined' ? (localStorage.getItem('app_language') || 'ar') : 'ar';

  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Accept-Language': language,
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
}
