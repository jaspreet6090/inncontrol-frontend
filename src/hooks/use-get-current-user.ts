import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";

type UseCurrentUserResult = {
  data: TUser | null;
  isLoading: boolean;
  error: string | null;
};

export const useCurrentUser = (): UseCurrentUserResult => {
  const userInStore = useAuthStore((state) => state.user);
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<TUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      if (!mounted) return;

      try {
        setIsLoading(true);

        // Simulate delay to mimic real API
        await new Promise((res) => setTimeout(res, 800));

        if (userInStore) {
          setData(userInStore);
        } else {
          setData(null);
          setError("No user found. Please log in.");
        }
      } catch (err) {
        setError("Failed to load user." + err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [mounted, userInStore]);

  return { data, isLoading, error };
};
