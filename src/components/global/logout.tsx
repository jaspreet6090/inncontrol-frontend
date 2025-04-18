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
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

const Logout = <T extends string>({ className , ...props}: { className?: T , open?: boolean,varient ? : number}) => {
  const logout = useLogout(); // ✅ get the logout function

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className={cn(
            "flex w-full  items-center justify-center gap-2 rounded pr-6 text-sm font-normal [&_svg]:size-6!",
            className,
          )}
          size="sm"
          variant="ghost"
        >
          <LuLogOut />
          {
            props.varient === 1 ? (
              props.open && (
                <span>Logout</span>
             
              )
            ):(
              <span>Logout</span>
            )
          }
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6">
        <DialogTitle className="text-center text-xl font-semibold">
          Are you sure you want to logout?
        </DialogTitle>
        <div className="flex items-center justify-center gap-3">
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>

          <DialogClose asChild>
            <Button variant="destructive" onClick={logout}>
              <LuLogOut />
              <span>Logout</span>
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Logout;



 const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return () => {
    if (!useAuthStore.getState().token) {
      toast.error("You are not logged in");
      return;
    }

    useAuthStore.getState().logout();
    queryClient.clear(); // ✅ Clear React Query cache
    toast.success("Logged out successfully");
    router.push("/sign-in");
  };
};