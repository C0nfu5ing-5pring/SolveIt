"use client";
import { useState, useEffect } from "react";
import laughingCat from "../../public/images/laughingCat.jpg";
import Image from "next/image";
import { toast } from "react-toastify";
import CustomToast from "../../components/CustomToast";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { useRouter } from "next/navigation";
import { handleAuthError } from "../../lib/handleAuthError";
import Avatar from "../../components/Avatar";
import AvatarBuilder from "../../components/AvatarBuilder";
import { useTheme } from "next-themes";
import Link from "next/link.js";

function PasswordFields({ onSubmit, busy, isGuest }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  const submit = async () => {
    const ok = await onSubmit(current, next);
    if (ok) {
      setCurrent("");
      setNext("");
    }
  };

  return (
    <div className="flex gap-2 flex-wrap">
      <div className="sketchy-border rounded-xl">
        <input
          className="text-xl py-1 cursor-pointer px-2"
          type="password"
          placeholder="Current password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
      </div>

      <div className="sketchy-border rounded-xl">
        <input
          className="text-xl py-1 cursor-pointer px-2"
          type="password"
          placeholder="New password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
      </div>

      <button
        disabled={busy || isGuest}
        onClick={submit}
        className="text-lg md:text-xl lg:text-2xl sketchy-border w-fit ml-auto bg-dark-btn-green bg-[#9EDC7A] hover:bg-[#70c042] px-3 py-1 rounded-xl cursor-pointer active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGuest ? "Not allowed for guests" : busy ? "Changing..." : "Change"}
      </button>
    </div>
  );
}

