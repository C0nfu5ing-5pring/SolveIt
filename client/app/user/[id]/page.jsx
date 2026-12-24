"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import notFound from "../../../public/images/404.png";

const UserProfileViewPage = () => {
  const params = useParams();
  const userId = params.userId ?? params.id;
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

  if (papers.length === 0) {
    return (
      <div className="flex flex-col h-[80vh] justify-center items-center gap-4">
        <Image
          src={notFound}
          alt="couldn't find the papers"
          width={400}
          height={700}
        />
        <p className="text-2xl text-center">Couldn't find the papers</p>
      </div>
    );
  }

  return (
    <ul className="p-8">
      {papers.map((p) => (
        <li key={p.id}>
          {p.title} ({p.subject}, Class {p.class})
        </li>
      ))}
    </ul>
  );
};

export default UserProfileViewPage;
