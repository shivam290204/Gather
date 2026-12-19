import { Card, CardContent, Skeleton, Stack } from "@mui/material";

export default function LoadingSkeleton() {
  return (
    <Card className="post-card" aria-label="Loading post">
      <CardContent>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Skeleton variant="circular" width={42} height={42} />
          <Stack sx={{ flex: 1 }}>
            <Skeleton width="34%" />
            <Skeleton width="22%" />
          </Stack>
        </Stack>
        <Skeleton sx={{ mt: 2 }} />
        <Skeleton width="75%" />
        <Skeleton variant="rounded" height={210} sx={{ mt: 2 }} />
      </CardContent>
    </Card>
  );
}
