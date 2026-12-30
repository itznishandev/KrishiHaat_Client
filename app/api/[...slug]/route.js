import { NextResponse } from "next/server";
import { config } from "../../lib/backend/config/env.js";
import {
  BANGLADESH_DISTRICTS,
  CROP_CATEGORIES,
} from "../../lib/backend/constants/districts.js";
import {
  ensureNextDbReady,
  adaptNextRequest,
  parseRequestBody,
  requireNextUser,
  handleNextApiError,
} from "../../lib/backend/nextAdapter.js";
import {
  updateProfileService,
  getUserDashboardStatsService,
  getAdminUsersService,
  verifyOperatorService,
  getAdminDashboardStatsService,
} from "../../lib/backend/modules/user/user.service.js";
import {
  getCropsService,
  createCropService,
  updateCropService,
  deleteCropService,
} from "../../lib/backend/modules/crop/crop.service.js";
import {
  getPublicBatchesService,
  getBatchByIdService,
  createBatchService,
  updateBatchService,
  deleteBatchService,
  updateBatchStatusService,
  getOperatorBatchesService,
  getBatchOrdersForOperatorService,
  getOperatorStatsService,
  getAdminBatchesService,
} from "../../lib/backend/modules/batch/batch.service.js";
import {
  createPreOrderAndInitPaymentService,
  getMyOrdersService,
  submitOrderReviewService,
} from "../../lib/backend/modules/order/order.service.js";
import {
  processPaymentSuccessService,
  processPaymentFailOrCancelService,
  getMyPaymentsService,
  getAdminPaymentsService,
  getTransactionSummaryService,
} from "../../lib/backend/modules/payment/payment.service.js";
import {
  harvestAssistantChatService,
  generateStorageAndRecipeTipsService,
  operatorBatchAdvisorService,
} from "../../lib/backend/modules/ai/ai.service.js";

