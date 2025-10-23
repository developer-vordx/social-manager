import React, { useState, useEffect } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Card,
  Badge,
  Progress,
  SimpleGrid,
  List,
  Alert,
  Paper,
  Loader,
  Center,
  ThemeIcon,
} from '@mantine/core';
import {
  IconCheck,
  IconShield,
  IconAlertCircle,
  IconCrown,
  IconTrendingUp,
  IconUsers,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import { subscriptionService } from '../services';
import { SubscriptionInfo, Plan } from '../services/subscriptionService';

export function Billing() {
  const navigate = useNavigate();

  // States
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (isMounted) {
        await Promise.all([
          loadSubscriptionInfo(),
          loadAvailablePlans()
        ]);
      }
    };
    
    load();
    
    return () => {
      isMounted = false;
    };
  }, []); // Empty dependency array - only load once

  const loadAvailablePlans = async () => {
    try {
      const plans = await subscriptionService.getAvailablePlans();
      setAvailablePlans(plans);
    } catch (error: any) {
      console.error('Failed to load plans:', error);
    }
  };

  const loadSubscriptionInfo = async () => {
    try {
      setLoading(true);
      const data = await subscriptionService.getSubscriptionInfo();
      setSubscription(data);
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to load subscription information',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? Your access will continue until the end of the current billing period.')) {
      return;
    }

    try {
      await subscriptionService.cancelSubscription();
      notifications.show({
        title: 'Subscription Cancelled',
        message: 'Your subscription has been cancelled. You will retain access until the end of your billing period.',
        color: 'blue',
      });
      loadSubscriptionInfo();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to cancel subscription',
        color: 'red',
      });
    }
  };

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  if (!subscription) {
    return (
      <Container size="xl">
        <Stack gap="xl">
          <Alert icon={<IconAlertCircle size={16} />} color="yellow" variant="light">
            <Text fw={500} mb="xs">
              No Active Subscription
            </Text>
            <Text size="sm">
              You don't have an active subscription. Please choose a plan to continue using EngagePro.
            </Text>
          </Alert>
          <Group justify="center">
            <Button size="lg" onClick={() => navigate('/pricing')}>
              View Pricing Plans
            </Button>
          </Group>
        </Stack>
      </Container>
    );
  }

  const postsProgress = (subscription.posts_this_month / subscription.max_posts_per_month) * 100;
  const daysRemaining = subscription.days_until_expiry;

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Title order={1}>Billing & Subscription</Title>
            <Text c="dimmed" mt={4}>
              Manage your subscription and view usage statistics
            </Text>
          </div>
        </Group>

        {/* Current Plan */}
        <Card shadow="sm" padding="xl" radius="md" withBorder>
          <Group justify="space-between" mb="lg">
            <div>
              <Group gap="sm" mb="xs">
                <Title order={3}>Current Plan</Title>
                <Badge size="lg" color="blue" variant="light" leftSection={<IconCrown size={14} />}>
                  {subscription.plan_name}
                </Badge>
                {subscription.is_active && (
                  <Badge size="sm" color="green" variant="light">
                    Active
                  </Badge>
                )}
              </Group>
              <Text c="dimmed">
                {subscription.plan_description}
              </Text>
            </div>
            <Group>
              <Text size="xl" fw={700}>
                ${subscription.price}
              </Text>
              <Text c="dimmed">/{subscription.type === 'month' ? 'month' : 'year'}</Text>
            </Group>
          </Group>

          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
            <div>
              <Text fw={500} mb="sm">
                Plan Features
              </Text>
              <List spacing="xs" size="sm">
                <List.Item icon={<IconCheck size={14} color="green" />}>
                  {subscription.max_posts_per_month} posts per month
                </List.Item>
                <List.Item icon={<IconCheck size={14} color="green" />}>
                  {subscription.max_accounts_per_platform} account(s) per platform
                </List.Item>
                <List.Item icon={<IconCheck size={14} color="green" />}>
                  {subscription.max_file_size_mb}MB max file size
                </List.Item>
                <List.Item icon={<IconCheck size={14} color="green" />}>
                  {subscription.analytics_retention_days} days analytics retention
                </List.Item>
                {subscription.priority_support && (
                  <List.Item icon={<IconCheck size={14} color="green" />}>
                    Priority support
                  </List.Item>
                )}
                {subscription.custom_branding && (
                  <List.Item icon={<IconCheck size={14} color="green" />}>
                    Custom branding
                  </List.Item>
                )}
                {subscription.api_access && (
                  <List.Item icon={<IconCheck size={14} color="green" />}>
                    API access
                  </List.Item>
                )}
              </List>
            </div>
            
            <div>
              <Text fw={500} mb="sm">
                Usage This Month
              </Text>
              <Stack gap="md">
                <div>
                  <Group justify="space-between" mb="xs">
                    <Text size="sm">Posts Published</Text>
                    <Text size="sm" fw={500}>
                      {subscription.posts_this_month}/{subscription.max_posts_per_month}
                    </Text>
                  </Group>
                  <Progress 
                    value={postsProgress} 
                    size="md"
                    color={postsProgress > 90 ? 'red' : postsProgress > 70 ? 'yellow' : 'blue'}
                  />
                  <Text size="xs" c="dimmed" mt={4}>
                    {subscription.posts_remaining} posts remaining this month
                  </Text>
                </div>

                {subscription.ends_at && (
                <div>
                  <Group justify="space-between" mb="xs">
                      <Text size="sm">Billing Period</Text>
                    <Text size="sm" fw={500}>
                        {daysRemaining} days left
                      </Text>
                    </Group>
                    <Text size="xs" c="dimmed">
                      Renews on: {new Date(subscription.ends_at).toLocaleDateString()}
                    </Text>
                </div>
                )}
              </Stack>
            </div>
          </SimpleGrid>

          {postsProgress > 80 && (
            <Alert icon={<IconAlertCircle size={16} />} color="orange" variant="light" mt="md">
              <Text size="sm">
                You've used {subscription.posts_this_month} of {subscription.max_posts_per_month} posts this month. 
                Consider upgrading your plan for unlimited posting.
              </Text>
            </Alert>
          )}

          <Group mt="lg">
            <Button variant="light" onClick={() => navigate('/pricing')}>
              View All Plans
            </Button>
            <Button variant="outline" color="red" onClick={handleCancelSubscription}>
              Cancel Subscription
            </Button>
          </Group>
        </Card>

        {/* Plan Benefits */}
          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
          <Paper p="lg" withBorder>
            <ThemeIcon size="xl" variant="light" color="blue" mb="md">
              <IconTrendingUp size={24} />
            </ThemeIcon>
            <Title order={5} mb="sm">Grow Your Reach</Title>
                      <Text size="sm" c="dimmed">
              Publish to {subscription.max_accounts_per_platform} account(s) per platform and reach a wider audience with your content.
                      </Text>
          </Paper>

          <Paper p="lg" withBorder>
            <ThemeIcon size="xl" variant="light" color="green" mb="md">
              <IconUsers size={24} />
            </ThemeIcon>
            <Title order={5} mb="sm">Unlimited Connections</Title>
            <Text size="sm" c="dimmed">
              Connect multiple accounts across all supported social media platforms.
                    </Text>
          </Paper>

          <Paper p="lg" withBorder>
            <ThemeIcon size="xl" variant="light" color="violet" mb="md">
              <IconCrown size={24} />
                    </ThemeIcon>
            <Title order={5} mb="sm">Premium Features</Title>
                      <Text size="sm" c="dimmed">
              Access advanced analytics, priority support, and custom branding options.
                      </Text>
              </Paper>
        </SimpleGrid>

        {/* Security Notice */}
        <Alert icon={<IconShield size={16} />} color="blue" variant="light">
          <Text fw={500} mb="xs">
            Secure Billing
          </Text>
          <Text size="sm">
            All subscription data is encrypted and secure. You can cancel your subscription at any time.
          </Text>
        </Alert>

        {/* Upgrade CTA */}
        {subscription.plan_name === 'Free' && (
          <Card shadow="sm" padding="xl" radius="md" withBorder style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Stack align="center" gap="md">
              <ThemeIcon size={60} variant="light" color="white">
                <IconCrown size={30} />
              </ThemeIcon>
              <div style={{ textAlign: 'center' }}>
                <Title order={3} c="white" mb="xs">
                  Unlock Premium Features
                </Title>
                <Text c="white" size="sm" mb="md">
                  Upgrade to Pro or higher to unlock unlimited posting, advanced analytics, and more!
              </Text>
            </div>
              <Button size="lg" variant="white" onClick={() => navigate('/pricing')}>
                View Premium Plans
              </Button>
          </Stack>
          </Card>
        )}
      </Stack>
    </Container>
  );
}
