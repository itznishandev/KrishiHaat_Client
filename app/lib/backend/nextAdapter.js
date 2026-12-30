import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { config } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { AppError } from "./middlewares/error.middleware.js";
import { User, sanitizeUser } from "./modules/user/user.model.js";
import { seedKrishiHaatDatabase } from "./seed/seedKrishiHaat.js";

let seedChecked = false;

export async function ensureNextDbReady() {
  await connectDB();
  if (!seedChecked) {
    seedChecked = true;
    await seedKrishiHaatDatabase({ force: false }).catch(() => {});
  }
}

export function adaptNextRequest(request, body = {}) {
  const plainHeaders = {};
  request.headers.forEach((val, key) => {
    plainHeaders[key.toLowerCase()] = val;
  });

  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());

  return {
    headers: plainHeaders,
    body,
    query,
    protocol: url.protocol.replace(":", ""),
    get: (name) => plainHeaders[String(name).toLowerCase()],
  };
}

export async function parseRequestBody(request) {
  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      return await request.json();
    }
    if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await request.formData();
      const obj = {};
      for (const [k, v] of formData.entries()) {
        obj[k] = typeof v === "string" ? v : "";
      }
      return obj;
    }
    const text = await request.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      return Object.fromEntries(new URLSearchParams(text).entries());
    }
  } catch {
    return {};
  }
}

export async function requireNextUser(request, allowedRoles = null, requireVerifiedOperator = false) {
  await ensureNextDbReady();

  const authHeader = request.headers.get("authorization") || "";
  let token = "";
  if (authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  }

  if (!token) {
    throw new AppError(401, "Unauthorized: authentication token is missing.");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new AppError(401, "Unauthorized: invalid or expired authentication token.");
  }

  if (!decoded?.email) {
    throw new AppError(401, "Unauthorized: malformed token payload.");
  }

  const dbUser = await User.findOne({ email: String(decoded.email).toLowerCase() });
  if (!dbUser) {
    throw new AppError(401, "Unauthorized: account no longer exists.");
  }

  const cleanUser = sanitizeUser(dbUser);

  if (Array.isArray(allowedRoles) && !allowedRoles.includes(cleanUser.role)) {
    throw new AppError(
      403,
      `Forbidden: ${allowedRoles.join(" or ")} privileges required.`
    );
  }

  if (requireVerifiedOperator && !cleanUser.isVerified) {
    throw new AppError(
      403,
      "Forbidden: your operator account is awaiting admin verification before managing batches."
    );
  }

  return cleanUser;
}

export function handleNextApiError(err) {
  const statusCode =
    err?.statusCode ||
    (err?.name === "ValidationError" ? 400 : err?.code === 11000 ? 409 : 500);

  if (err?.name === "CastError") {
    return NextResponse.json(
      { success: false, message: "Requested resource was not found." },
      { status: 404 }
    );
  }

  let message = err?.message || "Internal server error.";
  if (err?.code === 11000) {
    message = "A record with this unique value already exists.";
  }

  return NextResponse.json({ success: false, message }, { status: statusCode });
}
