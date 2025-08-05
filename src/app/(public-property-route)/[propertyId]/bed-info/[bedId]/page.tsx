import Main from "./_components/main";


export const metadata = {
    title: "Tenant Profile",
};

export default async function BedInformation({ params }: { params: Promise<{ propertyId: string, bedId: string }> }) {
    const { bedId,propertyId } = await params;

    return <Main bedId={bedId}  propertyId={propertyId}/>;
}