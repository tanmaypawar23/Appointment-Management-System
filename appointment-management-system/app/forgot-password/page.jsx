"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Card, Typography, TextField, Button, Alert } from "@mui/material";
import Link from "next/link";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      // Navigate to OTP verification page.
      router.push(
        `/verify-otp?email=${encodeURIComponent(email.trim().toLowerCase())}`,
      );
    } catch (err) {
      setError("Something went wrong.");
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
          Forgot Password?
        </Typography>

        <Typography color="text.secondary" mb={3}>
          We will send a 6-digit OTP to your registered email address.
        </Typography>

        {message && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {message}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 3 }}
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              py: 1.5,
              background: "#4c7cf6",
            }}
          >
            {loading ? "Sending OTP..." : "Send OTP"}
          </Button>
        </Box>

        <Typography align="center" sx={{ mt: 3 }}>
          <Link href="/login" style={{ color: "#4c7cf6" }}>
            Back to Login
          </Link>
        </Typography>
      </Card>
    </Box>
  );
}
