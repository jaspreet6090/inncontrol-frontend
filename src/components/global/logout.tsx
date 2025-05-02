import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LuLogOut } from "react-icons/lu";
import { useLogout } from "@/app/(auth-route)/_hooks/use-logout";
import { ConfirmationDialog } from "../ui/confirmation-dialog";

const Logout = <T extends string>({
  className,
  ...props
}: {
  className?: T;
  open?: boolean;
  varient?: number;
}) => {
  const logout = useLogout();

  return (
    <ConfirmationDialog
      onConfirm={() => {
        if (logout.isPending) return;
        logout.mutate();
      }}
      title="Are you sure you want to logout?"
      description=" "
      buttonComponent={<Button variant={"destructive"} className="w-full">Logout</Button>}
    >
      <Button
        className={cn(
          "flex w-full  items-center justify-center gap-2 rounded pr-6 text-sm font-normal [&_svg]:size-6!",
          className
        )}
        size="sm"
        variant="ghost"
      >
        <LuLogOut />
        {props.varient === 1 ? (
          props.open && <span>Logout</span>
        ) : (
          <span>Logout</span>
        )}
      </Button>
    </ConfirmationDialog>
  );
};

export default Logout;
