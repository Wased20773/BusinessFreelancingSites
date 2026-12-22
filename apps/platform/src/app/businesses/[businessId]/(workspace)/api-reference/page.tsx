import ApiReference from "@/components/ui/api-reference/ApiReference";

type ApiReferencePageProps = {
  params: Promise<{ businessId: string }>;
};

// The workspace's API Reference. Shares its content with the public
// /documentation page (components/ui/api-reference/ApiReference.tsx).
export default async function ApiReferencePage({
  params,
}: ApiReferencePageProps) {
  const { businessId } = await params;

  return <ApiReference businessId={businessId} />;
}
