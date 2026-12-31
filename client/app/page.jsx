import Link from "next/link";
import HomePage from "../components/HomePage.jsx";

async function getRecentlyAdded() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/papers/recents?limit=3`,
      { next: { revalidate: 60 } },
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.papers ?? []);
  } catch {
    return [];
  }
}

export default async function Home() {
  const recentlyAddedPapers = await getRecentlyAdded();

  return (
    <div className="flex-1 px-5 py-10 sm:px-8 md:px-12 lg:px-16 flex flex-col text-center">
      <HomePage />

      <div className="flex flex-col gap-6">
        <h2 className="text-5xl lg:text-6xl font-bold">Recently Added</h2>

        {recentlyAddedPapers.length === 0 ? (
          <p className="text-lg md:text-2xl">
            Can't load recent papers right now. The server might be down.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
            {recentlyAddedPapers.map((paper) => (
              <Link
                key={paper.id}
                href={`/papers/${paper.id}}`}
                className="sketchy-border rounded-xl dark-bg-homepage bg-[#fffef9] p-4 flex flex-col gap-3 active:scale-95 transition-all"
              >
                <div key={paper.id} className="mb-4 ">
                  <div className="flex flex-col gap-3">
                    <div className="px-3 sketchy-border rounded-full whitespace-nowrap w-fit">
                      <p className="text-xl lg:text-2xl">{paper.subject}</p>
                    </div>
                    <div>
                      <p className="text-base mt-1 lg:text-md">
                        Class {paper.class}, {paper.exam_name}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div>
                      <h1 className="lg:text-3xl text-2xl">
                        {paper.title.length > 25
                          ? paper.title.slice(0, 25) + "..."
                          : paper.title}
                      </h1>
                    </div>
                    <div>
                      {paper.description !== null && (
                        <p className="text-lg">
                          {paper.description.length > 40
                            ? paper.description.slice(0, 40) + "..."
                            : paper.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-col gap-2">
                      <p className="mx-auto text-base lg:text-lg">
                        {paper.page_count} pages,{" "}
                        {paper.download_count == 1
                          ? paper.download_count + " download"
                          : paper.download_count + " downloads"}
                      </p>
                      <hr className="mt-auto" />
                    </div>
                  </div>

                  <div className="flex justify-between gap-2">
                    <p className="text-sm">
                      Uploaded by{" "}
                      <span className="underline">{paper.uploader_name}</span>
                    </p>
                    <p className="text-sm">
                      {new Date(paper.uploaded_at).toLocaleDateString("en-GB", {
                        day: "2-digit",

                        month: "2-digit",

                        year: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
        <Link
          href="https://github.com/C0nfu5ing-5pring/SolveIt"
          target="_blank"
          className="text-right text-base lg:text-lg underline "
        >
          v(0.9.0-Beta)
        </Link>
      </div>
    </div>
  );
}
