import React, { useState } from 'react';
import {
  Grid,
  Card,
  Text,
  Title,
  Group,
  Stack,
  Select,
  ThemeIcon,
  Badge,
  Progress,
  Container,
  SimpleGrid,
  Paper,
  RingProgress,
  Center,
  Loader,
} from '@mantine/core';
import {
  IconTrendingUp,
  IconTrendingDown,
  IconUsers,
  IconHeart,
  IconShare,
  IconEye,
  IconBrandInstagram,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandFacebook,
  IconCalendar,
} from '@tabler/icons-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useEffect } from 'react';
import { analyticsService } from '../services';
import type { AnalyticsOverview } from '../services/analyticsService';

const timeRanges = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '1y', label: 'Last year' },
];


export function Analytics() {
  const [timeRange, setTimeRange] = useState('30d');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (isMounted) {
        await loadAnalytics();
      }
    };
    
    load();
    
    return () => {
      isMounted = false;
    };
  }, [timeRange]); // Only reload when timeRange changes

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const days = parseInt(timeRange.replace('d', '').replace('y', '365'));
      const data = await analyticsService.getOverview(days);
      setAnalyticsData(data);
    } catch (error: any) {
      console.error('Failed to load analytics:', error);
      // Set empty data on error
      setAnalyticsData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Title order={1}>Analytics</Title>
            <Text c="dimmed" mt={4}>
              Track your social media performance and engagement metrics
            </Text>
          </div>
          <Select
            data={timeRanges}
            value={timeRange}
            onChange={setTimeRange}
            leftSection={<IconCalendar size={16} />}
            w={160}
          />
        </Group>

        {loading ? (
          <Center h={200}>
            <Loader size="lg" />
          </Center>
        ) : (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <ThemeIcon size="lg" variant="light" color="blue">
                  <IconEye size={20} />
                </ThemeIcon>
              </Group>
              <Text size="xl" fw={700}>
                {analyticsData?.total_reach?.toLocaleString() || '0'}
              </Text>
              <Text c="dimmed" size="sm">
                Total Reach
              </Text>
            </Card>

            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <ThemeIcon size="lg" variant="light" color="pink">
                  <IconHeart size={20} />
                </ThemeIcon>
              </Group>
              <Text size="xl" fw={700}>
                {analyticsData?.average_engagement_rate?.toFixed(1) || '0.0'}%
              </Text>
              <Text c="dimmed" size="sm">
                Engagement Rate
              </Text>
            </Card>

            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <ThemeIcon size="lg" variant="light" color="green">
                  <IconUsers size={20} />
                </ThemeIcon>
              </Group>
              <Text size="xl" fw={700}>
                {analyticsData?.total_followers?.toLocaleString() || '0'}
              </Text>
              <Text c="dimmed" size="sm">
                Total Followers
              </Text>
            </Card>

            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <ThemeIcon size="lg" variant="light" color="violet">
                  <IconShare size={20} />
                </ThemeIcon>
              </Group>
              <Text size="xl" fw={700}>
                {analyticsData?.total_posts || 0}
              </Text>
              <Text c="dimmed" size="sm">
                Total Posts
              </Text>
            </Card>
          </SimpleGrid>
        )}

        <Grid>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Title order={3} mb="md">
                Engagement Trends
              </Title>
              {loading ? (
                <Center h={300}>
                  <Loader />
                </Center>
              ) : analyticsData?.engagement_trend && analyticsData.engagement_trend.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analyticsData.engagement_trend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="engagement"
                      stroke="#228be6"
                      strokeWidth={2}
                      dot={{ fill: '#228be6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Center h={300}>
                  <Text c="dimmed">No data available for this time period</Text>
                </Center>
              )}
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Title order={4} mb="md">
                Platform Distribution
              </Title>
              {loading ? (
                <Center h={200}>
                  <Loader />
                </Center>
              ) : analyticsData?.platform_breakdown && analyticsData.platform_breakdown.length > 0 ? (
                <>
                  <Center>
                    <ResponsiveContainer width={200} height={200}>
                      <PieChart>
                        <Pie
                          data={analyticsData.platform_breakdown}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="posts_count"
                          nameKey="platform"
                        >
                          {analyticsData.platform_breakdown.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color || `hsl(${index * 45}, 70%, 50%)`} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Center>
                  <Stack gap="xs" mt="md">
                    {analyticsData.platform_breakdown.map((platform: any, index: number) => {
                      const total = analyticsData.platform_breakdown.reduce((sum: number, p: any) => sum + (p.posts_count || 0), 0);
                      const percentage = total > 0 ? ((platform.posts_count || 0) / total * 100).toFixed(0) : 0;
                      return (
                        <Group key={index} justify="space-between">
                          <Group gap="xs">
                            <div
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 2,
                                backgroundColor: platform.color || `hsl(${index * 45}, 70%, 50%)`,
                              }}
                            />
                            <Text size="sm">{platform.platform}</Text>
                          </Group>
                          <Text size="sm" fw={500}>
                            {percentage}%
                          </Text>
                        </Group>
                      );
                    })}
                  </Stack>
                </>
              ) : (
                <Center h={200}>
                  <Text c="dimmed">No platform data available</Text>
                </Center>
              )}
            </Card>
          </Grid.Col>
        </Grid>

        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Title order={3} mb="md">
                Platform Performance
              </Title>
              {loading ? (
                <Center h={300}>
                  <Loader />
                </Center>
              ) : analyticsData?.platform_breakdown && analyticsData.platform_breakdown.length > 0 ? (
                <Stack gap="md">
                  {analyticsData.platform_breakdown.map((platform: any, index: number) => (
                    <Paper key={platform.platform} p="md" withBorder>
                      <Group justify="space-between" mb="sm">
                        <Group gap="sm">
                          <div
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: 2,
                              backgroundColor: platform.color || `hsl(${index * 45}, 70%, 50%)`,
                            }}
                          />
                          <Text fw={500}>{platform.platform}</Text>
                        </Group>
                        <Badge variant="light" size="sm">
                          {platform.posts_count || 0} posts
                        </Badge>
                      </Group>
                      <SimpleGrid cols={3} spacing="xs">
                        <div>
                          <Text size="xs" c="dimmed">
                            Engagement
                          </Text>
                          <Text size="sm" fw={500}>
                            {platform.engagement_rate?.toFixed(1) || '0.0'}%
                          </Text>
                        </div>
                        <div>
                          <Text size="xs" c="dimmed">
                            Reach
                          </Text>
                          <Text size="sm" fw={500}>
                            {(platform.total_reach || 0).toLocaleString()}
                          </Text>
                        </div>
                        <div>
                          <Text size="xs" c="dimmed">
                            Followers
                          </Text>
                          <Text size="sm" fw={500}>
                            {(platform.total_followers || 0).toLocaleString()}
                          </Text>
                        </div>
                      </SimpleGrid>
                      <Progress
                        value={(platform.engagement_rate || 0) * 10}
                        size="xs"
                        mt="sm"
                        color={platform.platform.toLowerCase()}
                      />
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Center h={300}>
                  <Text c="dimmed">No platform performance data available</Text>
                </Center>
              )}
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Title order={3} mb="md">
                Top Performing Posts
              </Title>
              {loading ? (
                <Center h={300}>
                  <Loader />
                </Center>
              ) : analyticsData?.top_posts && analyticsData.top_posts.length > 0 ? (
                <Stack gap="md">
                  {analyticsData.top_posts.map((post: any, index: number) => (
                    <Paper key={post.id} p="md" withBorder>
                      <Group justify="space-between" mb="sm">
                        <Group gap="sm">
                          <Badge size="sm" variant="light">
                            #{index + 1}
                          </Badge>
                          <Text size="sm" fw={500}>
                            {post.platform || 'Unknown'}
                          </Text>
                        </Group>
                        <Badge color="green" variant="light" size="sm">
                          {post.engagement_rate?.toFixed(1) || '0.0'}% engagement
                        </Badge>
                      </Group>
                      <Text size="sm" lineClamp={2} mb="sm">
                        {post.content || post.title || 'No content'}
                      </Text>
                      <SimpleGrid cols={4} spacing="xs">
                        <div>
                          <Text size="xs" c="dimmed">
                            Reach
                          </Text>
                          <Text size="xs" fw={500}>
                            {(post.reach || 0).toLocaleString()}
                          </Text>
                        </div>
                        <div>
                          <Text size="xs" c="dimmed">
                            Likes
                          </Text>
                          <Text size="xs" fw={500}>
                            {post.likes_count || 0}
                          </Text>
                        </div>
                        <div>
                          <Text size="xs" c="dimmed">
                            Comments
                          </Text>
                          <Text size="xs" fw={500}>
                            {post.comments_count || 0}
                          </Text>
                        </div>
                        <div>
                          <Text size="xs" c="dimmed">
                            Shares
                          </Text>
                          <Text size="xs" fw={500}>
                            {post.shares_count || 0}
                          </Text>
                        </div>
                      </SimpleGrid>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Center h={300}>
                  <Text c="dimmed">No top posts data available</Text>
                </Center>
              )}
            </Card>
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  );
}