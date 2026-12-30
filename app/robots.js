export default function robots() {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://krishihaat-client.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/batches", "/about", "/ai-assistant"],
        disallow: ["/dashboard/", "/payment/", "/api/"],
      },
    ],
    sitemap: `${baseUrl.replace(/\/+$/, "")}/sitemap.xml`,
  };
}
