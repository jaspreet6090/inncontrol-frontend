import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Fragment } from "react";

export default function EditTemplate() {
    return(
        <Fragment>
            <div>
                <Label htmlFor="title" className="mb-1.5">Title</Label>
                <Input id="title" placeholder="Enter your title here..." />
            </div>
            <div>
                <Label htmlFor="message" className="mb-1.5">Message</Label>
                <Textarea id="message" rows={10} className="resize-none min-h-[200px]" placeholder="Enter your message here..." />
            </div>
        </Fragment>
    )
}