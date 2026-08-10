export function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem("access_token");
  const headers = new Headers(options.headers || {});

  if (!token) {
    window.location.href = "/login";
    throw new Error("No access token found. Redirecting to login.");
  }
    headers.set("Authorization", `Bearer ${token}`);
    return fetch(url, { ...options, headers })
};