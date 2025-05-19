import Image from "next/image";
import Link from "next/link";

export default function AllGuest() {
  return (
    <section className="section-style">
      <h2>All Guests</h2>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 mt-8">
        {new Array(12).fill(0).map((_, index) => (
          <Link href={"/"} className="border rounded-lg" key={index}>
            {/* <Image /> */}

            <div className="h-40 border-b flex items-center justify-center bg-accent-foreground rounded-t-lg ">
              <div className="size-32 rounded-full border backdrop:blur-md bg-accent"></div>
            </div>

            <div className="p-4 grid grid-cols-2">
              {[
                {
                  title: "Guest Name",
                  value: "Guest 1",
                },
                {
                  title: "Room Number",
                  value: "Room 1",
                },
              ].map(({ title, value }) => (
                <div key={title}>
                  <p className="text-muted-foreground text-sm">{title}</p>
                  <p className="font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
