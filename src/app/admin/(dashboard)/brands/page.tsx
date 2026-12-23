import React from "react";
import type { Metadata } from "next";
import { AdminBrandsClient } from "@/components/admin/AdminBrandsClient";

export const metadata: Metadata = {
  title: "Manage Brands",
};

export default function AdminBrandsPage() {
  return <AdminBrandsClient />;
}
