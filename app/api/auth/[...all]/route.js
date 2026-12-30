import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getBetterAuth } from "../../../lib/backend/config/betterAuth.js";
import {
  registerUserService,
  loginUserService,
} from "../../../lib/backend/modules/auth/auth.service.js";
import { User, sanitizeUser } from "../../../lib/backend/modules/user/user.model.js";
import { signAccessToken } from "../../../lib/backend/middlewares/auth.middleware.js";
import { getBetterAuthDb } from "../../../lib/backend/config/db.js";
import {
  ensureNextDbReady,
  parseRequestBody,
  requireNextUser,
  handleNextApiError,
} from "../../../lib/backend/nextAdapter.js";

export async function GET(request, context) {
  const { all = [] } = await context.params;
  const subPath = all.join("/");

  if (subPath === "me") {
    try {
      const user = await requireNextUser(request);
      return NextResponse.json({ success: true, user });
    } catch (err) {
      return handleNextApiError(err);
    }
  }

  await ensureNextDbReady();
  const handler = toNextJsHandler(getBetterAuth());
  return handler.GET(request);
}

export async function POST(request, context) {
  const { all = [] } = await context.params;
  const subPath = all.join("/");

  try {
    if (subPath === "register") {
      await ensureNextDbReady();
      const body = await parseRequestBody(request);
      const result = await registerUserService(body);
      return NextResponse.json(
        {
          success: true,
          message: "Account registered successfully.",
          ...result,
        },
        { status: 201 }
      );
    }

    if (subPath === "login") {
      await ensureNextDbReady();
      const body = await parseRequestBody(request);
      const result = await loginUserService(body);
      return NextResponse.json({
        success: true,
        message: "Logged in successfully.",
        ...result,
      });
    }

    if (subPath === "oauth-sync") {
      await ensureNextDbReady();
      const auth = getBetterAuth();
      const body = await parseRequestBody(request);
      let sessionUser = null;

      try {
        const session = await auth.api.getSession({
          headers: request.headers,
        });
        if (session?.user?.email) {
          sessionUser = session.user;
        }
      } catch {}

      const bodyToken = String(body?.sessionToken || "").trim();
      if (!sessionUser && bodyToken) {
        const rawToken = bodyToken.split(".")[0];
        const db = getBetterAuthDb();
        const sessionDoc = await db.collection("session").findOne({
          $or: [{ token: bodyToken }, { token: rawToken }],
        });
        if (
          sessionDoc &&
          (!sessionDoc.expiresAt || new Date(sessionDoc.expiresAt) > new Date())
        ) {
          sessionUser = await User.findById(sessionDoc.userId).catch(() => null);
        }
      }

      if (!sessionUser?.email) {
        return NextResponse.json(
          { success: false, message: "No active BetterAuth session found." },
          { status: 401 }
        );
      }

      const email = String(sessionUser.email).toLowerCase();
      let userDoc = await User.findOne({ email });
      if (!userDoc) {
        userDoc = await User.create({
          name: sessionUser.name || email.split("@")[0],
          email,
          emailVerified: true,
          image: sessionUser.image || "",
          role: "user",
          district: "Dhaka",
          isVerified: false,
        });
      }

      const cleanUser = sanitizeUser(userDoc);
      const token = signAccessToken(cleanUser);
      return NextResponse.json({
        success: true,
        token,
        user: cleanUser,
      });
    }
  } catch (err) {
    return handleNextApiError(err);
  }

  await ensureNextDbReady();
  const handler = toNextJsHandler(getBetterAuth());
  return handler.POST(request);
}
