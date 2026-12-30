"use client";

import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { PreferencesProvider } from "../context/PreferencesContext";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "./Navbar";
import Footer from "./Footer";

function ChromeWrapper({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function PublicShell({ children }) {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <ChromeWrapper>{children}</ChromeWrapper>
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            className: "font-sans text-sm",
          }}
        />
      </AuthProvider>
    </PreferencesProvider>
  );
}
