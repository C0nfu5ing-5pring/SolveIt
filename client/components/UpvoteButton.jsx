"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import CustomToast from "./CustomToast";

export default function UpvoteButton({ paperId }) {
  const [upvoted, setUpvoted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkIsUpvoted = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/papers/upvotes`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!res.ok) return;

        const data = await res.json();
        setUpvoted(data.upvotes.some((p) => p.id === Number(paperId)));
      } catch (err) {
        console.error(err);
      }
    };

    checkIsUpvoted();
  }, [paperId]);

  const OnAndOffUpvoteButton = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/papers/${paperId}/upvote`,
        {
          method: upvoted ? "DELETE" : "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.ok) {
        setUpvoted(!upvoted);
        toast(
          <CustomToast
            msg={upvoted ? "Removed upvote" : "Upvoted the paper"}
          />,
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <button
      onClick={OnAndOffUpvoteButton}
      className="text-lg md:text-xl lg:text-2xl sketchy-border flex items-center justify-center gap-2 active:scale-95 transition-all mt-2 px-4 py-2 rounded-xl cursor-pointer w-full"
    >
      {upvoted ? "Upvoted" : "Upvote"}
    </button>
  );
}
