import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, Typography, Stack, Box, Chip, Grid } from "@mui/material";
import {
  Public,
  Api,
  Rule,
  Description,
  CheckCircle,
  History,
  ReceiptLong,
  Campaign,
  ArrowDownward,
  ArrowForward,
} from "@mui/icons-material";
import type { ReactNode } from "react";
import { AppLayout } from "@/components/AppLayout";

export const Route = createFileRoute("/architecture")({
  head: () => ({ meta: [{ title: "Architecture · Integrity Engine" }] }),
  component: Page,
});

function Node({
  icon,
  title,
  subtitle,
  color = "#2E5BFF",
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  color?: string;
}) {
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        width: "100%",
        maxWidth: 280,
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            bgcolor: `${color}14`,
            color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{title}</Typography>
          <Typography variant="caption">{subtitle}</Typography>
        </Box>
      </Stack>
    </Box>
  );
}

function Arrow({ horizontal = false }: { horizontal?: boolean }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        color: "text.secondary",
        py: horizontal ? 0 : 0.5,
      }}
    >
      {horizontal ? <ArrowForward fontSize="small" /> : <ArrowDownward fontSize="small" />}
    </Box>
  );
}

function Page() {
  const stack = ["NestJS", "TypeScript", "PostgreSQL", "Prisma", "Jest", "Server-Sent Events"];
  return (
    <AppLayout>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">System Architecture</Typography>
              <Typography variant="caption">
                Request flow from client to immutable audit log.
              </Typography>
              <Box
                sx={{
                  mt: 3,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Node
                  icon={<Public fontSize="small" />}
                  title="Client / AI Service"
                  subtitle="Sends risk signals"
                  color="#0F172A"
                />
                <Arrow />
                <Node
                  icon={<Api fontSize="small" />}
                  title="Decision API"
                  subtitle="NestJS controller · validates payload"
                />
                <Arrow />
                <Node
                  icon={<Rule fontSize="small" />}
                  title="Rule Engine"
                  subtitle="Evaluates rules by priority"
                  color="#6D28D9"
                />
                <Arrow />
                <Node
                  icon={<Description fontSize="small" />}
                  title="Active Versioned Policy"
                  subtitle="Immutable snapshot · v12"
                  color="#0EA5E9"
                />
                <Arrow />
                <Node
                  icon={<CheckCircle fontSize="small" />}
                  title="Decision Output"
                  subtitle="allow · review · block"
                  color="#10B981"
                />
                <Arrow />
                <Node
                  icon={<History fontSize="small" />}
                  title="State Transition"
                  subtitle="pending → final state"
                  color="#F59E0B"
                />
                <Arrow />
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  spacing={2}
                  sx={{ alignItems: "center", width: "100%", justifyContent: "center" }}
                >
                  <Node
                    icon={<ReceiptLong fontSize="small" />}
                    title="Audit Log"
                    subtitle="Append-only · signed"
                    color="#475569"
                  />
                  <Arrow horizontal />
                  <Node
                    icon={<Campaign fontSize="small" />}
                    title="Appeal / Override"
                    subtitle="Manual review surface"
                    color="#EF4444"
                  />
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5}>
            <Card>
              <CardContent>
                <Typography variant="subtitle2">Backend Stack</Typography>
                <Typography variant="caption">Production runtime</Typography>
                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, mt: 2 }}>
                  {stack.map((s) => (
                    <Chip
                      key={s}
                      label={s}
                      sx={{
                        bgcolor: "#0B1220",
                        color: "#E2E8F0",
                        fontWeight: 600,
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: 12,
                      }}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="subtitle2">Design Principles</Typography>
                <Stack spacing={1.5} sx={{ mt: 2 }}>
                  {[
                    ["Auditability first", "Every state change writes a signed audit event."],
                    [
                      "Reproducible decisions",
                      "Policies are versioned snapshots, not live config.",
                    ],
                    ["Explainable enforcement", "Every decision streams a human-readable trace."],
                    ["Recoverable outcomes", "Appeals + overrides as first-class workflows."],
                  ].map(([title, body]) => (
                    <Box
                      key={title}
                      sx={{
                        p: 1.5,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1.5,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {title}
                      </Typography>
                      <Typography variant="caption">{body}</Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </AppLayout>
  );
}
