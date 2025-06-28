import useGetAllAnnouncements from "../_hooks/use-get-all-announcements";

export default function PastAnnouncements({
  propertyId,
}: {
  propertyId: string;
}) {
  const { data: announcements } = useGetAllAnnouncements(propertyId);
  return (
    <section className="section-style">
      <h2>Past Announcements</h2>

      <div className="">
        {new Array(10).fill(0).map((_, index) => (
          <div key={index} className="border rounded-lg p-4 my-4">
            <h3 className="text-lg font-bold">Announcement {index + 1}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}
