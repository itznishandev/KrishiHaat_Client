"use client";

const DEFAULT_API_URL = "http://localhost:5000/api";
const TOKEN_STORAGE_KEY = "krishihaat_jwt_token";

export function resolveApiBaseUrl() {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;

  if (typeof window !== "undefined") {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if (envUrl && envUrl.trim().length > 0) {
      const clean = envUrl.trim().replace(/\/+$/, "");
      if (!isLocalhost && clean.includes("localhost")) {
        return "/api";
      }
      return clean.endsWith("/api") ? clean : `${clean}/api`;
    }

    if (!isLocalhost) {
      return "/api";
    }
  }

  if (envUrl && envUrl.trim().length > 0) {
    const clean = envUrl.trim().replace(/\/+$/, "");
    if (process.env.VERCEL && clean.includes("localhost")) {
      return `https://${process.env.VERCEL_URL}/api`;
    }
    return clean.endsWith("/api") ? clean : `${clean}/api`;
  }

  return DEFAULT_API_URL;
}

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export async function apiRequest(endpointPath, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const normalizedPath = endpointPath.startsWith("/")
    ? endpointPath
    : `/${endpointPath}`;

  const targetUrl = `${resolveApiBaseUrl()}${normalizedPath}`;

  const response = await fetch(targetUrl, {
    ...options,
    headers,
    credentials: "include",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      payload?.message ||
        payload?.error ||
        `Request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No image selected."));
      return;
    }
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose a valid image file (JPG, PNG, or WEBP)."));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error("Image size must be under 5 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read image file."));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToImgBB(file) {
  const dataUrl = await readFileAsDataUrl(file);
  const publicImgBBKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (publicImgBBKey && publicImgBBKey.trim()) {
    try {
      const base64 = String(dataUrl).replace(/^data:.*;base64,/, "");
      const formData = new FormData();
      formData.append("image", base64);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(
          publicImgBBKey.trim()
        )}`,
        {
          method: "POST",
          body: formData,
        }
      );
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json?.data?.url) {
        return json.data.display_url || json.data.url;
      }
    } catch {
      // fallback to server proxy
    }
  }

  const res = await apiRequest("/upload/imgbb", {
    method: "POST",
    body: JSON.stringify({ imageData: dataUrl }),
  });
  return res.url;
}

export function formatBDT(amount) {
  const num = Math.round(Number(amount) || 0);
  return `৳${num.toLocaleString("en-IN")}`;
}

export function formatKg(kg) {
  const num = Number(kg) || 0;
  return `${num.toLocaleString("en-IN")} kg`;
}

export function formatDate(dateInput, withTime = false) {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function getDaysUntilHarvest(harvestDate) {
  if (!harvestDate) return 0;
  const diffMs = new Date(harvestDate).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}
