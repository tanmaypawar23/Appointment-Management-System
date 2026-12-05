"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#4c7cf6",
      dark: "#2f5fd8",
      contrastText: "#ffffff",
    },
    text: {
      primary: "#091534",
    },
  },
});

export const AuthProvider = ({ children }) => {
  return (
    <SessionProvider>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </SessionProvider>
  );
};
