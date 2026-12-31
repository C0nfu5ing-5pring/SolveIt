"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEffect } from "react";

const Page = () => {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [upvotes, setUpvotes] = useState([]);

  useEffect(() => {
    const loadUpvotedPages = async () => {
      const toekn = localStorage.getItem("token");

      if (!toekn) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/papers/upvotes`,
          {
            headers: { Authorization: `Bearer ${toekn}` },
          },
        );

        if (!response.ok) {
          console.error("Token has been expoired:", response.status);
          return;
        }

        const data = await response.json();
        const allUpvotes = data.upvotes;
        setUpvotes(allUpvotes);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadUpvotedPages();
  }, [router]);

  const handlePaperClick = (paper) => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    router.push(`/papers/${paper.id}`);
  };

  return (
    <>
      <div className="flex flex-col gap-5 p-5 rounded-xl sketchy-border">
        <h1 className="text-3xl lg:text-4xl">Your upvotes papers</h1>

        {loading && (
          <p className="text-3xl lg:text-4xl text-center">
            Loading your upvoted papers ....
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {upvotes.map((paper) => {
            const filesizeinmb = (paper.file_size / 1024 / 1024).toFixed(1);
            const filesizeinkb = (paper.file_size / 1024).toFixed(1);

            return (
              <div key={paper.id} className="mb-4 break-inside-avoid">
                <div className="sketchy-border p-4 rounded-xl w-full flex flex-col gap-2 relative">
                  <div className="flex flex-col">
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
                        {paper.title.length > 20
                          ? paper.title.slice(0, 20) + "..."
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
                      <button
                        className="bg-black text-white rounded-2xl sketchy-border py-1 w-full cursor-pointer transition-all hover:bg-white hover:text-black active:scale-95"
                        onClick={() => handlePaperClick(paper)}
                      >
                        <p className="mx-auto text-2xl lg:text-3xl">Open PDF</p>
                      </button>
                      <p className="mx-auto text-base lg:text-lg">
                        {paper.page_count} pages,{" "}
                        {filesizeinmb > 0.6
                          ? filesizeinmb + " MB"
                          : filesizeinkb + " KB"}
                        ,{" "}
                        {paper.download_count == 1
                          ? paper.download_count + " download"
                          : paper.download_count + " downloads"}
                        , {paper.upvote_count}{" "}
                        {paper.upvote_count === 1 ? "upvote" : "upvotes"}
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
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Page;
