"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import notFound from "../../../public/images/404.png";

const userProfileViewPage = () => {
  const { userId } = useParams();
  const [papers, setPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const fetchUsersPapers = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/papers/user/${userId}`,
        );
        const record = await res.json();
        if (record.success) setPapers(record.papersFromUser);
      } catch (error) {
        console.error(error);
      } finally {
        setPapersLoading(false);
      }
    };
    fetchUsersPapers();
  }, [userId]);

  if (papersLoading) {
    return <p className="text-center text-4xl mt-10">Loading papers....</p>;
  }

  if (papers.length == 0) {
    return (
      <div className="flex flex-col h-[80vh] justify-center items-center gap-4">
        <Image src={notFound} alt="404 Not Found!" width={400} height={700} />
        <p className="text-2xl text-center lg:text-4xl">
          You can't access the website unless my WiFi comes back. So Sorry
        </p>
        <p className="text-xl lg:text-3xl">Meanwhile, you can watch this!</p>
        <a
          target="_blank"
          href="https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ&start_radio=1"
          className="mt-5 border-2 border-black px-4 py-2 uppercase font-bold sketchy-border hover:bg-black hover:text-white transition-colors"
        >
          Watch
        </a>
      </div>
    );
  }

  return (
    <ul>
      {papers.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
};

export default userProfileViewPage;
