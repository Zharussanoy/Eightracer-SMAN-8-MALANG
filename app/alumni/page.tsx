import { Suspense } from "react";
import { redirect } from "next/navigation";

async function AlumniRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === "string") {
      params.set(key, value);
    } else if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, v));
    }
  }

  const queryString = params.toString();
  redirect(
    queryString ? `/direktori-alumni?${queryString}` : "/direktori-alumni"
  );
  return null;
}

export default function AlumniRedirectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={null}>
      <AlumniRedirect searchParams={searchParams} />
    </Suspense>
  );
}
