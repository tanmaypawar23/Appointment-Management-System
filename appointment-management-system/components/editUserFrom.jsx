"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

const PASSWORD_RULE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>_\-]).{8,}$/;

export default function EditUserFrom({ id, name, email, phoneNo, role }) {
  const [newName, setNewName] = useState(name ?? "");
  const [newEmail, setNewEmail] = useState(email ?? "");
  const [newPhoneNo, setNewPhoneNo] = useState(phoneNo ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newRole, setNewRole] = useState(role ?? "user");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (newPassword && newPassword !== confirmPassword) {
      setError("Password does not match!");
      return;
    }

    if (newPassword && !PASSWORD_RULE.test(newPassword)) {
      setError(
        "Password needs 8+ characters with uppercase, lowercase, number and special character.",
      );
      return;
    }

    try {
      const res = await fetch(`/api/user/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          newName,
          newEmail,
          newPhoneNo,
          newPassword,
          newRole,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update user.");
      }

      alert("User updated successfully!");

      router.push("/admin-dashboard/user-mangement");
      router.refresh();
    } catch (error) {
      console.error("Update User Error:", error);
      setError(error.message || "Something went wrong.");
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6">
      {/* Form Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
          <h1 className="text-2xl font-bold text-[#17213B]">Edit User</h1>
          <p className="text-sm text-gray-500 mt-1">
            Update user details to edit a user.
          </p>
        </div>

        {/* Form Body */}
        <form className="p-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* First Name */}
            <div>
              <label
                htmlFor="first_name"
                className="block mb-2 text-sm font-semibold text-[#17213B]"
              >
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="first_name"
                placeholder="Enter first name"
                className="w-full px-4 py-3 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
                required
                onChange={(e) => setNewName(e.target.value)}
                value={newName}
              />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="block mb-2 text-sm font-semibold text-[#17213B]"
              >
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                placeholder="Enter phone number"
                className="w-full px-4 py-3 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
                pattern="\+?[0-9]{7,15}"
                maxLength={16}
                onChange={(e) => setNewPhoneNo(e.target.value)}
                value={newPhoneNo}
              />
            </div>
          </div>

          {/* Email */}
          <div className="mb-6">
            <label
              htmlFor="email"
              className="block mb-2 text-sm font-semibold text-[#17213B]"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              placeholder="example@gmail.com"
              className="w-full px-4 py-3 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
              required
              onChange={(e) => setNewEmail(e.target.value)}
              value={newEmail}
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label
              htmlFor="password"
              className="block mb-2 text-sm font-semibold text-[#17213B]"
            >
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="Enter password"
                className="w-full px-4 py-3 pr-12 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
                onChange={(e) => setNewPassword(e.target.value)}
                value={newPassword}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#6C35D8]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="mb-8">
            <label
              htmlFor="confirm_password"
              className="block mb-2 text-sm font-semibold text-[#17213B]"
            >
              Confirm Password
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirm_password"
                placeholder="Confirm your password"
                className="w-full px-4 py-3 pr-12 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
                onChange={(e) => setConfirmPassword(e.target.value)}
                value={confirmPassword}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#6C35D8]"
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <VisibilityOffIcon />
                ) : (
                  <VisibilityIcon />
                )}
              </button>
            </div>
          </div>
          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

          {/* Buttons */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-gray-200 pt-5">
            <button
              type="button"
              onClick={() => {
                setNewName(name);
                setNewEmail(email);
                setNewPhoneNo(phoneNo || "");
                setNewPassword("");
                setConfirmPassword("");
                setNewRole(role);
                setError("");
              }}
              className="px-6 py-3 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              Reset
            </button>

            <button
              type="submit"
              className="px-7 py-3 text-sm font-semibold text-white bg-[#6C35D8] hover:bg-[#5826B5] rounded-lg shadow-sm focus:ring-4 focus:ring-purple-200 transition-all"
            >
              Edit User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
