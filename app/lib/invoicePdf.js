"use client";

import { jsPDF } from "jspdf";
import { formatDate } from "./api";

export function downloadOrderInvoicePdf(order) {
  if (!order) return;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;

  // Header bar
  doc.setFillColor(27, 107, 58);
  doc.rect(0, 0, pageWidth, 88, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("KrishiHaat", margin, 40);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Direct Farm-to-Home Harvest Pre-Order Receipt", margin, 58);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("INVOICE", pageWidth - margin, 38, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`Ref: ${order.tranId || order._id}`, pageWidth - margin, 56, {
    align: "right",
  });

  // Meta block
  let y = 124;
  doc.setTextColor(20, 27, 22);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("Billed & Delivered To", margin, y);
  doc.text("Harvest Origin & Schedule", pageWidth / 2 + 12, y);

  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(73, 84, 75);
  doc.text(order.buyerName || "Buyer", margin, y);
  doc.text(order.farmName || "Verified Farmer Cooperative", pageWidth / 2 + 12, y);

  y += 15;
  doc.text(order.buyerEmail || "", margin, y);
  doc.text(`Crop: ${order.cropName || ""}`, pageWidth / 2 + 12, y);

  y += 15;
  doc.text(`Phone: ${order.buyerPhone || "—"}`, margin, y);
  doc.text(
    `Expected Harvest: ${formatDate(order.harvestDate)}`,
    pageWidth / 2 + 12,
    y
  );

  y += 15;
  const addrLines = doc.splitTextToSize(
    `${order.deliveryAddress || ""}, ${order.deliveryDistrict || ""}`,
    210
  );
  doc.text(addrLines, margin, y);
  doc.text(
    `Order Date: ${formatDate(order.createdAt, true)}`,
    pageWidth / 2 + 12,
    y
  );

  // Status summary pill row
  y += Math.max(addrLines.length * 13, 24) + 20;
  doc.setFillColor(246, 247, 244);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 36, 6, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(27, 107, 58);
  doc.text(
    `Payment Status: ${String(order.paymentStatus || "paid").toUpperCase()}`,
    margin + 14,
    y + 22
  );
  doc.setTextColor(20, 27, 22);
  doc.text(
    `Order Fulfilment: ${String(order.status || "confirmed").toUpperCase()}`,
    pageWidth - margin - 14,
    y + 22,
    { align: "right" }
  );

  // Line item table header
  y += 60;
  doc.setDrawColor(220, 226, 219);
  doc.setFillColor(238, 241, 236);
  doc.rect(margin, y, pageWidth - margin * 2, 28, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(20, 27, 22);
  doc.text("Harvest Batch Description", margin + 12, y + 18);
  doc.text("Qty (kg)", pageWidth - margin - 170, y + 18, { align: "right" });
  doc.text("Rate (BDT)", pageWidth - margin - 90, y + 18, { align: "right" });
  doc.text("Subtotal", pageWidth - margin - 12, y + 18, { align: "right" });

  // Line item row
  y += 28;
  const itemSubtotal =
    (Number(order.quantityKg) || 0) * (Number(order.pricePerKg) || 0);
  const titleLines = doc.splitTextToSize(order.batchTitle || order.cropName, 250);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(titleLines, margin + 12, y + 20);
  doc.text(`${order.quantityKg} kg`, pageWidth - margin - 170, y + 20, {
    align: "right",
  });
  doc.text(
    `BDT ${Number(order.pricePerKg).toLocaleString("en-IN")}`,
    pageWidth - margin - 90,
    y + 20,
    { align: "right" }
  );
  doc.text(
    `BDT ${itemSubtotal.toLocaleString("en-IN")}`,
    pageWidth - margin - 12,
    y + 20,
    { align: "right" }
  );

  const rowHeight = Math.max(40, titleLines.length * 14 + 20);
  doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

  // Totals breakdown
  y += rowHeight + 22;
  const rightLabelX = pageWidth - margin - 120;
  const rightValX = pageWidth - margin - 12;

  doc.setFontSize(9.5);
  doc.setTextColor(73, 84, 75);
  doc.text("Produce Subtotal", rightLabelX, y, { align: "right" });
  doc.setTextColor(20, 27, 22);
  doc.text(`BDT ${itemSubtotal.toLocaleString("en-IN")}`, rightValX, y, {
    align: "right",
  });

  y += 18;
  doc.setTextColor(73, 84, 75);
  doc.text("Flat Farm-to-Home Delivery", rightLabelX, y, { align: "right" });
  doc.setTextColor(20, 27, 22);
  doc.text(
    `BDT ${Number(order.deliveryCharge || 0).toLocaleString("en-IN")}`,
    rightValX,
    y,
    { align: "right" }
  );

  y += 14;
  doc.line(rightLabelX - 90, y, pageWidth - margin, y);

  y += 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(27, 107, 58);
  doc.text("Total Paid (SSLCommerz)", rightLabelX, y, { align: "right" });
  doc.text(
    `BDT ${Number(order.totalAmount || 0).toLocaleString("en-IN")}`,
    rightValX,
    y,
    { align: "right" }
  );

  // Footer note
  const footerY = doc.internal.pageSize.getHeight() - 56;
  doc.setDrawColor(225, 230, 224);
  doc.line(margin, footerY - 14, pageWidth - margin, footerY - 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(115, 127, 117);
  doc.text(
    "KrishiHaat — Connecting verified Bangladeshi farmer groups straight to urban households without middlemen.",
    margin,
    footerY
  );
  doc.text(
    "Generated electronically; valid without physical signature.",
    margin,
    footerY + 13
  );

  doc.save(`KrishiHaat-Invoice-${order.tranId || order._id}.pdf`);
}
