import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Card,
  CardContent,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Stack,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Drawer,
  Box,
  Divider,
  IconButton,
  Tabs,
  Tab,
  Chip,
  Tooltip,
  LinearProgress,
} from "@mui/material";
import { Search, Close, FiberManualRecord } from "@mui/icons-material";
import { AppLayout, DecisionChip, StateChip } from "@/components/AppLayout";
import { JsonView } from "@/components/JsonView";
import { getDecisions } from "@/services/decisionApi";
import type { Decision } from "@/types/domain";

export const Route = createFileRoute("/decisions")({
  head: () => ({ meta: [{ title: "Decisions · Integrity Engine" }] }),
  component: Page,
});

function Page() {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Decision | null>(null);
  const { data: decisions = [], isLoading } = useQuery({
    queryKey: ["decisions"],
    queryFn: getDecisions,
  });
  const filtered = decisions.filter(
    (d) =>
      d.id.toLowerCase().includes(q.toLowerCase()) ||
      d.subjectId.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppLayout>
      <Card>
        <CardContent>
          {isLoading && <LinearProgress aria-label="Loading decisions" sx={{ mb: 2 }} />}
          <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 2 }}>
            <Typography variant="subtitle2" sx={{ flex: 1 }}>
              {filtered.length} decisions
            </Typography>
            <TextField
              size="small"
              placeholder="Search by ID or subject"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ width: 280 }}
            />
            <Tooltip title="Backend action coming soon">
              <span>
                <Button variant="outlined" size="small" disabled>
                  Export
                </Button>
              </span>
            </Tooltip>
          </Stack>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Decision ID</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Risk</TableCell>
                <TableCell>Decision</TableCell>
                <TableCell>State</TableCell>
                <TableCell>Policy</TableCell>
                <TableCell>Matched Rules</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.id} hover>
                  <TableCell sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>
                    {d.id}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{d.subjectId}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                      <FiberManualRecord
                        sx={{
                          fontSize: 10,
                          color:
                            d.riskScore >= 80
                              ? "#EF4444"
                              : d.riskScore >= 50
                                ? "#F59E0B"
                                : "#10B981",
                        }}
                      />
                      <span>{d.riskScore}</span>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <DecisionChip value={d.decision} />
                  </TableCell>
                  <TableCell>
                    <StateChip value={d.state} />
                  </TableCell>
                  <TableCell>{d.policyVersion}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                      {d.matchedRules.map((r) => (
                        <Chip
                          key={r}
                          label={r}
                          size="small"
                          sx={{ height: 18, fontSize: 10, bgcolor: "#F1F5F9" }}
                        />
                      ))}
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ color: "text.secondary", fontSize: 12 }}>
                    {new Date(d.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setSelected(d)}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Drawer
        anchor="right"
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        slotProps={{ paper: { sx: { width: { xs: "100%", md: 560 } } } }}
      >
        {selected && <DetailPanel d={selected} onClose={() => setSelected(null)} />}
      </Drawer>
    </AppLayout>
  );
}

function DetailPanel({ d, onClose }: { d: Decision; onClose: () => void }) {
  const [tab, setTab] = useState(0);
  return (
    <Box>
      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: "center", p: 2.5, borderBottom: "1px solid", borderColor: "divider" }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontSize: 12, color: "text.secondary" }}>Decision</Typography>
          <Typography
            sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 14, fontWeight: 600 }}
          >
            {d.id}
          </Typography>
        </Box>
        <DecisionChip value={d.decision} />
        <StateChip value={d.state} />
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </Stack>
      <Box sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={3} sx={{ mb: 2 }}>
          <Box>
            <Typography variant="caption">Subject</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {d.subjectId}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption">Risk Score</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {d.riskScore}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption">Policy</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {d.policyVersion}
            </Typography>
          </Box>
        </Stack>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}
        >
          <Tab label="Input" sx={{ textTransform: "none", minHeight: 40 }} />
          <Tab label="Explanation" sx={{ textTransform: "none", minHeight: 40 }} />
          <Tab label="Timeline" sx={{ textTransform: "none", minHeight: 40 }} />
          <Tab label="Audit" sx={{ textTransform: "none", minHeight: 40 }} />
        </Tabs>
        {tab === 0 && (
          <>
            <Typography variant="caption">Request input JSON</Typography>
            <Box sx={{ mt: 1 }}>
              <JsonView data={d.input} />
            </Box>
            <Typography variant="caption" sx={{ mt: 2, display: "block" }}>
              Matched rules
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", gap: 0.5, mt: 1 }}>
              {d.matchedRules.map((r) => (
                <Chip key={r} label={r} size="small" sx={{ bgcolor: "#F1F5F9" }} />
              ))}
            </Stack>
          </>
        )}
        {tab === 1 && (
          <Stack spacing={1.25}>
            {d.explanation.map((step, i) => (
              <Stack key={i} direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>
                <Box
                  sx={{
                    minWidth: 24,
                    height: 24,
                    borderRadius: "50%",
                    bgcolor: "#EFF6FF",
                    color: "#1D4ED8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {i + 1}
                </Box>
                <Typography variant="body2" sx={{ pt: 0.25 }}>
                  {step}
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
        {tab === 2 && (
          <Stack spacing={0}>
            {d.transitions.map((t, i) => (
              <Stack key={i} direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", alignItems: "center", pt: 0.5 }}
                >
                  <Box
                    sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "primary.main" }}
                  />
                  {i < d.transitions.length - 1 && (
                    <Box sx={{ width: 2, flex: 1, bgcolor: "divider", my: 0.5, minHeight: 32 }} />
                  )}
                </Box>
                <Box sx={{ pb: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {t.from} → {t.to}
                  </Typography>
                  <Typography variant="caption">
                    {new Date(t.at).toLocaleString()} · by {t.actor}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
        {tab === 3 && (
          <Stack divider={<Divider />}>
            {d.audit.map((a, i) => (
              <Stack key={i} direction="row" spacing={2} sx={{ py: 1.25, alignItems: "center" }}>
                <Chip
                  label={a.action}
                  size="small"
                  sx={{
                    bgcolor: "#F1F5F9",
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 10,
                  }}
                />
                <Typography variant="body2" sx={{ flex: 1 }}>
                  {a.actor}
                </Typography>
                <Typography variant="caption">{new Date(a.at).toLocaleString()}</Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  );
}