async function dispatchRequest(request, context) {
  const { slug = [] } = await context.params;
  const method = request.method.toUpperCase();
  const path = slug.join("/");
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());

  try {
    await ensureNextDbReady();

    // Health & Meta
    if (method === "GET" && path === "health") {
      return NextResponse.json({
        success: true,
        status: "healthy",
        timestamp: new Date().toISOString(),
      });
    }
    if (method === "GET" && path === "meta/constants") {
      return NextResponse.json({
        success: true,
        districts: BANGLADESH_DISTRICTS,
        categories: CROP_CATEGORIES,
      });
    }

    // ImgBB upload proxy
    if (method === "POST" && path === "upload/imgbb") {
      const body = await parseRequestBody(request);
      const imageData = String(body?.imageData || "").trim();
      if (!imageData) {
        return NextResponse.json(
          { success: false, message: "imageData is required." },
          { status: 400 }
        );
      }
      if (!config.imgbbApiKey) {
        return NextResponse.json({ success: true, url: imageData });
      }
      const base64 = imageData.replace(/^data:.*;base64,/, "");
      const form = new URLSearchParams({ image: base64 });
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(
          config.imgbbApiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: form.toString(),
        }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        return NextResponse.json(
          { success: false, message: "ImgBB upload failed." },
          { status: 502 }
        );
      }
      return NextResponse.json({
        success: true,
        url: json.data.display_url || json.data.url,
      });
    }

    // CROPS
    if (path === "crops" && method === "GET") {
      const crops = await getCropsService(query);
      return NextResponse.json({ success: true, crops });
    }
    if (path === "crops" && method === "POST") {
      await requireNextUser(request, ["admin"]);
      const body = await parseRequestBody(request);
      const crop = await createCropService(body);
      return NextResponse.json(
        { success: true, message: "Crop added successfully.", crop },
        { status: 201 }
      );
    }
    if (slug[0] === "crops" && slug.length === 2) {
      await requireNextUser(request, ["admin"]);
      if (method === "PATCH") {
        const body = await parseRequestBody(request);
        const crop = await updateCropService(slug[1], body);
        return NextResponse.json({
          success: true,
          message: "Crop updated successfully.",
          crop,
        });
      }
      if (method === "DELETE") {
        const result = await deleteCropService(slug[1]);
        return NextResponse.json({
          success: true,
          message: "Crop deleted successfully.",
          ...result,
        });
      }
    }

    // BATCHES
    if (path === "batches" && method === "GET") {
      const data = await getPublicBatchesService(query);
      return NextResponse.json({ success: true, ...data });
    }
    if (path === "batches" && method === "POST") {
      const user = await requireNextUser(request, ["operator"], true);
      const body = await parseRequestBody(request);
      const batch = await createBatchService(user, body);
      return NextResponse.json(
        {
          success: true,
          message: "Harvest batch created successfully.",
          batch,
        },
        { status: 201 }
      );
    }
    if (path === "batches/operator/my" && method === "GET") {
      const user = await requireNextUser(request, ["operator"]);
      const batches = await getOperatorBatchesService(user.email);
      return NextResponse.json({ success: true, batches });
    }
    if (slug[0] === "batches" && slug.length === 3 && slug[2] === "orders" && method === "GET") {
      const user = await requireNextUser(request, ["operator"]);
      const data = await getBatchOrdersForOperatorService(user.email, slug[1]);
      return NextResponse.json({ success: true, ...data });
    }
    if (slug[0] === "batches" && slug.length === 3 && slug[2] === "status" && method === "PATCH") {
      const user = await requireNextUser(request, ["operator"], true);
      const body = await parseRequestBody(request);
      const result = await updateBatchStatusService(user, slug[1], body?.status);
      return NextResponse.json({
        success: true,
        message: `Batch marked as ${result.batch.status}.`,
        ...result,
      });
    }
    if (slug[0] === "batches" && slug.length === 2) {
      if (method === "GET") {
        const data = await getBatchByIdService(slug[1]);
        return NextResponse.json({ success: true, ...data });
      }
      if (method === "PATCH") {
        const user = await requireNextUser(request, ["operator"], true);
        const body = await parseRequestBody(request);
        const batch = await updateBatchService(user, slug[1], body);
        return NextResponse.json({
          success: true,
          message: "Harvest batch updated successfully.",
          batch,
        });
      }
      if (method === "DELETE") {
        const user = await requireNextUser(request, ["operator"]);
        const result = await deleteBatchService(user, slug[1]);
        return NextResponse.json({
          success: true,
          message: "Harvest batch deleted successfully.",
          ...result,
        });
      }
    }

    // OPERATOR
    if (path === "operator/stats" && method === "GET") {
      const user = await requireNextUser(request, ["operator"]);
      const stats = await getOperatorStatsService(user.email);
      return NextResponse.json({ success: true, stats });
    }
    if (path === "operator/batches" && method === "GET") {
      const user = await requireNextUser(request, ["operator"]);
      const batches = await getOperatorBatchesService(user.email);
      return NextResponse.json({ success: true, batches });
    }

    // ORDERS & PAYMENT INIT
    if ((path === "orders" || path === "payment/init") && method === "POST") {
      const user = await requireNextUser(request, ["user"]);
      const body = await parseRequestBody(request);
      const adaptedReq = adaptNextRequest(request, body);
      const result = await createPreOrderAndInitPaymentService(
        user,
        body,
        adaptedReq
      );
      return NextResponse.json(
        {
          success: true,
          message: "Pre-order created. Redirecting to SSLCommerz.",
          ...result,
        },
        { status: 201 }
      );
    }
    if (path === "orders/my" && method === "GET") {
      const user = await requireNextUser(request, ["user"]);
      const orders = await getMyOrdersService(user.email, query.status);
      return NextResponse.json({ success: true, orders });
    }
    if (slug[0] === "orders" && slug.length === 3 && slug[2] === "review" && method === "PATCH") {
      const user = await requireNextUser(request, ["user"]);
      const body = await parseRequestBody(request);
      const order = await submitOrderReviewService(user.email, slug[1], body);
      return NextResponse.json({
        success: true,
        message: "Thank you! Your harvest review has been published.",
        order,
      });
    }

    // SSLCOMMERZ CALLBACKS & PAYMENTS
    if (path === "payment/success" && (method === "POST" || method === "GET")) {
      const body = method === "POST" ? await parseRequestBody(request) : {};
      const payload = { ...query, ...body };
      const adaptedReq = adaptNextRequest(request, payload);
      const { redirectUrl } = await processPaymentSuccessService(
        payload,
        adaptedReq
      );
      return NextResponse.redirect(redirectUrl, 303);
    }
    if (path === "payment/fail" && (method === "POST" || method === "GET")) {
      const body = method === "POST" ? await parseRequestBody(request) : {};
      const payload = { ...query, ...body };
      const adaptedReq = adaptNextRequest(request, payload);
      const { redirectUrl } = await processPaymentFailOrCancelService(
        payload,
        "FAILED",
        adaptedReq
      );
      return NextResponse.redirect(redirectUrl, 303);
    }
    if (path === "payment/cancel" && (method === "POST" || method === "GET")) {
      const body = method === "POST" ? await parseRequestBody(request) : {};
      const payload = { ...query, ...body };
      const adaptedReq = adaptNextRequest(request, payload);
      const { redirectUrl } = await processPaymentFailOrCancelService(
        payload,
        "CANCELLED",
        adaptedReq
      );
      return NextResponse.redirect(redirectUrl, 303);
    }
    if (path === "payment/ipn" && method === "POST") {
      const body = await parseRequestBody(request);
      const payload = { ...query, ...body };
      const adaptedReq = adaptNextRequest(request, payload);
      const st = String(payload.status || "").toUpperCase();
      if (st === "VALID" || st === "VALIDATED") {
        await processPaymentSuccessService(payload, adaptedReq);
      } else if (st === "CANCELLED") {
        await processPaymentFailOrCancelService(payload, "CANCELLED", adaptedReq);
      } else if (st === "FAILED") {
        await processPaymentFailOrCancelService(payload, "FAILED", adaptedReq);
      }
      return NextResponse.json({ success: true, received: true });
    }
    if (
      slug[0] === "payment" &&
      slug[1] === "transaction" &&
      slug[2] &&
      method === "GET"
    ) {
      const data = await getTransactionSummaryService(slug[2]);
      return NextResponse.json({ success: true, ...data });
    }
    if (path === "payments/my" && method === "GET") {
      const user = await requireNextUser(request, ["user"]);
      const payments = await getMyPaymentsService(user.email);
      return NextResponse.json({ success: true, payments });
    }

    // USER PROFILE & STATS
    if ((path === "users/profile" || path === "user/profile") && method === "PATCH") {
      const user = await requireNextUser(request);
      const body = await parseRequestBody(request);
      const updated = await updateProfileService(user.email, body);
      return NextResponse.json({
        success: true,
        message: "Profile updated successfully.",
        user: updated,
      });
    }
    if ((path === "user/stats" || path === "users/stats") && method === "GET") {
      const user = await requireNextUser(request, ["user"]);
      const stats = await getUserDashboardStatsService(user.email);
      return NextResponse.json({ success: true, stats });
    }

    // ADMIN
    if (path === "admin/stats" && method === "GET") {
      await requireNextUser(request, ["admin"]);
      const stats = await getAdminDashboardStatsService();
      return NextResponse.json({ success: true, stats });
    }
    if (path === "admin/users" && method === "GET") {
      await requireNextUser(request, ["admin"]);
      const users = await getAdminUsersService(query);
      return NextResponse.json({ success: true, users });
    }
    if (
      slug[0] === "admin" &&
      slug[1] === "users" &&
      slug[2] &&
      slug[3] === "verify" &&
      method === "PATCH"
    ) {
      await requireNextUser(request, ["admin"]);
      const body = await parseRequestBody(request);
      const explicit =
        typeof body?.isVerified === "boolean" ? body.isVerified : undefined;
      const user = await verifyOperatorService(slug[2], explicit);
      return NextResponse.json({
        success: true,
        message: user.isVerified
          ? "Operator verified successfully."
          : "Operator verification revoked.",
        user,
      });
    }
    if (path === "admin/batches" && method === "GET") {
      await requireNextUser(request, ["admin"]);
      const batches = await getAdminBatchesService(query);
      return NextResponse.json({ success: true, batches });
    }
    if (path === "admin/payments" && method === "GET") {
      await requireNextUser(request, ["admin"]);
      const data = await getAdminPaymentsService(query);
      return NextResponse.json({ success: true, ...data });
    }

    // AI (GOOGLE GEMINI)
    if (path === "ai/chat" && method === "POST") {
      const body = await parseRequestBody(request);
      const result = await harvestAssistantChatService(body);
      return NextResponse.json({ success: true, ...result });
    }
    if (path === "ai/buyer-assist" && method === "POST") {
      await requireNextUser(request, ["user"]);
      const body = await parseRequestBody(request);
      const result = await harvestAssistantChatService(body);
      return NextResponse.json({ success: true, ...result });
    }
    if (path === "ai/tips" && method === "POST") {
      const body = await parseRequestBody(request);
      const result = await generateStorageAndRecipeTipsService(body);
      return NextResponse.json({ success: true, ...result });
    }
    if (path === "ai/operator-assist" && method === "POST") {
      const user = await requireNextUser(request, ["operator"]);
      const body = await parseRequestBody(request);
      const result = await operatorBatchAdvisorService({
        ...body,
        farmName: user.farmName || body?.farmName,
      });
      return NextResponse.json({ success: true, ...result });
    }

    return NextResponse.json(
      { success: false, message: `Route not found: ${method} /api/${path}` },
      { status: 404 }
    );
  } catch (err) {
    return handleNextApiError(err);
  }
}

export const GET = dispatchRequest;
export const POST = dispatchRequest;
export const PATCH = dispatchRequest;
export const PUT = dispatchRequest;
export const DELETE = dispatchRequest;
