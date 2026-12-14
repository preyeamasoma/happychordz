"use client";

import { useSearchParams } from "next/navigation";
import { SearchPanel } from "./SearchPanel";

export function SearchRoute() {
  const params = useSearchParams();
  return <SearchPanel initialQuery={params.get("q") ?? ""} />;
}
