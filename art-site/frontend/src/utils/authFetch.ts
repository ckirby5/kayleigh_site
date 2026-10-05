import { ACCESS_TOKEN_KEY } from "./tokenConst";

export function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  const headers = new Headers(options.headers || {});

  if (!token) {
    window.location.href = "/login";
    throw new Error("No access token found. Redirecting to login.");
  }
    headers.set("Authorization", `Bearer ${token}`);
    return fetch(url, { ...options, headers }).then(response => {
      if (response.status === 401) {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        window.location.href = "/login";
        throw new Error("Unauthorized. Redirecting to login.");
      }
      return response;
    });
}