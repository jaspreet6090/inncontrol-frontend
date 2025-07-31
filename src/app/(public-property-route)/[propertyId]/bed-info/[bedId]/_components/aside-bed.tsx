import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

export default function AsideMenu() {
    return (
        <>
            {/* Aside menu visible only on md and above */}
            <aside className="w-46 section-style hidden md:flex flex-col gap-2 sticky top-20 overflow-auto">
                <h2 className="mb-2">Tabs</h2>
                {
                    new Array(5).fill(null).map((_, index) => (
                        <Button
                            key={index}
                            variant="outline"
                            className="w-full"
                        >
                            Button {index + 1}
                        </Button>
                    ))
                }
            </aside>

            {/* Sticky bottom bar for mobile only */}
            <div className="fixed bottom-0 left-0 w-full bg-accent h-14 flex md:hidden items-center justify-center z-50 shadow-md  gap-4">
                {new Array(5).fill(null).map((_, index) => (
                    <Button
                        title="Go to Home"
                        key={index}
                        size={"icon"}
                        variant="outline"
                        className=""
                    >
                        <Home />
                    </Button>
                ))
                }
            </div>
        </>
    );
}
