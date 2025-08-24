type TTransaction = {
  _id: string;
  amount: number;
  type: "rent" | "mess" | "penalty" | "adjustment" | "security"; // extend if you know fixed types
  method: "Cash" | "Card" | "Online" | string; // extend with other possible values
  date?: string; // ISO date string
  note?: string;
  guestId?: string;
  guestName?: string;
  floorName?: string;
  roomNumber?: string;
  bedNumber?: string;
};
