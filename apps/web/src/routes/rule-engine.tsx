import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  FormControlLabel,
  Switch,
  Button,
  Box,
  Slider,
  Divider,
  Grid,
  Chip,
  Tooltip,
} from "@mui/material";
import { PlayArrow } from "@mui/icons-material";
import { AppLayout, DecisionChip } from "@/components/AppLayout";
import { JsonView } from "@/components/JsonView";
import { evaluateDecision } from "@/services/decisionApi";
import { getActiveRules } from "@/services/policyApi";

export const Route = createFileRoute("/rule-engine")({
  head: () => ({ meta: [{ title: "Rule Engine · Integrity Engine" }] }),
  component: Page,
});

function Page() {
  const [subjectId, setSubjectId] = useState("merchant_1024");
  const [riskScore, setRiskScore] = useState(56);
  const [paymentDispute, setPaymentDispute] = useState(false);
  const [fraudKeyword, setFraudKeyword] = useState(false);
  const [suspiciousActivity, setSuspiciousActivity] = useState(false);
  const { data: rules = [] } = useQuery({
    queryKey: ["policies", "active", "rules"],
    queryFn: getActiveRules,
  });
  const evaluation = useMutation({ mutationFn: evaluateDecision });
  const result = evaluation.data;

  return (
    <AppLayout>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardContent>
              <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2">Active Rules</Typography>
                  <Typography variant="caption">
                    Sorted by priority. Strictest effect wins.
                  </Typography>
                </Box>
                <Tooltip title="Backend action coming soon">
                  <span>
                    <Button variant="outlined" size="small" disabled>
                      New Rule
                    </Button>
                  </span>
                </Tooltip>
              </Stack>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Priority</TableCell>
                    <TableCell>Code</TableCell>
                    <TableCell>Condition</TableCell>
                    <TableCell>Effect</TableCell>
                    <TableCell>Updated</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rules.map((r) => (
                    <TableRow key={r.code} hover>
                      <TableCell>
                        <Chip
                          label={`#${r.priority}`}
                          size="small"
                          sx={{ bgcolor: "#F1F5F9", height: 20, fontSize: 11 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography
                          sx={{
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {r.code}
                        </Typography>
                        <Typography variant="caption">{r.description}</Typography>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: 12,
                          color: "text.secondary",
                        }}
                      >
                        {r.condition}
                      </TableCell>
                      <TableCell>
                        <DecisionChip value={r.effect} />
                      </TableCell>
                      <TableCell sx={{ fontSize: 12, color: "text.secondary" }}>
                        {r.updatedAt}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2">Test Rule Engine</Typography>
              <Typography variant="caption">
                Simulate an evaluation against the active policy.
              </Typography>
              <Stack spacing={2.5} sx={{ mt: 2.5 }}>
                <TextField
                  size="small"
                  label="Subject ID"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  fullWidth
                />
                <Box>
                  <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.5 }}>
                    <Typography variant="body2">Risk Score</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {riskScore}
                    </Typography>
                  </Stack>
                  <Slider
                    value={riskScore}
                    min={0}
                    max={100}
                    onChange={(_, v) => setRiskScore(v as number)}
                    sx={{
                      "& .MuiSlider-thumb": { width: 16, height: 16 },
                      color: riskScore >= 80 ? "#EF4444" : riskScore >= 50 ? "#F59E0B" : "#10B981",
                    }}
                  />
                </Box>
                <Divider />
                <Typography
                  variant="caption"
                  sx={{ textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}
                >
                  Signals
                </Typography>
                <Stack>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={paymentDispute}
                        onChange={(e) => setPaymentDispute(e.target.checked)}
                      />
                    }
                    label="Payment dispute"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={fraudKeyword}
                        onChange={(e) => setFraudKeyword(e.target.checked)}
                      />
                    }
                    label="Fraud keyword detected"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={suspiciousActivity}
                        onChange={(e) => setSuspiciousActivity(e.target.checked)}
                      />
                    }
                    label="Suspicious activity"
                  />
                </Stack>
                <Button
                  variant="contained"
                  startIcon={<PlayArrow />}
                  fullWidth
                  disabled={evaluation.isPending || subjectId.trim().length === 0}
                  onClick={() =>
                    evaluation.mutate({
                      subjectId,
                      riskScore,
                      paymentDispute,
                      fraudKeyword,
                      suspiciousActivity,
                    })
                  }
                >
                  {evaluation.isPending ? "Evaluating…" : "Evaluate"}
                </Button>

                {result && (
                  <Box sx={{ mt: 1 }}>
                    <Stack direction="row" sx={{ alignItems: "center", mb: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ flex: 1 }}>
                        Result
                      </Typography>
                      <DecisionChip value={result.decision} />
                    </Stack>
                    <JsonView
                      data={{
                        subjectId,
                        decision: result.decision,
                        matchedRules: result.matchedRules,
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ mt: 1.5, display: "block", fontWeight: 600 }}
                    >
                      Explanation
                    </Typography>
                    <Stack spacing={0.75} sx={{ mt: 1 }}>
                      {result.explanation.map((s, i) => (
                        <Stack key={i} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Box
                            sx={{
                              width: 4,
                              height: 4,
                              borderRadius: "50%",
                              bgcolor: "primary.main",
                            }}
                          />
                          <Typography variant="body2">{s}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </AppLayout>
  );
}
