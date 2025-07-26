import AnimationLoader from "./animation-loader";

export default function NoData({description}: {description?: string}) {
    return (
        <section className="min-h-[40vh] flex items-center justify-center bg-background shadow rounded-lg p-4 lg:p-8">
               <div className="text-center">
               <AnimationLoader className=" h-64"/>
               <h2 className="text-2xl font-bold">{description || "OOPs! No Data Found"}</h2>
               </div>
        </section>
    );
}