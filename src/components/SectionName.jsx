"use client";

import { usePathname } from "next/navigation";

// The section the current page belongs to, as in /dashboard/<section>/...
export default function SectionName() {
  const section = usePathname().split("/")[2] ?? "dashboard";
  return <span className="capitalize">{section}</span>;
}
