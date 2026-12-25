"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import notFound from "../../../public/images/404.png";
import Avatar from "../../../components/Avatar.jsx";

const UserProfileViewPage = () => {
  const params = useParams();
  const userId = params.userId ?? params.id;
  const [user, setUser] = useState(null);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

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

  const handlePaperClick = (paper) => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    router.push(`/papers/${paper.id}`);
  };

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="sketchy-border rounded-xl p-5">
        <h1 className="text-3xl lg:text-4xl font-bold">Profile</h1>
        <br />

        <div className="flex gap-3 items-center">
          <Avatar config={user.avatar_config} />
          <div>
            <p className="text-4xl">{user.name}</p>
            <p className="text-xl">
              Number of papers uploaded: {papers.length}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sketchy-border rounded-xl">
        <h1 className="text-3xl lg:text-4xl font-bold">Uploads</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 w-full mt-5">
          {papers.length === 0 && (
            <p className="text-2xl lg:text-3xl font-bold text-center">
              No uploads yet.
            </p>
          )}

          {papers.map((paper, key) => (
            <div
              key={paper.id || paper.key}
              className="mb-4 break-inside-avoid"
            >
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
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserProfileViewPage;
