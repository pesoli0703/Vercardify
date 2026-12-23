import React from "react";
import type { Metadata } from "next";
import { AdminEnquiryDetailClient } from "@/components/admin/AdminEnquiryDetailClient";

export const metadata: Metadata = {
  title: "Review Enquiry",
};

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminEnquiryDetailClient id={id} />;
}
