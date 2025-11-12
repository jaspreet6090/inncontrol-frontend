import SetPropertyIdProvider from "@/providers/set-propertyId-provider";

export default async function Layout({ children, params }: { children: React.ReactNode, params: Promise<{ propertyId: string }> }) {
  const param = await params;
  const propertyId = param.propertyId;



  return (
    <SetPropertyIdProvider propertyId={propertyId}>
      {children}
    </SetPropertyIdProvider>
  );
}