const Page = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState("");
  const [updating, setUpdating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [myPapers, setMyPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(true);
  const [deletePaperId, setDeletePaperId] = useState(null);
  const [showAvatarBuilder, setShowAvatarBuilder] = useState(false);
  const [avatarConfig, setAvatarConfig] = useState(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const router = useRouter();
  const isUserGuest = user?.email === "guest@gmail.com";
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (res.status === 400 || res.status === 401) {
          handleAuthError(router);
          return;
        }

        const data = await res.json();
        if (data.success) {
          setUser(data.user);
          if (data.user.avatar_config) {
            try {
              setAvatarConfig(JSON.parse(data.user.avatar_config));
            } catch (e) {
              setAvatarConfig(null);
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch user", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchMyPapers = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setPapersLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/papers/my-papers`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const data = await res.json();
        if (data.success) {
          setMyPapers(data.papers);
        }
      } catch (err) {
        console.error("Failed to fetch your papers :(", err);
        toast(<CustomToast msg="Failed to fetch papers :(" />);
      } finally {
        setPapersLoading(false);
      }
    };
    fetchMyPapers();
  }, []);

  if (loading) {
    return <p className="text-center text-4xl mt-10">Loading...</p>;
  }

  if (!user) {
    return (
      <div className="flex flex-col h-[80vh] justify-center items-center gap-4">
        <Image src={laughingCat} alt="Laughing Cat" width={400} height={700} />
        <p className="text-2xl text-center lg:text-4xl">
          This guy is trying to access the site without logging in. LOL
        </p>
      </div>
    );
  }

  const handleEmailUpdate = async () => {
    if (!newEmail) {
      toast(<CustomToast msg="Please enter an email address" />);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      toast(<CustomToast msg="Please enter a valid email address" />);
      return;
    }

    const token = localStorage.getItem("token");
    setUpdating(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/update-email`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email: newEmail }),
        },
      );

      if (!res.ok && res.status >= 500) {
        throw new Error("Server error");
      }

      const data = await res.json();
      if (data.success) {
        setUser((prev) => ({ ...prev, email: data.email }));
        setNewEmail("");
        toast(<CustomToast msg="Email updated successfully" />);
      } else {
        toast(<CustomToast msg={data.message} />);
      }
    } catch (err) {
      console.error("Failed to update email", err);
      toast(
        <CustomToast msg="Couldn't reach the server. Check your connection OR, maybe my WiFi isn't working" />,
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleChangePassword = async (currentPassword, newPassword) => {
    if (!currentPassword || !newPassword) return false;

    const token = localStorage.getItem("token");
    setChangingPassword(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        },
      );

      const data = await res.json();
      if (data.success) {
        toast(<CustomToast msg="Password updated successfully" />);
        return true;
      }
      toast(<CustomToast msg={data.message} />);
    } catch (err) {
      console.error("Failed to update password", err);
      toast(
        <CustomToast msg="Couldn't reach the server. Check your connection OR, maybe my WiFi isn't working" />,
      );
    } finally {
      setChangingPassword(false);
    }
    return false;
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast(<CustomToast msg="Please enter your password" />);
      return;
    }

    const token = localStorage.getItem("token");
    setDeleting(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/delete-me`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ password: deletePassword }),
        },
      );

      if (!res.ok && res.status >= 500) {
        throw new Error("Server error");
      }

      const data = await res.json();

      if (data.success) {
        toast(<CustomToast msg="Account deleted successfully" />);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      } else {
        toast(<CustomToast msg={data.message} />);
      }
    } catch (err) {
      console.error("Failed to delete account", err);
      toast(
        <CustomToast msg="Couldn't reach the server. Check your connection." />,
      );
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
      setDeletePassword("");
    }
  };

  const handleDeletePaper = async (paperId) => {
    const token = localStorage.getItem("token");
    setDeletePaperId(paperId);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/papers/${paperId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok && res.status >= 500) {
        throw new Error("Server error :(");
      }

      const data = await res.json();

      if (data.success) {
        setMyPapers((prev) => prev.filter((p) => p.id !== paperId));
        toast(<CustomToast msg="Paper deleted" />);
      } else {
        toast(<CustomToast msg={data.message} />);
      }
    } catch (err) {
      console.error("Failed to delete paper :(", err);
      toast(<CustomToast msg="Couldn't reach server :(" />);
    } finally {
      setDeletePaperId(null);
    }
  };

  const handleOnThemeChange = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <div className=" flex flex-col lg:px-5 gap-5 pb-10">
      <div>
        <h1 className="text-4xl lg:text-5xl">Settings</h1>
        <p className="text-xl lg:text-2xl">
          Manage your account and preferences
        </p>
      </div>
      <div className="columns-1 md:columns-3 lg:columns-3 lg:gap-2">
        <div className="sketchy-border p-5 rounded-xl flex flex-col gap-2 lg:gap-3 mb-5 break-inside-avoid">
          <h1 className="text-2xl lg:text-3xl font-bold">Profile</h1>
          <div className="flex gap-5 lg:gap-10">
            <button
              onClick={() => setShowAvatarBuilder(true)}
              className="relative rounded-full flex items-center cursor-pointer active:scale-95 transition-all justify-center w-20 h-20 lg:w-25 lg:h-25 sketchy-border shrink-0"
            >
              <Avatar config={avatarConfig} size={100} />
              <div className="absolute bg-black text-white z-10 rounded-full right-0 bottom-0 w-fit px-2 ">
                Edit
              </div>
            </button>

            <div className="flex flex-col lg:gap-2 ">
              <p className="text-xl lg:text-2xl font-bold">Name: {user.name}</p>
              <p className="text-xl lg:text-2xl font-bold">
                Email: {user.email}
              </p>
              <p className="text-xl lg:text-2xl font-bold">
                Joined:{" "}
                {new Date(user.created_at).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </p>
              <Link
                href={"/upvotes"}
                className="text-xl lg:text-2xl font-bold underline"
              >
                Papers upvoted by you
              </Link>
            </div>
          </div>
        </div>

        <div className="sketchy-border p-5 rounded-xl flex flex-col gap-2 lg:gap-3 mb-5 break-inside-avoid">
          <h1 className="text-2xl lg:text-3xl font-bold">Account</h1>

          <div className="flex flex-col gap-1 lg:gap-2 ">
            <div className="flex flex-col">
              <p className="text-xl font-bold lg:text-2xl">Email Address</p>
              <div className="sketchy-border px-3 py-1 rounded-xl">
                <p className="text-xl">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-col">
              <p className="text-xl lg:text-2xl font-bold">Change Email</p>

              <div className=" flex items-center w-full gap-3 ">
                <div className="sketchy-border w-full px-3 py-1 rounded-xl ">
                  <input
                    className="text-xl cursor-pointer w-full"
                    type="email"
                    placeholder="Enter new email address"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                </div>

                <button
                  disabled={updating || isUserGuest}
                  onClick={handleEmailUpdate}
                  className="text-lg md:text-xl leading-4 lg:text-2xl py-3 sketchy-border w-fit ml-auto bg-dark-btn-green bg-[#9EDC7A] hover:bg-[#70c042] px-3 rounded-xl cursor-pointer active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUserGuest
                    ? "Not available for guest"
                    : updating
                      ? "Updating..."
                      : "Update"}
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2">
              <p className="text-xl lg:text-2xl font-bold">Change Password</p>
              <PasswordFields
                onSubmit={handleChangePassword}
                busy={changingPassword}
                isGuest={isUserGuest}
              />
            </div>
          </div>
        </div>

        <div className="sketchy-border p-5 rounded-xl flex flex-col gap-2 lg:gap-3 mb-5 break-inside-avoid">
          <h1 className="text-2xl lg:text-3xl font-bold">Theme</h1>
          <div className="flex gap-5">
            <button
              onClick={handleOnThemeChange}
              className="sketchy-border py-2 px-3 rounded-2xl text-lg lg:text-xl cursor-pointer active:scale-95 transition-all hover:bg-black hover:text-white "
            >
              {resolvedTheme === "dark" ? "Switch to Light" : "Switch to Dark"}
            </button>
          </div>
        </div>
      </div>

      <div className="sketchy-border p-5 rounded-xl flex flex-col gap-2 lg:gap-3 mb-5 overflow-y-auto overflow-x-hidden min-w-0 w-full box-border">
        <h1 className="text-2xl lg:text-3xl font-bold">Your Uploads</h1>

        {papersLoading ? (
          <p className="text-lg">Loading your papers...</p>
        ) : myPapers.length === 0 ? (
          <p className="text-lg">You haven't uploaded any papers yet</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 w-full pr-1">
            {myPapers.map((paper) => (
              <div
                key={paper.id}
                onClick={() => router.push(`/papers/${paper.id}`)}
                className="sketchy-border p-5 rounded-xl flex flex-col gap-2 min-w-0 w-full box-border cursor-pointer"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <h1 className="lg:text-3xl text-2xl truncate">
                    {paper.title}
                  </h1>
                  <p className="px-2 text-lg md:text-xl lg:text-2xl sketchy-border w-fit rounded-xl">
                    {paper.subject}
                  </p>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <p className="text-lg md:text-xl lg:text-2xl sketchy-border px-2 rounded-full whitespace-nowrap w-fit">
                    {"Class " + paper.class}
                  </p>
                  <p className="text-lg md:text-xl lg:text-2xl sketchy-border px-2 rounded-full whitespace-nowrap w-fit">
                    {paper.exam_name}
                  </p>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <p className="text-lg md:text-xl lg:text-2xl whitespace-nowrap w-fit">
                    {new Date(paper.uploaded_at).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                    })}
                  </p>
                  <button
                    disabled={deletePaperId === paper.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePaper(paper.id);
                    }}
                    className="sketchy-border px-2 py-2 rounded-xl bg-[#F05A5A] hover:bg-[#e94b4b] text-lg cursor-pointer active:scale-95 transition-all disabled:opacity-50 shrink-0"
                  >
                    {deletePaperId === paper.id ? (
                      "..."
                    ) : (
                      <HugeiconsIcon
                        icon={Delete02Icon}
                        size={24}
                        color="currentColor"
                        strokeWidth={1.5}
                      />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="sketchy-border-del p-5 rounded-xl">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex gap-1 flex-col">
            <h1 className="text-2xl lg:text-3xl font-bold  text-[#e94b4b]">
              Delete Account
            </h1>
            <p className="text-lg lg:text-xl leading-4">
              Once you delete your account, it won't be available again
            </p>
          </div>

          <div>
            <button
              disabled={isUserGuest}
              onClick={() => setShowDeleteModal(true)}
              className="text-lg md:text-xl lg:text-2xl sketchy-border w-fit bg-dark-btn-green  bg-[#F05A5A] hover:bg-[#e94b4b] px-6 py-2 rounded-xl cursor-pointer active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUserGuest ? "Not available for guest" : "Delete account"}
            </button>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-[#17171751] flex items-center justify-center z-50 px-4">
          <div className="sketchy-border-del bg-[#fffef9] p-6 rounded-xl max-w-sm w-full flex flex-col gap-4">
            <h2 className="text-2xl lg:text-3xl">Confirm Delete</h2>
            <p className="text-lg">
              Enter your password to permanently delete your account and all
              uploaded papers.
            </p>
            <input
              type="password"
              placeholder="Your password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="sketchy-border px-3 py-2 rounded-xl text-lg"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="sketchy-border px-4 py-2 rounded-xl text-lg  bg-dark-btn-green cursor-pointer active:scale-95 transition-all disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Forever"}
              </button>
              <button
                className="sketchy-border px-4 bg-[#f05a5a] bg-dark-btn-green hover:bg-[#e94b4b] py-2 rounded-xl text-lg cursor-pointer active:scale-95 transition-all"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletePassword("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showAvatarBuilder && (
        <AvatarBuilder
          currentConfig={avatarConfig}
          onClose={() => setShowAvatarBuilder(false)}
          onSave={(newConfig) => setAvatarConfig(newConfig)}
        />
      )}
    </div>
  );
};

export default Page;
