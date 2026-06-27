import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Box,
  Alert,
  Snackbar,
} from "@mui/material";
import { AppLayout, StateChip, DecisionChip } from "@/components/AppLayout";
import { getAppeals, overrideAppeal } from "@/services/appealApi";
import type { Appeal } from "@/types/domain";

export const Route = createFileRoute("/appeals")({
  head: () => ({ meta: [{ title: "Appeals · Integrity Engine" }] }),
  component: Page,
});

function Page() {
  const queryClient = useQueryClient();
  const [overrideOpen, setOverrideOpen] = useState<Appeal | null>(null);
  const [newResult, setNewResult] = useState<"allow" | "review" | "block">("allow");
  const [reason, setReason] = useState("");
  const [actor, setActor] = useState("ops_admin");
  const [notice, setNotice] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);
  const { data: appeals = [] } = useQuery({
    queryKey: ["appeals"],
    queryFn: getAppeals,
  });
  const overrideMutation = useMutation({
    mutationFn: ({ appealId }: { appealId: string }) =>
      overrideAppeal(appealId, {
        newDecision: newResult,
        reason: reason.trim(),
        actor,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["appeals"] });
      setOverrideOpen(null);
      setReason("");
      setNotice({
        severity: "success",
        message: "Appeal override recorded successfully.",
      });
    },
    onError: (error: Error) => {
      setNotice({ severity: "error", message: error.message });
    },
  });

  return (
    <AppLayout>
      <Card>
        <CardContent>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Appeal Workflow
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Appeal ID</TableCell>
                <TableCell>Decision</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Created by</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {appeals.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>
                    {a.id}
                  </TableCell>
                  <TableCell sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>
                    {a.decisionId}
                  </TableCell>
                  <TableCell sx={{ maxWidth: 320 }}>
                    <Typography variant="body2">{a.reason}</Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{a.createdBy}</TableCell>
                  <TableCell>
                    <StateChip value={a.status} />
                  </TableCell>
                  <TableCell sx={{ color: "text.secondary", fontSize: 12 }}>
                    {new Date(a.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={a.status !== "open"}
                      onClick={() => setOverrideOpen(a)}
                    >
                      Override
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(overrideOpen)}
        onClose={() => setOverrideOpen(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack>
            <Typography variant="caption">Override decision</Typography>
            <Typography variant="h6">{overrideOpen?.decisionId}</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="caption" sx={{ display: "block", mb: 1 }}>
                New result
              </Typography>
              <Stack direction="row" spacing={1}>
                {(["allow", "review", "block"] as const).map((v) => (
                  <Box
                    key={v}
                    onClick={() => setNewResult(v)}
                    sx={{
                      cursor: "pointer",
                      p: 1.5,
                      flex: 1,
                      borderRadius: 1.5,
                      border: "1px solid",
                      borderColor: newResult === v ? "primary.main" : "divider",
                      bgcolor: newResult === v ? "rgba(46,91,255,0.04)" : "transparent",
                      textAlign: "center",
                    }}
                  >
                    <DecisionChip value={v} />
                  </Box>
                ))}
              </Stack>
            </Box>
            <TextField
              label="Reason"
              multiline
              minRows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              fullWidth
            />
            <TextField
              select
              label="Actor"
              value={actor}
              onChange={(e) => setActor(e.target.value)}
              fullWidth
            >
              <MenuItem value="ops_admin">ops_admin</MenuItem>
              <MenuItem value="risk_lead">risk_lead</MenuItem>
              <MenuItem value="trust_safety">trust_safety</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOverrideOpen(null)} disabled={overrideMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={!overrideOpen || reason.trim().length === 0 || overrideMutation.isPending}
            onClick={() => {
              if (overrideOpen) overrideMutation.mutate({ appealId: overrideOpen.id });
            }}
          >
            {overrideMutation.isPending ? "Saving…" : "Confirm override"}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={notice !== null}
        autoHideDuration={5000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={notice?.severity ?? "success"}
          variant="filled"
          onClose={() => setNotice(null)}
        >
          {notice?.message}
        </Alert>
      </Snackbar>
    </AppLayout>
  );
}
