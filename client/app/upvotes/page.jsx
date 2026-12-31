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

  return (
    <>
      <div className="flex flex-col gap-5 p-5 rounded-xl sketchy-border">
        <h1 className="text-3xl lg:text-4xl"> Your Upvoted papers</h1>
        {loading && (
          <p className="text-3xl lg:text-4xl text-center">
            Loading your upvoted papers....
          </p>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {upvotes.map((upvote, key) => {
            return (
              <div key={upvote.id || key} className="mb-4 break-inside-avoid">
                {upvote.id} {upvote.upvote_count}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Page;
