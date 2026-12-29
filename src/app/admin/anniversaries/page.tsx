"use client";

import AnniversaryDirectory from "../../../components/AnniversaryDirectory";

export default function AdminAnniversariesPage() {
  return (
    <AnniversaryDirectory
      adminLayout
      returnHref="/admin"
      returnLabel="Admin dashboard"
    />
  );
}
