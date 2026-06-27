import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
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
  Drawer,
  Box,
  Chip,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";
import { Close } from "@mui/icons-material";
import { AppLayout, StateChip } from "@/components/AppLayout";
import { getPolicies } from "@/services/policyApi";
import type { Policy } from "@/types/domain";

export const Route = createFileRoute("/policies")({
  head: () => ({ meta: [{ title: "Policies · Integrity Engine" }] }),
  component: Page,
});

function Page() {
  const [selected, setSelected] = useState<Policy | null>(null);
  const { data: policies = [] } = useQuery({
    queryKey: ["policies"],
    queryFn: getPolicies,
  });
  return (
    <AppLayout>
      <Card>
        <CardContent>
          <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle2">Versioned Policies</Typography>
              <Typography variant="caption">
                Every activation produces an immutable, auditable snapshot.
              </Typography>
            </Box>
            <Tooltip title="Backend action coming soon">
              <span>
                <Button variant="outlined" size="small" disabled>
                  Compare versions
                </Button>
              </span>
            </Tooltip>
            <Tooltip title="Backend action coming soon">
              <span>
                <Button variant="contained" size="small" sx={{ ml: 1 }} disabled>
                  New Policy
                </Button>
              </span>
            </Tooltip>
          </Stack>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Version</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Rules</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {policies.map((p) => (
                <TableRow key={p.version} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{p.name}</TableCell>
                  <TableCell sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>
                    {p.version}
                  </TableCell>
                  <TableCell>
                    <StateChip value={p.status} />
                  </TableCell>
                  <TableCell>{p.ruleCount}</TableCell>
                  <TableCell sx={{ color: "text.secondary", fontSize: 12 }}>
                    {p.createdAt}
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => setSelected(p)}>
                      View
                    </Button>
                    <Tooltip title="Backend action coming soon">
                      <span>
                        <Button size="small" disabled>
                          Compare
                        </Button>
                      </span>
                    </Tooltip>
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
        slotProps={{ paper: { sx: { width: { xs: "100%", md: 480 } } } }}
      >
        {selected && (
          <Box>
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                p: 2.5,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption">Policy</Typography>
                <Typography variant="h6">
                  {selected.name} · {selected.version}
                </Typography>
              </Box>
              <StateChip value={selected.status} />
              <IconButton onClick={() => setSelected(null)}>
                <Close />
              </IconButton>
            </Stack>
            <Box sx={{ p: 2.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                RULES INCLUDED
              </Typography>
              <Stack spacing={1} sx={{ mt: 1.5 }}>
                {selected.rules.map((r) => (
                  <Chip
                    key={r}
                    label={r}
                    sx={{
                      justifyContent: "flex-start",
                      bgcolor: "#F1F5F9",
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: 12,
                    }}
                  />
                ))}
              </Stack>
              <Divider sx={{ my: 2.5 }} />
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                POLICY LIFECYCLE
              </Typography>
              <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                {["Draft", "Reviewed", "Activated", "Archived"].map((stage, i) => (
                  <Stack key={stage} direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        bgcolor: i < 3 ? "primary.main" : "divider",
                      }}
                    />
                    <Typography variant="body2">{stage}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Divider sx={{ my: 2.5 }} />
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                WHY VERSIONING
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
                Every enforcement decision references the exact policy version that produced it.
                This guarantees that historical decisions remain reproducible and defensible even
                after rules evolve.
              </Typography>
            </Box>
          </Box>
        )}
      </Drawer>
    </AppLayout>
  );
}
