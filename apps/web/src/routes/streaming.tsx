import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Button,
  MenuItem,
  TextField,
  Chip,
  Alert,
} from "@mui/material";
import { PlayArrow, Stop, FiberManualRecord } from "@mui/icons-material";
import { AppLayout } from "@/components/AppLayout";
import { getDecisions } from "@/services/decisionApi";
import { getExplanationStreamPath, streamDecisionExplanation } from "@/services/streamingApi";

export const Route = createFileRoute("/streaming")({
  head: () => ({ meta: [{ title: "Streaming Explanation · Integrity Engine" }] }),
  component: Page,
});

function Page() {
  const { data: decisions = [] } = useQuery({
    queryKey: ["decisions"],
    queryFn: getDecisions,
  });
  const [decisionId, setDecisionId] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [lines, setLines] = useState<{ text: string; at: string }[]>([]);
  const [streamError, setStreamError] = useState("");
  const stopStreamRef = useRef<(() => void) | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!decisionId && decisions.length > 0) {
      setDecisionId(decisions[Math.min(3, decisions.length - 1)].id);
    }
  }, [decisionId, decisions]);

  const start = () => {
    if (!decisionId) return;
    stopStreamRef.current?.();
    setLines([]);
    setStreamError("");
    setStreaming(true);
    stopStreamRef.current = streamDecisionExplanation(decisionId, {
      onMessage: (event) => setLines((previous) => [...previous, event]),
      onComplete: () => {
        setStreaming(false);
        stopStreamRef.current = null;
      },
      onError: (error) => {
        setStreaming(false);
        setStreamError(error.message);
        stopStreamRef.current = null;
      },
    });
  };
  const stop = () => {
    stopStreamRef.current?.();
    stopStreamRef.current = null;
    setStreaming(false);
  };

  useEffect(() => () => stopStreamRef.current?.(), []);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  return (
    <AppLayout>
      <Card>
        <CardContent>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            sx={{ alignItems: { md: "center" }, mb: 2 }}
          >
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2">Server-Sent Events Explanation Stream</Typography>
              <Typography variant="caption">
                Live trace of the rule engine evaluating a decision.
              </Typography>
            </Box>
            <TextField
              select
              size="small"
              label="Decision ID"
              value={decisionId}
              onChange={(e) => setDecisionId(e.target.value)}
              sx={{ minWidth: 240 }}
            >
              {decisions.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.id} — {d.subjectId}
                </MenuItem>
              ))}
            </TextField>
            {streaming ? (
              <Button variant="outlined" color="error" startIcon={<Stop />} onClick={stop}>
                Stop
              </Button>
            ) : (
              <Button
                variant="contained"
                startIcon={<PlayArrow />}
                onClick={start}
                disabled={!decisionId}
              >
                Start streaming
              </Button>
            )}
          </Stack>
          {streamError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {streamError}
            </Alert>
          )}

          <Box
            sx={{
              bgcolor: "#0B1220",
              borderRadius: 2,
              border: "1px solid #1E293B",
              overflow: "hidden",
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                px: 2,
                py: 1,
                borderBottom: "1px solid #1E293B",
                gap: 0.75,
              }}
            >
              <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#EF4444" }} />
              <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#F59E0B" }} />
              <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#10B981" }} />
              <Typography
                sx={{
                  color: "#64748B",
                  fontSize: 12,
                  ml: 2,
                  fontFamily: '"JetBrains Mono", monospace',
                }}
              >
                GET{" "}
                {decisionId
                  ? getExplanationStreamPath(decisionId)
                  : "/decisions/:id/explanation/stream"}
              </Typography>
              <Box sx={{ flex: 1 }} />
              {streaming && (
                <Chip
                  size="small"
                  icon={
                    <FiberManualRecord
                      sx={{ fontSize: "10px !important", color: "#EF4444 !important" }}
                    />
                  }
                  label="LIVE"
                  sx={{
                    bgcolor: "rgba(239,68,68,0.15)",
                    color: "#FCA5A5",
                    fontWeight: 700,
                    height: 20,
                    fontSize: 10,
                  }}
                />
              )}
            </Stack>
            <Box
              ref={scrollRef}
              sx={{
                height: 400,
                overflow: "auto",
                p: 2,
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 13,
                lineHeight: 1.7,
              }}
            >
              {lines.length === 0 && !streaming && (
                <Typography sx={{ color: "#475569", fontFamily: "inherit", fontSize: 13 }}>
                  $ awaiting stream… press "Start streaming" to begin.
                </Typography>
              )}
              {lines.map((l, i) => (
                <Box key={i} sx={{ display: "flex", gap: 2, color: "#E2E8F0" }}>
                  <Box sx={{ color: "#475569", minWidth: 80 }}>
                    {new Date(l.at).toLocaleTimeString()}
                  </Box>
                  <Box sx={{ color: "#10B981" }}>event:</Box>
                  <Box sx={{ color: "#7CA0FF" }}>step</Box>
                  <Box sx={{ color: "#E2E8F0", flex: 1 }}>→ {l.text}</Box>
                </Box>
              ))}
              {streaming && (
                <Box
                  sx={{
                    color: "#7CA0FF",
                    animation: "blink 1s infinite",
                    "@keyframes blink": { "50%": { opacity: 0.3 } },
                  }}
                >
                  ▍
                </Box>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
