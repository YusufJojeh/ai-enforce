import { useState, type ReactNode } from "react";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Avatar,
  Chip,
  Divider,
  Stack,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  Gavel,
  Rule,
  Policy as PolicyIcon,
  Campaign,
  ReceiptLong,
  Stream,
  AccountTree,
  Menu as MenuIcon,
  ShieldOutlined,
  NotificationsNoneOutlined,
} from "@mui/icons-material";
import { Link, useRouterState } from "@tanstack/react-router";

const DRAWER_WIDTH = 248;

const nav = [
  { to: "/", label: "Overview", icon: <DashboardIcon fontSize="small" /> },
  { to: "/decisions", label: "Decisions", icon: <Gavel fontSize="small" /> },
  { to: "/rule-engine", label: "Rule Engine", icon: <Rule fontSize="small" /> },
  { to: "/policies", label: "Policies", icon: <PolicyIcon fontSize="small" /> },
  { to: "/appeals", label: "Appeals", icon: <Campaign fontSize="small" /> },
  { to: "/audit-logs", label: "Audit Logs", icon: <ReceiptLong fontSize="small" /> },
  { to: "/streaming", label: "Streaming Explanation", icon: <Stream fontSize="small" /> },
  { to: "/architecture", label: "Architecture", icon: <AccountTree fontSize="small" /> },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = nav.find((n) => (n.to === "/" ? pathname === "/" : pathname.startsWith(n.to)));

  const drawer = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#0B1220",
        color: "#E2E8F0",
      }}
    >
      <Box sx={{ px: 2.5, py: 2.5, display: "flex", alignItems: "center", gap: 1.25 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            bgcolor: "rgba(46,91,255,0.18)",
            color: "#7CA0FF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid rgba(124,160,255,0.3)",
          }}
        >
          <ShieldOutlined fontSize="small" />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2, color: "#F8FAFC" }}>
            Integrity Engine
          </Typography>
          <Typography sx={{ fontSize: 11, color: "#64748B" }}>AI Risk Enforcement</Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.06)" }} />
      <Box sx={{ px: 1.5, py: 1.5, flex: 1 }}>
        <Typography
          sx={{
            px: 1.5,
            py: 1,
            fontSize: 10,
            letterSpacing: "0.1em",
            color: "#475569",
            fontWeight: 600,
          }}
        >
          PLATFORM
        </Typography>
        <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
          {nav.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <ListItemButton
                key={item.to}
                component={Link}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                sx={{
                  borderRadius: 1.5,
                  py: 0.9,
                  px: 1.5,
                  color: active ? "#FFFFFF" : "#94A3B8",
                  bgcolor: active ? "rgba(46,91,255,0.16)" : "transparent",
                  "&:hover": {
                    bgcolor: active ? "rgba(46,91,255,0.22)" : "rgba(255,255,255,0.04)",
                  },
                  position: "relative",
                  "&::before": active
                    ? {
                        content: '""',
                        position: "absolute",
                        left: -6,
                        top: 8,
                        bottom: 8,
                        width: 3,
                        borderRadius: 2,
                        bgcolor: "#7CA0FF",
                      }
                    : {},
                }}
              >
                <ListItemIcon sx={{ minWidth: 32, color: active ? "#7CA0FF" : "#64748B" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{
                    primary: { sx: { fontSize: 13.5, fontWeight: active ? 600 : 500 } },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
      <Box sx={{ p: 2, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: "#2E5BFF", fontSize: 13 }}>OA</Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#F8FAFC" }}>
              ops_admin
            </Typography>
            <Typography sx={{ fontSize: 11, color: "#64748B" }}>Trust &amp; Safety</Typography>
          </Box>
          <Chip
            label="prod"
            size="small"
            sx={{ bgcolor: "rgba(16,185,129,0.15)", color: "#34D399", height: 20, fontSize: 10 }}
          />
        </Stack>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        {isDesktop ? (
          <Drawer
            variant="permanent"
            open
            slotProps={{ paper: { sx: { width: DRAWER_WIDTH, border: "none" } } }}
          >
            {drawer}
          </Drawer>
        ) : (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            slotProps={{ paper: { sx: { width: DRAWER_WIDTH, border: "none" } } }}
          >
            {drawer}
          </Drawer>
        )}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{ bgcolor: "background.paper", borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Toolbar sx={{ gap: 1.5 }}>
            <IconButton
              edge="start"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 12, color: "text.secondary", fontWeight: 500 }}>
                Trust &amp; Safety / {current?.label ?? "Overview"}
              </Typography>
              <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
                {current?.label ?? "Overview"}
              </Typography>
            </Box>
            <Chip
              size="small"
              label="Policy v12 active"
              sx={{
                bgcolor: "rgba(46,91,255,0.08)",
                color: "primary.main",
                border: "1px solid",
                borderColor: "rgba(46,91,255,0.2)",
              }}
            />
            <IconButton size="small">
              <NotificationsNoneOutlined fontSize="small" />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: { xs: 2, md: 3 }, flex: 1 }}>{children}</Box>
      </Box>
    </Box>
  );
}

export function DecisionChip({ value }: { value: "allow" | "review" | "block" }) {
  const map = {
    allow: { bg: "#D1FAE5", fg: "#047857", label: "Allow" },
    review: { bg: "#FEF3C7", fg: "#B45309", label: "Review" },
    block: { bg: "#FEE2E2", fg: "#B91C1C", label: "Block" },
  } as const;
  const s = map[value];
  return (
    <Chip
      size="small"
      label={s.label}
      sx={{ bgcolor: s.bg, color: s.fg, fontWeight: 600, height: 22, fontSize: 11 }}
    />
  );
}

export function StateChip({ value }: { value: string }) {
  const map: Record<string, { bg: string; fg: string }> = {
    allowed: { bg: "#ECFDF5", fg: "#047857" },
    under_review: { bg: "#FFFBEB", fg: "#B45309" },
    blocked: { bg: "#FEF2F2", fg: "#B91C1C" },
    appealed: { bg: "#EFF6FF", fg: "#1D4ED8" },
    overridden: { bg: "#F5F3FF", fg: "#6D28D9" },
    open: { bg: "#EFF6FF", fg: "#1D4ED8" },
    accepted: { bg: "#ECFDF5", fg: "#047857" },
    rejected: { bg: "#FEF2F2", fg: "#B91C1C" },
    active: { bg: "#ECFDF5", fg: "#047857" },
    archived: { bg: "#F1F5F9", fg: "#475569" },
  };
  const s = map[value] ?? { bg: "#F1F5F9", fg: "#475569" };
  return (
    <Chip
      size="small"
      label={value.replace(/_/g, " ")}
      sx={{
        bgcolor: s.bg,
        color: s.fg,
        fontWeight: 600,
        height: 22,
        fontSize: 11,
        textTransform: "capitalize",
      }}
    />
  );
}
