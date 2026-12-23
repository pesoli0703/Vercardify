import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Vercardify — Gift Card Verification Enquiries",
    template: "%s | Vercardify",
  },
  description:
    "Submit gift card verification enquiries, receive a unique reference number, and track review outcomes securely—without ever sharing redeemable card PINs.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://vercardify.vercel.app"),
  openGraph: {
    title: "Vercardify — Gift Card Verification Enquiries",
    description:
      "Fast, transparent gift card verification enquiry workflow with live reference tracking and official brand balance-check guides.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fffaf3] text-[#181714] antialiased">
        {children}
      </body>
    </html>
  );
}
