import Main from "./_components/main";

export const metadata = {
    title: "Mess Menu",
    description: "Mess Menu",

}


export default function MessMenuPublic({params} : {params: {propertyId: string}}) {
    const {propertyId} = params;
    return <Main propertyId={propertyId}/>;
}