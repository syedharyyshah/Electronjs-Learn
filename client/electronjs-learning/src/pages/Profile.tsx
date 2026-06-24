import { useEffect } from "react";
import toast from "react-hot-toast";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { fetchProfile } from "@/features/auth/authApi";
import Loader from "@/components/Loader";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function Profile() {
  const dispatch = useAppDispatch();
  const { user, isLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const loadProfile = async () => {
      const result = await dispatch(fetchProfile());
      if (fetchProfile.rejected.match(result)) {
        toast.error("Failed to load profile");
      }
    };
    void loadProfile();
  }, [dispatch]);

  if (isLoading && !user) {
    return <Loader />;
  }

  if (!user) {
    return null;
  }

  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto mt-10 max-w-lg rounded-xl bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-bold text-indigo-600">
            {getInitials(user.name)}
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-800">{user.name}</h1>
          <p className="mt-1 text-slate-600">{user.email}</p>
        </div>

        <div className="mt-8 space-y-4 border-t border-slate-200 pt-6">
          <div className="flex justify-between">
            <span className="text-sm font-medium text-slate-500">Full Name</span>
            <span className="text-sm text-slate-800">{user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm font-medium text-slate-500">Email</span>
            <span className="text-sm text-slate-800">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm font-medium text-slate-500">Joined</span>
            <span className="text-sm text-slate-800">{joinedDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
