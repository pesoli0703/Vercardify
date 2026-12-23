import React from "react";
import type { Metadata } from "next";
import { AdminMessagesClient } from "@/components/admin/AdminMessagesClient";

export const metadata: Metadata = {
  title: "Support Messages",
};

export default function AdminMessagesPage() {
  return <AdminMessagesClient />;
}
