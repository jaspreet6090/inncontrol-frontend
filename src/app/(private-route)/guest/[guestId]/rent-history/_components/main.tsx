"use client";

import useGetRentHistory from "../_hooks/use-get-rent-history";

export default function Main({ guestId }: { guestId: string }) {
  // Rent history
  const { data: rentHistory } = useGetRentHistory(guestId);

  console.log(rentHistory);
  return (
    <main className=" container pb-16 pt-8">
      <section className="bg-background p-4 lg:p-8 border rounded-lg">
        <h2>Guest Id- {guestId}</h2>
      </section>
    </main>
  );
}
