import Main from "./_components/main";

type Props = {
    params : Promise<{roomId: string, floorId: string}>
}
export default async function IndividualRoom(props : Props) {
    const param = await props.params;
    const roomId = param.roomId;
    const floorId = param.floorId
    return <Main roomId={roomId} floorId={floorId}/>
}