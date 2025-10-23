import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  Text,
  Title,
  Group,
  Button,
  Stack,
  Progress,
  Badge,
  SimpleGrid,
  ThemeIcon,
  RingProgress,
  Center,
  Container,
  Loader,
  Paper,
} from '@mantine/core';
import {
  IconPlus,
  IconTrendingUp,
  IconUsers,
  IconHeart,
  IconShare,
  IconEye,
  IconCalendar,
  IconBrandTiktok,
  IconBrandInstagram,
  IconBrandFacebook,
  IconBrandYoutube,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconPhoto,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import { postService, socialService, subscriptionService, analyticsService } from '../services';
import { Post, PostStats } from '../services/postService';
import { ConnectedAccount } from '../services/socialService';
import { SubscriptionInfo } from '../services/subscriptionService';

// Platform icons mapping
const platformIcons: Record<string, any> = {
  tiktok: IconBrandTiktok,
  instagram: IconBrandInstagram,
  facebook: IconBrandFacebook,
  youtube: IconBrandYoutube,
  x: IconBrandTwitter,
  linkedin: IconBrandLinkedin,
};

export function Dashboard() {
  const navigate = useNavigate();
  
  // States
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState<PostStats | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (isMounted) {
        await loadDashboardData();
      }
    };
    
    load();
    
    return () => {
      isMounted = false;
    };
  }, []); // Empty dependency array - only load once

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all data in parallel
      const [postsResponse, subscriptionData, accountsData] = await Promise.allSettled([
        postService.getPosts({ per_page: 5 }),
        subscriptionService.getSubscriptionInfo(),
        socialService.getConnectedAccounts(),
      ]);

      // Handle posts
      if (postsResponse.status === 'fulfilled') {
        const postsData = postsResponse.value.data;
        setRecentPosts(Array.isArray(postsData) ? postsData : []);
        
        // Try to get stats from analytics service
        try {
          const analyticsData = await analyticsService.getOverview(30);
          setStats(analyticsData || null);
        } catch (error) {
          // Fallback to trying old endpoint
          try {
            const statsData = await postService.getStats();
            setStats(statsData || null);
          } catch (e) {
            console.warn('Analytics not available');
            setStats(null);
          }
        }
      } else {
        setRecentPosts([]);
      }

      // Handle subscription
      if (subscriptionData.status === 'fulfilled') {
        setSubscription(subscriptionData.value || null);
      } else {
        setSubscription(null);
      }

      // Handle connected accounts
      if (accountsData.status === 'fulfilled') {
        const accounts = accountsData.value;
        setConnectedAccounts(Array.isArray(accounts) ? accounts : []);
      } else {
        setConnectedAccounts([]);
      }

    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: 'Failed to load dashboard data',
        color: 'red',
      });
      setRecentPosts([]);
      setConnectedAccounts([]);
      setSubscription(null);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const getTotalReach = () => {
    if (!Array.isArray(connectedAccounts)) return 0;
    return connectedAccounts.reduce((sum, account) => sum + (account.follower_count || 0), 0);
  };

  const getEngagementRate = () => {
    if (!stats || !stats.average_engagement_rate) return '0';
    return stats.average_engagement_rate.toFixed(1);
  };

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  const dashboardStats = [
    { 
      title: 'Total Reach', 
      value: getTotalReach().toLocaleString(), 
      icon: IconEye, 
      color: 'blue',
      description: 'Total followers across platforms'
    },
    { 
      title: 'Engagement Rate', 
      value: getEngagementRate() + '%', 
      icon: IconHeart, 
      color: 'pink',
      description: 'Average engagement across posts'
    },
    { 
      title: 'Connected Accounts', 
      value: Array.isArray(connectedAccounts) ? connectedAccounts.length.toString() : '0', 
      icon: IconUsers, 
      color: 'green',
      description: 'Active social media accounts'
    },
    { 
      title: 'Posts This Month', 
      value: subscription?.posts_this_month.toString() || '0', 
      icon: IconShare, 
      color: 'violet',
      description: 'Posts published this billing period'
    },
  ];

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Title order={1}>Dashboard</Title>
            <Text c="dimmed" mt={4}>
              Welcome back! Here's your social media performance overview.
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => navigate('/dashboard/create')}
          >
            Create Content
          </Button>
        </Group>

        {/* Stats Cards */}
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
          {dashboardStats.map((stat) => (
            <Card key={stat.title} shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <ThemeIcon size="lg" variant="light" color={stat.color}>
                  <stat.icon size={20} />
                </ThemeIcon>
              </Group>
              <Text size="xl" fw={700}>
                {stat.value}
              </Text>
              <Text c="dimmed" size="sm">
                {stat.title}
              </Text>
              <Text c="dimmed" size="xs" mt={4}>
                {stat.description}
              </Text>
            </Card>
          ))}
        </SimpleGrid>

        <Grid>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Group justify="space-between" mb="md">
                <Title order={3}>Recent Posts</Title>
                <Button variant="light" size="sm" onClick={() => navigate('/dashboard/posts')}>
                  View All
                </Button>
              </Group>
              
              {!Array.isArray(recentPosts) || recentPosts.length === 0 ? (
                <Stack align="center" gap="md" py="xl">
                  <IconPhoto size={48} color="gray" />
                  <Text c="dimmed">No posts yet</Text>
                  <Button size="sm" onClick={() => navigate('/dashboard/create')}>
                    Create Your First Post
                  </Button>
                </Stack>
              ) : (
                <Stack gap="md">
                  {Array.isArray(recentPosts) && recentPosts.map((post) => {
                    const hasMedia = (post.postFiles?.length || 0) > 0;
                    const platforms = post.target_platforms || [];
                    
                    return (
                      <Card key={post.id} padding="md" radius="sm" withBorder style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard/posts')}>
                        <Group justify="space-between">
                          <Group>
                            {hasMedia && (
                              <ThemeIcon size="md" variant="light" color="blue">
                                {post.postFiles?.[0]?.file_type === 'video' ? <IconPhoto size={16} /> : <IconPhoto size={16} />}
                              </ThemeIcon>
                            )}
                            <div>
                              <Text fw={500} lineClamp={1}>{post.title}</Text>
                              <Text size="sm" c="dimmed" lineClamp={1}>
                                {post.description || 'No description'}
                              </Text>
                            </div>
                          </Group>
                          <Group gap="xs">
                            <Badge color={post.status === 'published' ? 'green' : post.status === 'failed' ? 'red' : 'gray'}>
                              {post.status}
                            </Badge>
                            {platforms.length > 0 && (
                              <Group gap={2}>
                                {platforms.slice(0, 3).map((platform, index) => {
                                  const Icon = platformIcons[platform] || IconPhoto;
                                  return <Icon key={index} size={14} />;
                                })}
                              </Group>
                            )}
                          </Group>
                        </Group>
                      </Card>
                    );
                  })}
                </Stack>
              )}
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <Stack>
              {/* Connected Platforms */}
              <Card shadow="sm" padding="lg" radius="md" withBorder>
                <Title order={4} mb="md">
                  Connected Platforms
                </Title>
                {!Array.isArray(connectedAccounts) || connectedAccounts.length === 0 ? (
                  <Stack align="center" gap="sm" py="md">
                    <Text c="dimmed" size="sm">No accounts connected</Text>
                    <Button size="xs" variant="light" onClick={() => navigate('/dashboard/social-connections')}>
                      Connect Now
                    </Button>
                  </Stack>
                ) : (
                  <Stack gap="sm">
                    {Array.isArray(connectedAccounts) && connectedAccounts.slice(0, 5).map((account) => {
                      const Icon = platformIcons[account.socialAccount?.slug || ''] || IconPhoto;
                      return (
                        <Group key={account.id} gap="xs">
                          <ThemeIcon size="sm" variant="light">
                            <Icon size={14} />
                          </ThemeIcon>
                          <div style={{ flex: 1 }}>
                            <Text size="sm">{account.socialAccount?.name}</Text>
                            <Text size="xs" c="dimmed">@{account.username}</Text>
                          </div>
                          <Badge size="xs" color="green" variant="dot">
                            Active
                          </Badge>
                        </Group>
                      );
                    })}
                    {Array.isArray(connectedAccounts) && connectedAccounts.length > 5 && (
                      <Text size="xs" c="dimmed" ta="center">
                        +{connectedAccounts.length - 5} more
                      </Text>
                    )}
                  </Stack>
                )}
                <Button variant="light" fullWidth mt="md" onClick={() => navigate('/dashboard/social-connections')}>
                  Manage Connections
                </Button>
              </Card>

              {/* Subscription Status */}
              {subscription && (
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Title order={4} mb="md">
                    Monthly Usage
                  </Title>
                  <Center>
                    <RingProgress
                      size={120}
                      thickness={8}
                      sections={[{ 
                        value: (subscription.posts_this_month / subscription.max_posts_per_month) * 100, 
                        color: subscription.posts_remaining < 10 ? 'red' : 'blue'
                      }]}
                      label={
                        <Center>
                          <div>
                            <Text ta="center" size="xs" c="dimmed">
                              Posts
                            </Text>
                            <Text ta="center" fw={700}>
                              {subscription.posts_this_month}/{subscription.max_posts_per_month}
                            </Text>
                          </div>
                        </Center>
                      }
                    />
                  </Center>
                  <Text ta="center" mt="md" size="sm" c="dimmed">
                    {subscription.posts_remaining} posts remaining
                  </Text>
                  {subscription.posts_remaining < 10 && (
                    <Button variant="light" fullWidth mt="md" size="xs" onClick={() => navigate('/pricing')}>
                      Upgrade Plan
                    </Button>
                  )}
                </Card>
              )}
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  );
}
