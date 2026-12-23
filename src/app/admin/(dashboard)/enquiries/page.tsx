import React from "react";
import type { Metadata } from "next";
import { AdminEnquiriesClient } from "@/components/admin/AdminEnquiriesClient";

export const metadata: Metadata = {
  title: "Manage Enquiries",
};

export default function AdminEnquiriesPage() {
  return <AdminEnquiriesClient />;
}
