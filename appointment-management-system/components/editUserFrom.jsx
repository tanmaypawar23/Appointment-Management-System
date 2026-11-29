"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EditUserFrom({ id, name, email, phoneNo, role }) {
  const [newName, setNewName] = useState(name);
  const [newEmail, setNewEmail] = useState(email);
  const [newPhoneNo, setNewPhoneNo] = useState(phoneNo);
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState(role);

  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      alert("Password does not match!");
      return;
    }
    try {
      const res = await fetch(`http://localhost:3000/api/user/${id}`, {
        method: "PUT",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          newName,
          newEmail,
          newPhoneNo,
          newPassword,
          newRole,
        }),
      });
      if (!res.ok) {
        throw new Error("Failed to update topic");
      }
      router.refresh();
      router.push("/admin-dashboard/user-mangement");
    } catch (error) {}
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
                First Name <span className="text-red-500">*</span>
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
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                id="phone"
                placeholder="Enter phone number"
                className="w-full px-4 py-3 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
                required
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
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="password"
              placeholder="Enter password"
              className="w-full px-4 py-3 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
              onChange={(e) => setNewPassword(e.target.value)}
              value={newPassword}
            />
          </div>

          {/* Confirm Password */}
          <div className="mb-8">
            <label
              htmlFor="confirm_password"
              className="block mb-2 text-sm font-semibold text-[#17213B]"
            >
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              onChange={(e) => setConfirmPassword(e.target.value)}
              type="password"
              id="confirm_password"
              placeholder="Confirm your password"
              className="w-full px-4 py-3 text-sm text-gray-800 bg-white border border-gray-300 rounded-lg outline-none transition-all focus:border-[#6C35D8] focus:ring-2 focus:ring-purple-100 placeholder:text-gray-400"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-gray-200 pt-5">
            <button
              type="reset"
              className="px-6 py-3 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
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
