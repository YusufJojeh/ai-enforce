import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#2E5BFF", dark: "#1E3FB8", light: "#5B7FFF" },
    secondary: { main: "#0F172A" },
    background: { default: "#F6F8FB", paper: "#FFFFFF" },
    text: { primary: "#0F172A", secondary: "#64748B" },
    success: { main: "#10B981", light: "#D1FAE5", dark: "#047857" },
    warning: { main: "#F59E0B", light: "#FEF3C7", dark: "#B45309" },
    error: { main: "#EF4444", light: "#FEE2E2", dark: "#B91C1C" },
    info: { main: "#3B82F6", light: "#DBEAFE", dark: "#1D4ED8" },
    divider: "#E2E8F0",
  },
  typography: {
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    h4: { fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontWeight: 700, letterSpacing: "-0.01em" },
    h6: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    body2: { fontSize: "0.875rem" },
    caption: { color: "#64748B" },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", border: "1px solid #E2E8F0" },
        elevation0: { border: "none" },
      },
      defaultProps: { elevation: 0 },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { border: "1px solid #E2E8F0" } },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600, borderRadius: 8 },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600, borderRadius: 6 } },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          color: "#64748B",
          fontSize: "0.75rem",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          backgroundColor: "#F8FAFC",
        },
      },
    },
  },
});
