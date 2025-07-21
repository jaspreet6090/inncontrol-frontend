export const metadata = {
    title: "Tenant Profile",
};

export default async function BedInformation({ params }: { params: Promise<{ propertyId: string, bedId: string }> }) {
    const { propertyId, bedId } = await params;
    return (
        <div>


            <p>Property ID: {propertyId}</p><p>Bed ID: {bedId}</p>
        </div>
    );
}