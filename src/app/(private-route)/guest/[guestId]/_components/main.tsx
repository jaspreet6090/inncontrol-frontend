"use client";

export default function Main({ guestId }: { guestId: string }) {
  //guest profile
  return <main className=" container pb-16 pt-8">
    <section className="bg-background p-4 lg:p-8 border rounded-lg">
    <h2>Guest Id- {guestId}</h2>
    </section>
  </main>;
}
