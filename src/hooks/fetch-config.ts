import { useQuery } from "@tanstack/react-query";
import axios from "axios";

type TConfig = {
  currencies: {
    [key: string]: {
      name: string;
      symbol: string;
    };
  };
};

export default function useFetchConfig() {
  return useQuery({
    queryKey: ["fetchConfig"],
    queryFn: async () => {
      const { data } = await axios.get<TConfig>("/config.json");
      return data;
    },
  });
}
