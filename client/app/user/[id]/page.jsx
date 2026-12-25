"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import notFound from "../../../public/images/404.png";
import Avatar from "../../../components/Avatar.jsx";

const UserProfileViewPage = () => {
  const params = useParams();
  const userId = params.userId ?? params.id;
  const [user, setUser] = useState(null);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const load = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/papers/user/${userId}`,
        );
        const data = await res.json();
        if (data.success) {
          setUser(data.user);
          setPapers(data.papersFromUser);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);
  if (loading) {
    return <p className="text-center text-4xl mt-10">Loading profile....</p>;
  }

  if (!user) {
    return (
      <div className="flex flex-col h-[80vh] justify-center items-center gap-4">
        <Image src={notFound} alt="user not found" width={400} height={700} />
        <p className="text-2xl text-center">Couldn't find this user</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-5">
      <div className="sketchy-border w-fit mx-auto p-3">
        <div className="flex gap-3 items-center">
          <Avatar config={user.avatar_config} />
          <div>
            <p className="text-4xl">{user.name}</p>
            <p className="text-xl">
              {papers.length} {papers.length === 1 ? "upload" : "uploads"}
            </p>
          </div>
        </div>
      </div>

      <ul className="p-8 flex flex-col gap-3 w-full max-w-xl">
        {papers.length === 0 && (
          <p className="text-2xl text-center">No uploads yet.</p>
        )}
        {papers.map((p) => (
          <li key={p.id} className="sketchy-border p-3">
            <Link href={`/paper/${p.id}`} className="text-2xl underline">
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserProfileViewPage;
