type TGuestPassbook = {
  date: string;
  type: "Debit" | "Credit";
  method: "UPI" | "Online" | "Cash" | string;
  amount: number;
  note?: string;
};
