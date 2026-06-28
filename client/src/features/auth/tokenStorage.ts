const ACCESS_KEY = 'rn_access';
const REFRESH_KEY = 'rn_refresh';

const getCookie = (name: string): string | null => {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  if (match) {
    return decodeURIComponent(match[2]);
  }
  return null;
};

const setCookie = (name: string, value: string, maxAgeSeconds: number) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax; Secure`;
};

const deleteCookie = (name: string) => {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax; Secure`;
};

export const tokenStorage = {
  getAccess: (): string | null => getCookie(ACCESS_KEY),
  getRefresh: (): string | null => getCookie(REFRESH_KEY),
  set: (access: string, refresh: string): void => {
    // 15 minutes for access token, 7 days for refresh token
    setCookie(ACCESS_KEY, access, 900);
    setCookie(REFRESH_KEY, refresh, 604800);
  },
  clear: (): void => {
    deleteCookie(ACCESS_KEY);
    deleteCookie(REFRESH_KEY);
  },
};
