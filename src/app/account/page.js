"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useProtectedRoute from "@/app/components/hooks/useProtectedRoute";
import Loading from "@/app/components/loading";
import Profile from "../components/account/profile";
import Bio from "../components/account/bio";

const ProfilePage = () => {
  const { isLoading } = useProtectedRoute("/");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("profile");

  // Set initial tab based on query param when component mounts
  useEffect(() => {
    const tab = searchParams.get("profile")
      ? "profile"
      : searchParams.get("bio")
      ? "bio"
      : "profile";
    setActiveTab(tab);
  }, [searchParams]);

  // Handle tab change and update URL
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    router.push(`/account?${tab}=true`);
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 rounded-lg">
      {/* Tab Navigation */}
      <div
        className="flex space-x-2"
        style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}
      >
        <button
          onClick={() => handleTabChange("profile")}
          className={`w-24 py-2.5 rounded-t-lg font-medium transition-colors duration-200 ${
            activeTab === "profile"
              ? "text-blue-700"
              : "text-gray-600 hover:text-blue-600"
          }`}
        >
          Profile
        </button>
        <button
          onClick={() => handleTabChange("bio")}
          className={`w-24 py-2.5 rounded-t-lg font-medium transition-colors duration-200 ${
            activeTab === "bio"
              ? "text-blue-700"
              : "text-gray-600 hover:text-blue-600"
          }`}
        >
          Bio
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === "profile" && <Profile />}
        {activeTab === "bio" && <Bio />}
      </div>
    </div>
  );
};

export default ProfilePage;
