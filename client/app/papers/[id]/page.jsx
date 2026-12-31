"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import CustomToast from "../../../components/CustomToast.jsx";
import Image from "next/image.js";
import notFound from "../../../public/images/404.png";
import { handleAuthError } from "../../../lib/handleAuthError.js";
import Avatar from "../../../components/Avatar.jsx";
import Link from "next/link.js";
import BookmarkButton from "../../../components/BookmarkButton.jsx";

export default function PaperPage() {
  const { id } = useParams();
  const router = useRouter();
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPaper = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/papers/${id}`,
        );
        const data = await res.json();

        if (data.success) {
          setPaper(data.paper);
        }
      } catch (err) {
        console.error("Failed to fetch paper", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPaper();
  }, [id]);

  const handleDownloadButtonClick = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/papers/${id}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === 400 || res.status === 401) {
        handleAuthError(router);
        return;
      }

      if (!res.ok) {
        throw new Error("Failed to download the file :(");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${paper.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast(<CustomToast msg="Downloaded successfully" />);
    } catch (err) {
      toast(<CustomToast msg="Error during downloading :(" />);
      console.error("Error during downloading :(", err);
    }
  };

  if (loading) {
    return <p className="text-center text-4xl mt-10">Loading paper...</p>;
  }

  if (!paper) {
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

  const filesizeinmb = (paper.file_size / 1024 / 1024).toFixed(1);
  const filesizeinkb = (paper.file_size / 1024).toFixed(1);

  const isIOSDevices =
    typeof navigator !== "undefined" &&
    (/iPad|iPhone/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

  const handleOnReportBtnClick = () => {
    router.push("/report");
  };

  return (
    <div className="flex flex-col md:flex-row gap-5 md:h-[83vh]">
      <button
        onClick={() => router.push("/browse")}
        className="md:hidden text-xl sketchy-border flex items-center justify-center gap-2 border-2 border-black rounded-xl py-2 cursor-pointer active:scale-95 transition-all shrink-0"
      >
        Back
      </button>

      <div className="w-full md:flex-1 h-[75vh] md:h-full sketchy-border rounded-xl overflow-hidden p-1 shrink-0">
        {isIOSDevices ? (
          <a
            href={`${process.env.NEXT_PUBLIC_API_URL}${paper.file_path}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="h-full w-full flex justify-center items-center">
              <p className="text-4xl md:text-6xl lg:text-7xl">
                Click here to open the PDF!
              </p>
            </div>
          </a>
        ) : (
          <iframe
            src={`${process.env.NEXT_PUBLIC_API_URL}${paper.file_path}`}
            className="w-full h-full rounded-xl"
            title={paper.title}
          />
        )}
      </div>

      <div className="w-full md:w-96 sketchy-border p-5 rounded-xl md:overflow-y-auto flex flex-col gap-3 lg:gap-3">
        <h1 className="lg:text-5xl text-4xl leading-10 font-bold">
          {paper.title}
        </h1>

        {paper.description && (
          <p className="text-xl lg:text-2xl ">{paper.description}</p>
        )}

        <div className="flex gap-2 flex-wrap">
          <p className="text-2xl sketchy-border px-2 rounded-full whitespace-nowrap">
            {"Class " + paper.class}
          </p>
          <p className="text-2xl sketchy-border px-2 rounded-full whitespace-nowrap">
            {paper.subject}
          </p>
          <p className="text-2xl sketchy-border px-2 rounded-full whitespace-nowrap">
            {paper.exam_name}
          </p>
          {(paper.exam_name === "State Boards" ||
            paper.exam_name === "State Standardized Tests") && (
            <p className="text-2xl sketchy-border px-2 rounded-full whitespace-nowrap">
              {paper.state}
            </p>
          )}
        </div>

        <hr className="sketchy-divider" />
        <div className="grid grid-cols-2 gap-1">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Size</h1>
            <p className="text-2xl rounded-full whitespace-nowrap">
              {filesizeinmb > 0.6 ? filesizeinmb + " MB" : filesizeinkb + " KB"}
            </p>
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Length</h1>
            <p className="text-2xl rounded-full whitespace-nowrap">
              {paper.page_count} Pages
            </p>
          </div>

          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Downloads</h1>
            <p className="text-2xl">
              {paper.download_count}{" "}
              {paper.download_count !== 1 ? "downloads" : "download"}
            </p>
          </div>

          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Upvotes</h1>
            <p className="text-2xl">
              {paper.upvote_count}{" "}
              {paper.upvote_count === 1 ? "upvote" : "upvotes"}
            </p>
          </div>

          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Date</h1>

            <p className="text-2xl">
              {new Date(paper.uploaded_at).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "2-digit",
              })}
            </p>
          </div>
        </div>
        <hr className="sketchy-divider" />

        <div className="flex flex-col gap-2">
          <div>
            <p className="text-2xl lg:text-3xl font-bold">Uploaded By:</p>

            <div className="flex gap-3">
              <Avatar config={paper.avatar_config} />
              <div>
                <p className="text-4xl  ">{paper.uploader_name}</p>
                <Link
                  href={`/user/${paper.uploaded_by}`}
                  className="text-xl lg:text-2xl underline "
                >
                  View Profile
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <button
              onClick={handleDownloadButtonClick}
              className="text-lg md:text-xl lg:text-2xl sketchy-border flex items-center justify-center gap-2 bg-dark-btn-green bg-[#9EDC7A] hover:bg-[#70c042] active:scale-95 transition-all mt-2 px-4 py-2 rounded-xl cursor-pointer w-full"
            >
              Download
            </button>
            <BookmarkButton paperId={paper.id} />
          </div>
          <button
            onClick={() => router.push("/browse")}
            className="hidden md:flex text-lg md:text-xl lg:text-2xl sketchy-border items-center justify-center gap-2 border-2 border-black rounded-xl py-2 cursor-pointer active:scale-95 transition-all w-full px-5"
          >
            Back
          </button>
          <button
            type="submit"
            onClick={handleOnReportBtnClick}
            className="text-lg md:text-xl bg-dark-btn-green lg:text-2xl sketchy-border w-full bg-[#F05A5A] hover:bg-[#e94b4b] px-6 py-2 rounded-xl cursor-pointer active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Report
          </button>
        </div>
      </div>
    </div>
  );
}
