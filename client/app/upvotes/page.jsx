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
        const allUpvotes = data.papers;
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
      {loading && (
        <p className="text-3xl lg:text-4xl text-center">
          Loading all your upvotes
        </p>
      )}
    </>
  );
};

export default Page;
