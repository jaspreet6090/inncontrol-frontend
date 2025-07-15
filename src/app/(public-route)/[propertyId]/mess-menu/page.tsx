import Main from "./_components/main";

export const metadata = {
    title: "Mess Menu",
    description: "Mess Menu",

}


export default async function MessMenuPublic({ params }: { params: Promise<{ propertyId: string }> }) {
    {
        const { propertyId } = await params;
        return <Main propertyId={propertyId} />;

    }
}