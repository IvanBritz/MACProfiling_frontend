"use client";

import AnniversaryDirectory from "../../../components/AnniversaryDirectory";

export default function MemberAnniversariesPage() {
  return (
    <AnniversaryDirectory
      returnHref="/member"
      returnLabel="Membership profile"
    />
  );
}
