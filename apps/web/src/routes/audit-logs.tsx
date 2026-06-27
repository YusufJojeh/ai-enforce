import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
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
  Chip,
  Box,
} from "@mui/material";
import { AppLayout } from "@/components/AppLayout";
import { getAuditLogs } from "@/services/auditApi";

export const Route = createFileRoute("/audit-logs")({
  head: () => ({ meta: [{ title: "Audit Logs · Integrity Engine" }] }),
  component: Page,
});

const actionColors: Record<string, { bg: string; fg: string }> = {
  DECISION_EVALUATED: { bg: "#EFF6FF", fg: "#1D4ED8" },
  STATE_TRANSITION_CREATED: { bg: "#F5F3FF", fg: "#6D28D9" },
  APPEAL_CREATED: { bg: "#FFFBEB", fg: "#B45309" },
  OVERRIDE_APPLIED: { bg: "#FEF2F2", fg: "#B91C1C" },
  POLICY_VERSION_ACTIVATED: { bg: "#ECFDF5", fg: "#047857" },
};

function Page() {
  const { data: auditLog = [] } = useQuery({
    queryKey: ["audit-logs"],
    queryFn: getAuditLogs,
  });

  return (
    <AppLayout>
      <Card>
        <CardContent>
          <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2">Immutable Audit Trail</Typography>
              <Typography variant="caption">
                Append-only · cryptographically signed in production
              </Typography>
            </Box>
            <Chip
              label="LIVE"
              size="small"
              sx={{ bgcolor: "#ECFDF5", color: "#047857", fontWeight: 700, fontSize: 10 }}
            />
          </Stack>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Timestamp</TableCell>
                <TableCell>Actor</TableCell>
                <TableCell>Entity</TableCell>
                <TableCell>Action</TableCell>
                <TableCell>Metadata</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {auditLog.map((a, i) => {
                const c = actionColors[a.action] ?? { bg: "#F1F5F9", fg: "#475569" };
                return (
                  <TableRow key={i} hover>
                    <TableCell sx={{ fontSize: 12, color: "text.secondary", whiteSpace: "nowrap" }}>
                      {new Date(a.at).toLocaleString()}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{a.actor}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{a.entityType}</Typography>
                      <Typography
                        variant="caption"
                        sx={{ fontFamily: '"JetBrains Mono", monospace' }}
                      >
                        {a.entityId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={a.action}
                        size="small"
                        sx={{
                          bgcolor: c.bg,
                          color: c.fg,
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box
                        component="code"
                        sx={{
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: 11,
                          bgcolor: "#F8FAFC",
                          px: 1,
                          py: 0.5,
                          borderRadius: 0.75,
                          border: "1px solid #E2E8F0",
                          color: "text.secondary",
                        }}
                      >
                        {JSON.stringify(a.metadata)}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
