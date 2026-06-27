import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Grid,
  Divider,
  LinearProgress,
} from "@mui/material";
import {
  TrendingUp,
  CheckCircleOutlined,
  ErrorOutlined,
  HourglassEmpty,
  SpeedOutlined,
  Storage,
  Memory,
  GavelOutlined,
} from "@mui/icons-material";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { AppLayout, DecisionChip, StateChip } from "@/components/AppLayout";
import { StatCard } from "@/components/StatCard";
import { getOverviewData } from "@/services/decisionApi";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Overview · AI Integrity Rule Engine" }] }),
  component: Page,
});

function Page() {
  const { data, isError } = useQuery({
    queryKey: ["overview"],
    queryFn: getOverviewData,
  });

  if (!data) {
    return (
      <AppLayout>
        {isError ? (
          <Typography color="error">Unable to load overview data.</Typography>
        ) : (
          <LinearProgress aria-label="Loading overview" />
        )}
      </AppLayout>
    );
  }

  const { overview, trend: decisionTrend, recentDecisions: decisions } = data;
  const breakdown = [
    { name: "Allow", value: overview.allow, color: "#10B981" },
    { name: "Review", value: overview.review, color: "#F59E0B" },
    { name: "Block", value: overview.block, color: "#EF4444" },
  ];

  return (
    <AppLayout>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Decisions Today"
            value={overview.totalToday.toLocaleString()}
            icon={<GavelOutlined fontSize="small" />}
            hint={<span style={{ color: "#10B981" }}>▲ 12.4% vs yesterday</span>}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Avg Risk Score"
            value={overview.avgRiskScore.toFixed(1)}
            icon={<TrendingUp fontSize="small" />}
            accent="#F59E0B"
            hint="Across all evaluations today"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Active Policy"
            value={overview.activePolicyVersion}
            icon={<CheckCircleOutlined fontSize="small" />}
            accent="#10B981"
            hint="Activated 6 days ago"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Pending Appeals"
            value={overview.pendingAppeals}
            icon={<HourglassEmpty fontSize="small" />}
            accent="#3B82F6"
            hint="Awaiting ops review"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="subtitle2">Allowed</Typography>
                <DecisionChip value="allow" />
              </Stack>
              <Typography sx={{ fontSize: 26, fontWeight: 700, mt: 1 }}>
                {overview.allow}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(overview.allow / overview.totalToday) * 100}
                sx={{
                  mt: 1.5,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: "#ECFDF5",
                  "& .MuiLinearProgress-bar": { bgcolor: "#10B981" },
                }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="subtitle2">Under Review</Typography>
                <DecisionChip value="review" />
              </Stack>
              <Typography sx={{ fontSize: 26, fontWeight: 700, mt: 1 }}>
                {overview.review}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(overview.review / overview.totalToday) * 100}
                sx={{
                  mt: 1.5,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: "#FFFBEB",
                  "& .MuiLinearProgress-bar": { bgcolor: "#F59E0B" },
                }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="subtitle2">Blocked</Typography>
                <DecisionChip value="block" />
              </Stack>
              <Typography sx={{ fontSize: 26, fontWeight: 700, mt: 1 }}>
                {overview.block}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(overview.block / overview.totalToday) * 100}
                sx={{
                  mt: 1.5,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: "#FEF2F2",
                  "& .MuiLinearProgress-bar": { bgcolor: "#EF4444" },
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack
                direction="row"
                sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}
              >
                <Box>
                  <Typography variant="subtitle2">Decisions by Hour</Typography>
                  <Typography variant="caption">Stacked enforcement effects · last 24h</Typography>
                </Box>
              </Stack>
              <Box sx={{ height: 280, mt: 2 }}>
                <ResponsiveContainer>
                  <BarChart data={decisionTrend} barCategoryGap={10}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="hour"
                      stroke="#94A3B8"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }}
                    />
                    <Bar dataKey="allow" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="review" stackId="a" fill="#F59E0B" />
                    <Bar dataKey="block" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2">Decision Breakdown</Typography>
              <Typography variant="caption">Today, by final effect</Typography>
              <Box sx={{ height: 200, mt: 1 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="value"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {breakdown.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Stack spacing={1} sx={{ mt: 1 }}>
                {breakdown.map((b) => (
                  <Stack
                    key={b.name}
                    direction="row"
                    sx={{ alignItems: "center", justifyContent: "space-between" }}
                  >
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: b.color }} />
                      <Typography variant="body2">{b.name}</Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {b.value}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                Recent Enforcement Decisions
              </Typography>
              <Stack divider={<Divider />} spacing={0}>
                {decisions.slice(0, 5).map((d) => (
                  <Stack
                    key={d.id}
                    direction="row"
                    spacing={2}
                    sx={{ alignItems: "center", py: 1.25 }}
                  >
                    <Box sx={{ minWidth: 140 }}>
                      <Typography
                        variant="body2"
                        sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}
                      >
                        {d.id}
                      </Typography>
                      <Typography variant="caption">
                        {new Date(d.createdAt).toLocaleTimeString()}
                      </Typography>
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {d.subjectId}
                      </Typography>
                      <Typography variant="caption">
                        Matched: {d.matchedRules.join(", ")}
                      </Typography>
                    </Box>
                    <Box sx={{ minWidth: 60, textAlign: "right" }}>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {d.riskScore}
                      </Typography>
                      <Typography variant="caption">risk</Typography>
                    </Box>
                    <DecisionChip value={d.decision} />
                    <StateChip value={d.state} />
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                System Health
              </Typography>
              <Stack spacing={1.5}>
                <HealthRow
                  icon={<SpeedOutlined fontSize="small" />}
                  label="API Latency (p95)"
                  value={`${overview.apiLatencyMs}ms`}
                  status="ok"
                />
                <HealthRow
                  icon={<Storage fontSize="small" />}
                  label="Postgres"
                  value="Healthy"
                  status="ok"
                />
                <HealthRow
                  icon={<Memory fontSize="small" />}
                  label="Rule Engine"
                  value="Healthy"
                  status="ok"
                />
                <HealthRow
                  icon={<ErrorOutlined fontSize="small" />}
                  label="Queue Backlog"
                  value="0 messages"
                  status="ok"
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </AppLayout>
  );
}

function HealthRow({
  icon,
  label,
  value,
  status,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  status: "ok" | "warn" | "err";
}) {
  const color = status === "ok" ? "#10B981" : status === "warn" ? "#F59E0B" : "#EF4444";
  return (
    <Stack
      direction="row"
      sx={{
        alignItems: "center",
        justifyContent: "space-between",
        p: 1.25,
        border: "1px solid #E2E8F0",
        borderRadius: 1.5,
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
        <Box sx={{ color: "text.secondary" }}>{icon}</Box>
        <Typography variant="body2">{label}</Typography>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            bgcolor: color,
            boxShadow: `0 0 0 4px ${color}22`,
          }}
        />
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {value}
        </Typography>
      </Stack>
    </Stack>
  );
}
