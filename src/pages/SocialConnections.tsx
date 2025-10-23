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
  ThemeIcon,
  Progress,
  SimpleGrid,
  List,
  Alert,
  Loader,
  Center,
} from '@mantine/core';
import {
  IconBrandFacebook,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandYoutube,
  IconBrandTiktok,
  IconBrandPinterest,
  IconBrandSnapchat,
  IconBrandTelegram,
  IconBrandTwitch,
  IconBrandVimeo,
  IconBrandTumblr,
  IconBrandReddit,
  IconBrandMastodon,
  IconBrandBluesky,
  IconCheck,
  IconPlus,
  IconShield,
  IconRefresh,
  IconX,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import socialService, { ConnectedAccount } from '../services/socialService';

// Platform configuration
const platformConfig: Record<string, {
  name: string;
  icon: any;
  color: string;
  description: string;
  features: string[];
}> = {
  tiktok: {
    name: 'TikTok',
    icon: IconBrandTiktok,
    color: 'dark',
    description: 'Create short-form video content for younger audiences',
    features: ['Video Posts', 'Analytics', 'Trending Hashtags', 'Auto-posting'],
  },
  x: {
    name: 'X (Twitter)',
    icon: IconBrandTwitter,
    color: 'dark',
    description: 'Real-time microblogging and social networking',
    features: ['Tweets', 'Spaces', 'Analytics', 'Scheduling'],
  },
  facebook: {
    name: 'Facebook',
    icon: IconBrandFacebook,
    color: 'blue',
    description: 'Connect with your community and share updates',
    features: ['Posts', 'Events', 'Page Analytics', 'Auto-posting'],
  },
  instagram: {
    name: 'Instagram',
    icon: IconBrandFacebook,
    color: 'pink',
    description: 'Visual storytelling and brand building',
    features: ['Posts', 'Stories', 'Reels', 'Analytics'],
  },
  youtube: {
    name: 'YouTube',
    icon: IconBrandYoutube,
    color: 'red',
    description: 'Share video content and build a subscriber base',
    features: ['Video Upload', 'Thumbnails', 'Analytics', 'Shorts'],
  },
  linkedin: {
    name: 'LinkedIn',
    icon: IconBrandLinkedin,
    color: 'blue',
    description: 'Professional networking and B2B content',
    features: ['Posts', 'Articles', 'Company Updates', 'Analytics'],
  },
  pinterest: {
    name: 'Pinterest',
    icon: IconBrandPinterest,
    color: 'red',
    description: 'Share visual content and drive traffic',
    features: ['Pins', 'Boards', 'Analytics', 'Auto-posting'],
  },
  reddit: {
    name: 'Reddit',
    icon: IconBrandReddit,
    color: 'orange',
    description: 'Community discussions and content sharing',
    features: ['Posts', 'Comments', 'Subreddits', 'Analytics'],
  },
  telegram: {
    name: 'Telegram',
    icon: IconBrandTelegram,
    color: 'blue',
    description: 'Messaging and channel broadcasting',
    features: ['Channel Posts', 'Bot Integration', 'Analytics'],
  },
  twitch: {
    name: 'Twitch',
    icon: IconBrandTwitch,
    color: 'purple',
    description: 'Live streaming for gaming and creative content',
    features: ['Live Streaming', 'Clips', 'Analytics', 'Chat'],
  },
  vimeo: {
    name: 'Vimeo',
    icon: IconBrandVimeo,
    color: 'blue',
    description: 'Professional video platform',
    features: ['Video Upload', 'Analytics', 'Professional tools'],
  },
  tumblr: {
    name: 'Tumblr',
    icon: IconBrandTumblr,
    color: 'blue',
    description: 'Microblogging and creative content',
    features: ['Posts', 'Reblogs', 'Analytics', 'Auto-posting'],
  },
  mastodon: {
    name: 'Mastodon',
    icon: IconBrandMastodon,
    color: 'purple',
    description: 'Decentralized social networking',
    features: ['Toots', 'Federated Network', 'Analytics'],
  },
  bluesky: {
    name: 'Bluesky',
    icon: IconBrandBluesky,
    color: 'blue',
    description: 'Decentralized social networking',
    features: ['Posts', 'Feeds', 'Analytics', 'Auto-posting'],
  },
  snapchat: {
    name: 'Snapchat',
    icon: IconBrandSnapchat,
    color: 'yellow',
    description: 'Ephemeral content sharing',
    features: ['Login only (no posting)', 'Authentication'],
  },
};

export function SocialConnections() {
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [availablePlatforms, setAvailablePlatforms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (isMounted) {
        await Promise.all([
          loadConnectedAccounts(),
          loadAvailablePlatforms()
        ]);
      }
    };
    
    load();
    
    return () => {
      isMounted = false;
    };
  }, []); // Empty dependency array - only load once

  const loadAvailablePlatforms = async () => {
    try {
      const platforms = await socialService.getAllPlatforms();
      // Map backend platforms to frontend platformConfig format
      const platformMap: any = {};
      platforms.forEach(platform => {
        // Use existing icons from platformConfig or default
        const existingConfig = platformConfig[platform.slug];
        platformMap[platform.slug] = {
          name: platform.name,
          icon: existingConfig?.icon || IconBrandFacebook,
          color: platform.color || existingConfig?.color || 'blue',
          description: platform.description || existingConfig?.description || `Connect your ${platform.name} account`,
          features: existingConfig?.features || ['Posts', 'Analytics'],
        };
      });
      setAvailablePlatforms(Object.keys(platformMap));
      // Optionally update platformConfig dynamically
    } catch (error) {
      console.error('Failed to load platforms:', error);
    }
  };

  const loadConnectedAccounts = async () => {
    try {
      setLoading(true);
      const accounts = await socialService.getConnectedAccounts();
      setConnectedAccounts(Array.isArray(accounts) ? accounts : []);
    } catch (error: any) {
      console.error('Failed to load connected accounts:', error);
      setConnectedAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (platform: string) => {
    try {
      setConnectingPlatform(platform);
      const response = await socialService.getAuthUrl(platform);
      
      if (response.auth_url) {
        // Redirect to OAuth URL
        window.location.href = response.auth_url;
      }
    } catch (error: any) {
      notifications.show({
        title: 'Connection Error',
        message: error.message || `Failed to connect ${platform}`,
        color: 'red',
      });
      setConnectingPlatform(null);
    }
  };

  const handleDisconnect = async (accountId: number, platformName: string) => {
    if (!confirm(`Are you sure you want to disconnect your ${platformName} account?`)) {
      return;
    }

    try {
      await socialService.disconnectAccount(accountId);
      
      notifications.show({
        title: 'Account Disconnected',
        message: `${platformName} account has been disconnected`,
        color: 'blue',
        icon: <IconCheck size={16} />,
      });

      // Reload accounts
      loadConnectedAccounts();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to disconnect account',
        color: 'red',
      });
    }
  };

  const handleSync = async (accountId: number, platformName: string) => {
    try {
      await socialService.syncAccount(accountId);
      
      notifications.show({
        title: 'Sync Complete',
        message: `${platformName} account data has been updated`,
        color: 'green',
        icon: <IconCheck size={16} />,
      });

      // Reload accounts
      loadConnectedAccounts();
    } catch (error: any) {
      notifications.show({
        title: 'Sync Failed',
        message: error.message || 'Failed to sync account data',
        color: 'red',
      });
    }
  };

  const connectedPlatforms = Array.isArray(connectedAccounts) 
    ? connectedAccounts.map(a => a.socialAccount?.slug || '')
    : [];
  const unconnectedPlatforms = Object.keys(platformConfig).filter(
    platform => !connectedPlatforms.includes(platform)
  );

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  const connectionProgress = Array.isArray(connectedAccounts) && connectedAccounts.length > 0 
    ? (connectedAccounts.length / Object.keys(platformConfig).length) * 100 
    : 0;

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Title order={1}>Social Media Connections</Title>
            <Text c="dimmed" mt={4}>
              Connect your social media accounts to start managing all your content from one place
            </Text>
          </div>
        </Group>

        {/* Connection Progress */}
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Group justify="space-between" mb="md">
            <div>
              <Text fw={500} mb="xs">
                Connection Progress
              </Text>
              <Text size="sm" c="dimmed">
                {Array.isArray(connectedAccounts) ? connectedAccounts.length : 0} of {Object.keys(platformConfig).length} platforms connected
              </Text>
            </div>
            <Badge size="lg" variant="light" color="blue">
              {Math.round(connectionProgress)}% Complete
            </Badge>
          </Group>
          <Progress value={connectionProgress} size="lg" radius="md" />
        </Card>

        {/* Security Notice */}
        <Alert icon={<IconShield size={16} />} color="blue" variant="light">
          <Text fw={500} mb="xs">
            Your data is secure
          </Text>
          <Text size="sm">
            We use OAuth 2.0 authentication and never store your passwords. All connections are encrypted and can be revoked at any time.
          </Text>
        </Alert>

        {/* Connected Accounts */}
        {Array.isArray(connectedAccounts) && connectedAccounts.length > 0 && (
          <div>
            <Title order={3} mb="md">
              Connected Accounts
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              {connectedAccounts.map((account) => {
                const platform = account.socialAccount?.slug || '';
                const config = platformConfig[platform];
                
                if (!config) return null;

                const PlatformIcon = config.icon;

                return (
                  <Card key={account.id} shadow="sm" padding="lg" radius="md" withBorder>
                  <Group justify="space-between" mb="md">
                    <Group gap="sm">
                        <ThemeIcon size="lg" variant="light" color={config.color}>
                          <PlatformIcon size={24} />
                      </ThemeIcon>
                      <div>
                          <Text fw={500}>{config.name}</Text>
                        <Text size="sm" c="dimmed">
                            @{account.username}
                        </Text>
                      </div>
                    </Group>
                    <Badge color="green" variant="light">
                      Connected
                    </Badge>
                  </Group>

                  <Group justify="space-between" mb="md">
                      <div>
                        <Text size="sm" c="dimmed">Followers</Text>
                        <Text fw={500}>{account.follower_count?.toLocaleString() || 0}</Text>
                      </div>
                      {account.following_count !== undefined && (
                        <div>
                          <Text size="sm" c="dimmed">Following</Text>
                          <Text fw={500}>{account.following_count?.toLocaleString() || 0}</Text>
                        </div>
                      )}
                      {account.last_synced_at && (
                      <div>
                          <Text size="sm" c="dimmed">Last Sync</Text>
                        <Text fw={500} size="sm">
                            {new Date(account.last_synced_at).toLocaleDateString()}
                        </Text>
                      </div>
                      )}
                  </Group>

                  <Group>
                    <Button
                      variant="light"
                      size="xs"
                      leftSection={<IconRefresh size={14} />}
                        onClick={() => handleSync(account.id, config.name)}
                    >
                      Sync
                    </Button>
                    <Button
                      variant="light"
                      color="red"
                      size="xs"
                        leftSection={<IconX size={14} />}
                        onClick={() => handleDisconnect(account.id, config.name)}
                    >
                      Disconnect
                    </Button>
                  </Group>
                </Card>
                );
              })}
            </SimpleGrid>
          </div>
        )}

        {/* Available Platforms */}
        {unconnectedPlatforms.length > 0 && (
        <div>
          <Title order={3} mb="md">
            Available Platforms
          </Title>
          <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="md">
              {unconnectedPlatforms.map((platform) => {
                const config = platformConfig[platform];
                if (!config) return null;

                const PlatformIcon = config.icon;
                const isConnecting = connectingPlatform === platform;

                return (
                  <Card key={platform} shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack gap="md">
                    <Group justify="space-between">
                      <Group gap="sm">
                          <ThemeIcon size="lg" variant="light" color={config.color}>
                            <PlatformIcon size={24} />
                        </ThemeIcon>
                        <div>
                            <Text fw={500}>{config.name}</Text>
                          <Badge size="xs" variant="light">
                            Not Connected
                          </Badge>
                        </div>
                      </Group>
                    </Group>

                    <Text size="sm" c="dimmed">
                        {config.description}
                    </Text>

                    <div>
                      <Text size="sm" fw={500} mb="xs">
                        Features:
                      </Text>
                      <List spacing="xs" size="xs">
                          {config.features.slice(0, 3).map((feature, index) => (
                          <List.Item key={index} icon={<IconCheck size={12} color="green" />}>
                            {feature}
                          </List.Item>
                        ))}
                          {config.features.length > 3 && (
                            <Text size="xs" c="dimmed" mt="xs">
                              +{config.features.length - 3} more
                            </Text>
                        )}
                      </List>
                    </div>

                    <Button
                      fullWidth
                      leftSection={<IconPlus size={16} />}
                      onClick={() => handleConnect(platform)}
                        loading={isConnecting}
                        disabled={isConnecting}
                    >
                        {isConnecting ? 'Connecting...' : `Connect ${config.name}`}
                    </Button>
                  </Stack>
                </Card>
                );
              })}
          </SimpleGrid>
        </div>
        )}

        {/* Empty State */}
        {connectedAccounts.length === 0 && !loading && (
          <Card shadow="sm" padding="xl" radius="md" withBorder>
                    <Stack align="center" gap="md">
              <ThemeIcon size={80} variant="light" color="blue">
                <IconPlus size={40} />
                    </ThemeIcon>
                    <div style={{ textAlign: 'center' }}>
                <Title order={3} mb="xs">
                  Connect Your First Platform
                </Title>
                <Text c="dimmed" size="sm" mb="md">
                  Start by connecting your social media accounts to manage all your content from one place
                      </Text>
                    </div>
              <Text size="sm" c="dimmed">
                Choose a platform above to get started
              </Text>
            </Stack>
          </Card>
          )}
      </Stack>
    </Container>
  );
}
