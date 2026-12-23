"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

export default function Home() {
  const [search, setSearch] = useState("");
  const router = useRouter();

  const handleOnBrowseClick = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/signup");
      return;
    }

    router.push(`/browse?search=${encodeURIComponent(search)}`);
  };

  const onSearchClick = () => {
    router.push("/browse");
  };

  const handleGuestLogin = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: "guest@gmail.com",
            password: "guest123",
          }),
        },
      );

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        router.push("/browse");
      }
    } catch (err) {
      console.error("Failed to login as a guest please try again", err);
    }
  };

  return (
    <div className="flex-1 min-h-0 px-5 py-10 sm:px-8 md:px-12 lg:px-16 flex flex-col gap-8 text-center">
      <div className="flex flex-col gap-2 md:gap-5">
        <h1 className="font-bold text-6xl leading-12 md:text-7xl lg:text-8xl tracking-tighter">
          Practice Starts Here!
        </h1>
        <h3 className="font-bold text-2xl md:text-4xl lg:text-5xl leading-5">
          Find and share previous year question papers
        </h3>
      </div>

      <div className="flex items-center justify-between sketchy-border rounded-xl w-full lg:w-[50%] mx-auto">
        <div className="flex items-center w-full  gap-2 px-3 lg:px-5 lg:py-4 py-2">
          <input
            type="text"
            placeholder="Search"
            className="w-full text-lg lg:text-xl focus:outline-none"
          />
        </div>
        <div>
          <button
            onClick={onSearchClick}
            className="bg-black dark-bg-homepage-searachbar px-3 cursor-pointer active:scale-95 transition-all py-2  rounded-xl lg:px-5 lg:py-4 text-lg lg:text-xl  text-white"
          >
            Search
          </button>
        </div>
      </div>

      <div className="flex gap-5 lg:gap-7 justify-center">
        <button
          onClick={handleOnBrowseClick}
          className="px-3 py-2 lg:px-4 lg:py-3 dark-bg-browse-homepage hover:bg-gray-800 bg-black rounded-xl transition-all active:scale-95 cursor-pointer sketchy-border text-white text-lg lg:text-xl"
        >
          Browse Papers
        </button>
        <button
          onClick={handleGuestLogin}
          className="px-3 py-2 lg:px-4 lg:py-3 dark-bg-cag-homepage bg-[#fffef9] active:scale-95 transition-all rounded-xl cursor-pointer sketchy-border text-blck text-lg lg:text-xl"
        >
          Continue as guest
        </button>
      </div>
    </div>
  );
}
