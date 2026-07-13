const API_BASE = "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

function clearAuthAndRedirect() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  // Only redirect if not already on an auth page
  if (!window.location.pathname.startsWith("/login") && !window.location.pathname.startsWith("/register")) {
    window.location.href = "/login";
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  // Content-Type: application/json 只在真的有 body 时才带上——Fastify 的默认 JSON
  // body parser 遇到"声明了 json 但 body 为空"(比如 DELETE 收回/无 body 的 POST)会
  // 直接 500(FST_ERR_CTP_EMPTY_JSON_BODY 之外的一个 500 分支),这是 api.delete()
  // 从 S5 起就带的老 bug——curl 测试从不带这个 header 所以一直没暴露,S13 测试
  // 「收回」时经真实浏览器 fetch 才实锤(DELETE /base/builds/:id 500)。
  const headers: Record<string, string> = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    // Global 401 handling — only for protected endpoints (skip auth routes)
    if (res.status === 401 && !path.startsWith("/auth/")) {
      clearAuthAndRedirect();
      throw { error: { code: "UNAUTHORIZED", message: "Session expired, please login again" } };
    }
    const body = await res.json().catch(() => ({ error: { code: "UNKNOWN", message: res.statusText } }));
    throw body;
  }

  return res.json();
}

export const api = {
  get<T>(path: string): Promise<T> {
    return request<T>(path);
  },
  post<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  },
  put<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  },
  patch<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  },
  delete<T>(path: string): Promise<T> {
    return request<T>(path, { method: "DELETE" });
  },
};
