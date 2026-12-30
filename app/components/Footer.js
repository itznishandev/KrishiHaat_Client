"use client";

import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { CROP_CATEGORIES } from "../lib/constants";
import { BrandLogo } from "./ui/Primitives";

function XLogoIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5H16.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.3-3.8 3.8v2.4H8v3h2.5V21h3z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M6.94 8.5H3.56V20h3.38V8.5zM5.25 3.06a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94zM20.44 13.42c0-3.17-1.69-4.65-3.95-4.65-1.82 0-2.64 1-3.1 1.71V8.5h-3.38c.04.96 0 11.5 0 11.5h3.38v-6.42c0-.34.03-.68.13-.93.27-.68.89-1.39 1.93-1.39 1.36 0 1.91 1.04 1.91 2.56V20h3.38v-6.58z" />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="kh-container py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <BrandLogo href="/" />
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-ink-soft">
              Farm-to-home seasonal harvest pre-orders across Bangladesh. Verified
              farmer cooperatives get paid directly before harvest, and city households
              receive traceable produce without middleman markups.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow KrishiHaat on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-canvas text-ink-soft hover:border-brand-500 hover:text-brand-500 transition-colors"
              >
                <XLogoIcon />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow KrishiHaat on Facebook"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-canvas text-ink-soft hover:border-brand-500 hover:text-brand-500 transition-colors"
              >
                <FacebookIcon />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow KrishiHaat on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-canvas text-ink-soft hover:border-brand-500 hover:text-brand-500 transition-colors"
              >
                <LinkedInIcon />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-ink">Platform</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/" className="hover:text-brand-500 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/batches" className="hover:text-brand-500 transition-colors">
                  Harvest Batches
                </Link>
              </li>
              <li>
                <Link
                  href="/ai-assistant"
                  className="hover:text-brand-500 transition-colors"
                >
                  AI Harvest Assistant
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand-500 transition-colors">
                  How KrishiHaat Works
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-brand-500 transition-colors">
                  Become an Operator
                </Link>
              </li>
            </ul>
          </div>

          {/* Crop Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-ink">Crop Categories</h3>
            <ul className="mt-3.5 grid grid-cols-1 gap-2.5 text-sm text-ink-soft">
              {CROP_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(category)}`}
                    className="hover:text-brand-500 transition-colors"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-ink">Contact & Dispatch Desk</h3>
            <ul className="mt-3.5 space-y-3 text-sm text-ink-soft">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-500"
                  strokeWidth={1.75}
                />
                <span>House 22, Road 27, Dhanmondi, Dhaka 1209, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="h-4 w-4 shrink-0 text-brand-500"
                  strokeWidth={1.75}
                />
                <span className="tabular-nums">+880 1711-482910</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-500" strokeWidth={1.75} />
                <span>support@krishihaat.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row">
          <p>© {year} KrishiHaat Agro Collective Bangladesh. All rights reserved.</p>
          <p>Secured payments via SSLCommerz Sandbox · Prices in BDT (৳)</p>
        </div>
      </div>
    </footer>
  );
}
