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
      buttonComponent={
        <Button variant={"destructive"} className="w-full block">
          Logout
        </Button>
      }
    >
      <Button
        className={cn(
          "flex w-full items-center  [&>svg]:size-6! gap-4  ",
          props.varient === 1  ? "justify-center" : "justify-start",
          className
        )}
        
        variant="ghost"
      >
        <LuLogOut />
        {props.varient === 1 ? (
          props.open && <span className="mr-auto">Logout</span>
        ) : (
          <span className="mr-auto">Logout</span>
        )}
      </Button>
    </ConfirmationDialog>
  );
};

export default Logout;
