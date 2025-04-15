import { LuLoader } from "react-icons/lu";

export default function Loader() {
    return (
        <div className="flex justify-center items-center h-screen">
            <LuLoader className="animate-spin h-8 w-8" />
        </div>
    );
}