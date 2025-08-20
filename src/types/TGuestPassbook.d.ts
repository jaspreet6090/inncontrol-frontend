type TGuestPassbook = {
  date?: string;
  type?: "Paid" | "Due";
  method?: "UPI" | "Online" | "Cash" | string;
  amount?: number;
  note?: string;
};
