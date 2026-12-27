"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Box, Card, Typography, TextField, Button, Alert } from "@mui/material";

import Link from "next/link";

export default function VerifyOTP() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");

    if (!email) {
      setError("Email is missing. Please start again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      // OTP verified. Open new password page.
      router.push(`/reset-password/${data.resetToken}`);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#091534",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 430,
          p: 4,
          borderRadius: 4,
        }}
      >
        <Typography variant="h4" fontWeight="bold" mb={1}>
          Verify OTP
        </Typography>

        <Typography color="text.secondary" mb={3}>
          Enter the 6-digit OTP sent to your email.
        </Typography>

        <Typography variant="body2" color="text.secondary" mb={2}>
          Email: {email}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleVerify}>
          <TextField
            fullWidth
            label="Enter 6-digit OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            slotProps={{
              htmlInput: {
                maxLength: 6,
                inputMode: "numeric",
              },
            }}
            required
            sx={{ mb: 3 }}
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading || otp.length !== 6}
            sx={{
              py: 1.5,
              background: "#4c7cf6",
              "&:hover": {
                background: "#3566df",
              },
            }}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </Button>
        </Box>

        <Typography align="center" sx={{ mt: 3 }}>
          Didn't receive OTP?{" "}
          <Link href="/forgot-password" style={{ color: "#4c7cf6" }}>
            Send Again
          </Link>
        </Typography>

        <Typography align="center" sx={{ mt: 2 }}>
          <Link href="/login" style={{ color: "#4c7cf6" }}>
            Back to Login
          </Link>
        </Typography>
      </Card>
    </Box>
  );
}
