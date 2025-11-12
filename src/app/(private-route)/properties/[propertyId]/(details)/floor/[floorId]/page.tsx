import Main from "./_components/main";

type Props = {
  params: Promise<{
    floorId: string;
  }>;
};

export default async function IndividualFloor(props: Props) {
  const param = await props.params;
  const floorId = param.floorId;

  return <Main floorId={floorId} />;
}
