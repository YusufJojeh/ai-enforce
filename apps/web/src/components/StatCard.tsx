import { Card, CardContent, Typography, Box, Stack, type SxProps } from "@mui/material";
import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  icon,
  hint,
  accent = "#2E5BFF",
  sx,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  hint?: ReactNode;
  accent?: string;
  sx?: SxProps;
}) {
  return (
    <Card sx={{ height: "100%", ...sx }}>
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
          <Box>
            <Typography
              sx={{
                fontSize: 11.5,
                fontWeight: 600,
                color: "text.secondary",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {label}
            </Typography>
            <Typography sx={{ fontSize: 28, fontWeight: 700, mt: 0.75, letterSpacing: "-0.02em" }}>
              {value}
            </Typography>
            {hint && (
              <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 0.5 }}>
                {hint}
              </Typography>
            )}
          </Box>
          {icon && (
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: `${accent}14`,
                color: accent,
              }}
            >
              {icon}
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
