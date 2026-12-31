"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { handleAuthError } from "../lib/handleAuthError";
import { toast } from "react-toastify";
import CustomToast from "./CustomToast";

export default function BookmarkButton({ paperId }) {
  const [bookmarked, setBookmarked] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkIsBookmarked = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/papers/bookmarks`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        return;
      }

      const data = await response.json();
      setBookmarked(data.papers.some((p) => p.id === Number(paperId)));
    };

    checkIsBookmarked();
  }, [paperId]);

  const OnAndOffBookmarkButton = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/papers/${paperId}/bookmark`,
      {
        method: bookmarked ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (response.ok) {
      setBookmarked(!bookmarked);
      toast(
        <CustomToast
          msg={bookmarked ? "Bookmarked removed!" : "Bookmark added!"}
        />,
      );
    }

    if (response.status === 400 || response.status === 401) {
      handleAuthError(router);
      return;
    }
  };

  return (
    <button
      onClick={OnAndOffBookmarkButton}
      className="text-lg md:text-xl lg:text-2xl sketchy-border flex items-center justify-center gap-2 bg-dark-btn-green bg-[#7ab8dc] hover:bg-[#6ba1c0] active:scale-95 transition-all mt-2 px-4 py-2 rounded-xl cursor-pointer w-full"
    >
      {bookmarked ? "Bookmarked" : "Bookmark"}
    </button>
  );
}
