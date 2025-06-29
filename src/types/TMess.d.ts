type TDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type TMealType = "veg" | "non-veg";

type TMealEntry = {
  type: TMealType;
  options: string[];
};

type TMeal = {
  name: string; // e.g., "breakfast", "brunch", "lunch"
  description?: string;
  timing: {
    start: string;
    end: string;
  };
  entries: TMealEntry[]; // veg and/or non-veg
  status: "active" | "inactive";
};

type TMessSchedule = {
  day: TDay;
  meals: TMeal[];
};

type TMess = {
  _id: string;
  propertyId: string;
  messSchedule: TMessSchedule[];
};
