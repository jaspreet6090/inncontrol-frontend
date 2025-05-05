import Main from "./_components/main";

export const metadata = {
  title: "Rent History",
};

export default async function Page({
  params,
}: {
  params: Promise<{ guestId: string }>;
}) {
  const { guestId } = await params;

  
  return <Main guestId={guestId} />;
}
