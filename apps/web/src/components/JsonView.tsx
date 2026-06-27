import { Box } from "@mui/material";

export function JsonView({ data }: { data: unknown }) {
  return (
    <Box
      component="pre"
      sx={{
        m: 0,
        p: 2,
        bgcolor: "#0B1220",
        color: "#E2E8F0",
        borderRadius: 1.5,
        fontSize: 12.5,
        fontFamily: '"JetBrains Mono", "SF Mono", Menlo, monospace',
        overflow: "auto",
        lineHeight: 1.6,
        border: "1px solid #1E293B",
      }}
    >
      {JSON.stringify(data, null, 2)}
    </Box>
  );
}
