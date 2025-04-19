import { Metadata } from "next";
import Main from "./_components/main";
type Props = {
    params : Promise<{propertyId: string}>
}

export async function generateMetadata(props: Props) {
    const params = await props.params;
    const { propertyId } = params;
  
    return {
      title: `Property ${propertyId}`,
      description: `Details for property with ID ${propertyId}`,
    };
  }

export default async function IndividualProperty (props: Props) {
    const param = await props.params;
    const propertyId = param.propertyId

    return <Main propertyId={propertyId}/>
}