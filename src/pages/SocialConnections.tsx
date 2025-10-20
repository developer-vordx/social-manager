import React, { useState, useEffect } from 'react';
import { useSocialConnection } from '../context/SocialProvider';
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
  Modal,
  Stepper,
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
  IconBrandThreads,
  IconBrandTelegram,
  IconBrandTwitch,
  IconBrandVimeo,
  IconBrandTumblr,
  IconBrandReddit,
  IconBrandMastodon,
  IconBrandBluesky,
  IconBrandGithub,
  IconCheck,
  IconPlus,
  IconShield,
  IconRefresh,
  IconExternalLink,
  IconAlertCircle,
  IconLock,
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';

interface SocialPlatform {
  id: string;
  name: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
  color: string;
  connected: boolean;
  username?: string;
  followers?: number;
  lastSync?: Date;
  features: string[];
  description: string;
}

const basePlatforms: SocialPlatform[] = [
  {
    id: 'bluesky',
    name: 'Bluesky',
    icon: IconBrandBluesky,
    color: 'blue',
    connected: false,
    features: ['Posts', 'Feeds', 'Analytics', 'Auto-posting', 'Decentralized social'],
    description: 'Decentralized social network for open social experiences',
  },
  {
    id: 'dailymotion',
    name: 'Dailymotion',
    icon: IconBrandYoutube,
    color: 'orange',
    connected: false,
    features: ['Video Upload', 'Playlists', 'Analytics', 'Monetization', 'Channel management'],
    description: 'Global video platform for sharing and discovering content',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: IconBrandLinkedin,
    color: 'blue',
    connected: false,
    features: ['Posts', 'Articles', 'Company Updates', 'Analytics', 'Auto-posting', 'Networking', 'Job postings', 'Learning content', 'Sales Navigator'],
    description: 'Build professional relationships and share industry insights',
  },
  {
    id: 'mastodon',
    name: 'Mastodon',
    icon: IconBrandMastodon,
    color: 'purple',
    connected: false,
    features: ['Toots', 'Federated Network', 'Analytics', 'Auto-posting', 'Decentralized'],
    description: 'Decentralized social network with user-controlled instances',
  },
  {
    id: 'meta',
    name: 'Meta',
    icon: IconBrandFacebook,
    color: 'blue',
    connected: false,
    features: ['Posts', 'Events', 'Page Analytics', 'Messenger', 'Auto-posting', 'Live streaming', 'Groups', 'Marketplace', 'Advertising insights'],
    description: 'Connect with your community and share updates',
  },
  {
    id: 'minds',
    name: 'Minds',
    icon: IconBrandGithub,
    color: 'green',
    connected: false,
    features: ['Posts', 'Groups', 'Analytics', 'Auto-posting', 'Cryptocurrency rewards', 'Content monetization'],
    description: 'Open source social network with cryptocurrency rewards',
  },
  {
    id: 'odysee',
    name: 'Odysee',
    icon: IconBrandYoutube,
    color: 'red',
    connected: false,
    features: ['Video Upload', 'Playlists', 'Analytics', 'Cryptocurrency rewards', 'Decentralized'],
    description: 'Decentralized video platform with cryptocurrency rewards',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    icon: IconBrandPinterest,
    color: 'red',
    connected: false,
    features: ['Pins', 'Boards', 'Analytics', 'Rich Pins', 'Auto-posting', 'Shopping', 'Idea Pins', 'Trending topics', 'Audience insights'],
    description: 'Share visual content and drive traffic to your website',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    icon: IconBrandReddit,
    color: 'orange',
    connected: false,
    features: ['Posts', 'Comments', 'Subreddits', 'Analytics', 'Auto-posting', 'Community engagement', 'Awards', 'Moderation tools'],
    description: 'The front page of the internet - community discussions and content',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    icon: IconBrandSnapchat,
    color: 'yellow',
    connected: false,
    features: ['Snaps', 'Stories', 'Spotlight', 'Analytics', 'AR Lenses', 'Filters', 'Map integration', 'Snap ads', 'Creator tools'],
    description: 'Share ephemeral content with a younger demographic',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    icon: IconBrandTelegram,
    color: 'blue',
    connected: false,
    features: ['Channel Posts', 'Bot Integration', 'Analytics', 'Broadcast Messages', 'File Sharing'],
    description: 'Secure messaging platform with powerful channel and bot capabilities',
  },
  {
    id: 'threads',
    name: 'Threads',
    icon: IconBrandThreads,
    color: 'dark',
    connected: false,
    features: ['Posts', 'Replies', 'Analytics', 'Auto-posting', 'Cross-platform sharing'],
    description: 'Meta\'s text-based social platform for real-time conversations',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: IconBrandTiktok,
    color: 'dark',
    connected: false, // will be overridden by localStorage
    features: ['Video Posts', 'Analytics', 'Trending Hashtags', 'Auto-posting', 'Live streaming', 'Effects', 'Music library', 'Creator fund', 'Brand partnerships'],
    description: 'Create short-form video content for younger audiences',
  },
  {
    id: 'truthsocial',
    name: 'Truth Social',
    icon: IconBrandTwitter,
    color: 'blue',
    connected: false,
    features: ['Truths', 'Analytics', 'Auto-posting', 'Free speech platform'],
    description: 'Free speech social media platform for open dialogue',
  },
  {
    id: 'tumblr',
    name: 'Tumblr',
    icon: IconBrandTumblr,
    color: 'blue',
    connected: false,
    features: ['Posts', 'Reblogs', 'Analytics', 'Auto-posting', 'Creative content', 'Community building'],
    description: 'Creative microblogging platform for art, culture, and self-expression',
  },
  {
    id: 'twitch',
    name: 'Twitch',
    icon: IconBrandTwitch,
    color: 'purple',
    connected: false,
    features: ['Live Streaming', 'Clips', 'Analytics', 'Auto-posting', 'Chat integration', 'Monetization', 'Subscriptions'],
    description: 'Live streaming platform for gaming and creative content',
  },
  {
    id: 'vimeo',
    name: 'Vimeo',
    icon: IconBrandVimeo,
    color: 'blue',
    connected: false,
    features: ['Video Upload', 'Analytics', 'Auto-posting', 'Professional tools', 'Monetization', 'Collaboration'],
    description: 'Professional video platform for creators and businesses',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    icon: IconBrandTwitter,
    color: 'dark',
    connected: false,
    features: ['Tweets', 'Spaces', 'Analytics', 'Scheduling', 'Auto-posting', 'Thread Management'],
    description: 'Real-time microblogging and social networking platform',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: IconBrandYoutube,
    color: 'red',
    connected: false,
    features: ['Video Upload', 'Thumbnails', 'Analytics', 'Community Posts', 'Live streaming', 'Shorts', 'Playlists', 'Monetization', 'Channel management'],
    description: 'Share video content and build a subscriber base',
  },
];

export function SocialConnections() {
  const { connectSocial, disconnectSocial, syncSocial } = useSocialConnection();
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform | null>(null);
  const [connectionStep, setConnectionStep] = useState(0);
  const [opened, { open, close }] = useDisclosure(false);
  const [platforms, setPlatforms] = useState<SocialPlatform[]>(basePlatforms);

  // Load all platform data from localStorage dynamically
  useEffect(() => {
    const loadPlatformData = () => {
      setPlatforms((prev) =>
        prev.map((platform) => {
          const storedData = localStorage.getItem(`${platform.id}Data`);
          if (storedData) {
            try {
              const data = JSON.parse(storedData);
              return {
                ...platform,
                connected: true,
                username: data.username || data.display_name || data.name || `@${platform.id}_user`,
                followers: data.follower_count || data.followers || data.subscriber_count || 0,
                lastSync: data.last_synced_at ? new Date(data.last_synced_at) : new Date(),
              };
            } catch (e) {
              console.error(`Invalid ${platform.id} data in localStorage`, e);
              return platform;
            }
          }
          return platform;
        })
      );
    };

    loadPlatformData();

    // Listen for storage changes (when user connects new platforms)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && e.key.endsWith('Data') && e.newValue) {
        loadPlatformData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const connectedPlatforms = platforms.filter((p) => p.connected);
  const connectionProgress = (connectedPlatforms.length / platforms.length) * 100;

  const handleConnect = async (platform: SocialPlatform) => {
    setSelectedPlatform(platform);
    setConnectionStep(0);
    open();
    connectSocial(platform.id);
  };

  const handleDisconnect = async (platformId: string) => {
    try {
      await disconnectSocial(platformId);
      // Update platform state
      setPlatforms((prev) =>
        prev.map((p) => 
          p.id === platformId 
            ? { ...p, connected: false, username: undefined, followers: undefined, lastSync: undefined } 
            : p
        )
      );
    } catch (error) {
      console.error(`Failed to disconnect ${platformId}:`, error);
      // Still update UI even if API call fails
      localStorage.removeItem(`${platformId}Data`);
      setPlatforms((prev) =>
        prev.map((p) => 
          p.id === platformId 
            ? { ...p, connected: false, username: undefined, followers: undefined, lastSync: undefined } 
            : p
        )
      );
    }
  };

  const handleSync = async (platformId: string) => {
    try {
      const updatedData = await syncSocial(platformId);
      if (updatedData) {
        // Reload platform data after sync
        setPlatforms((prev) =>
          prev.map((platform) => {
            if (platform.id === platformId) {
              return {
                ...platform,
                username: updatedData.username || updatedData.display_name || updatedData.name || platform.username,
                followers: updatedData.follower_count || updatedData.followers || updatedData.subscriber_count || platform.followers,
                lastSync: new Date(),
              };
            }
            return platform;
          })
        );
      }
    } catch (error) {
      console.error(`Failed to sync ${platformId}:`, error);
    }
  };

  const simulateConnection = () => {
    setConnectionStep(1);
    setTimeout(() => setConnectionStep(2), 2000);
    setTimeout(() => {
      setConnectionStep(3);
      if (selectedPlatform) {
        setPlatforms((prev) =>
          prev.map((p) =>
            p.id === selectedPlatform.id
              ? {
                  ...p,
                  connected: true,
                  username: `@yourcompany_${selectedPlatform.id}`,
                  followers: Math.floor(Math.random() * 10000) + 1000,
                  lastSync: new Date(),
                }
              : p
          )
        );
      }
    }, 4000);
  };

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
                {connectedPlatforms.length} of {platforms.length} platforms connected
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
        {connectedPlatforms.length > 0 && (
          <div>
            <Title order={3} mb="md">
              Connected Accounts
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              {connectedPlatforms.map((platform) => (
                <Card key={platform.id} shadow="sm" padding="lg" radius="md" withBorder>
                  <Group justify="space-between" mb="md">
                    <Group gap="sm">
                      <ThemeIcon size="lg" variant="light" color={platform.color}>
                        <platform.icon size={24} />
                      </ThemeIcon>
                      <div>
                        <Text fw={500}>{platform.name}</Text>
                        <Text size="sm" c="dimmed">
                          {platform.username}
                        </Text>
                      </div>
                    </Group>
                    <Badge color="green" variant="light">
                      Connected
                    </Badge>
                  </Group>

                  <Group justify="space-between" mb="md">
                    <Group gap="lg">
                      <div>
                        <Text size="sm" c="dimmed">
                          Followers
                        </Text>
                        <Text fw={500}>{platform.followers?.toLocaleString()}</Text>
                      </div>
                      <div>
                        <Text size="sm" c="dimmed">
                          Last Sync
                        </Text>
                        <Text fw={500} size="sm">
                          {platform.lastSync?.toLocaleTimeString()}
                        </Text>
                      </div>
                    </Group>
                  </Group>

                  <Group>
                    <Button
                      variant="light"
                      size="xs"
                      leftSection={<IconRefresh size={14} />}
                      onClick={() => handleSync(platform.id)}
                    >
                      Sync
                    </Button>
                    <Button
                      variant="light"
                      color="red"
                      size="xs"
                      onClick={() => handleDisconnect(platform.id)}
                    >
                      Disconnect
                    </Button>
                  </Group>
                </Card>
              ))}
            </SimpleGrid>
          </div>
        )}

        {/* Available Platforms */}
        <div>
          <Title order={3} mb="md">
            Available Platforms
          </Title>
          <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="md">
            {platforms
              .filter((platform) => !platform.connected)
              .map((platform) => (
                <Card key={platform.id} shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack gap="md">
                    <Group justify="space-between">
                      <Group gap="sm">
                        <ThemeIcon size="lg" variant="light" color={platform.color}>
                          <platform.icon size={24} />
                        </ThemeIcon>
                        <div>
                          <Text fw={500}>{platform.name}</Text>
                          <Badge size="xs" variant="light">
                            Not Connected
                          </Badge>
                        </div>
                      </Group>
                    </Group>

                    <Text size="sm" c="dimmed">
                      {platform.description}
                    </Text>

                    <div>
                      <Text size="sm" fw={500} mb="xs">
                        Features:
                      </Text>
                      <List spacing="xs" size="xs">
                        {platform.features.slice(0, 3).map((feature, index) => (
                          <List.Item key={index} icon={<IconCheck size={12} color="green" />}>
                            {feature}
                          </List.Item>
                        ))}
                        {platform.features.length > 3 && (
                          <List.Item icon={<Text size="xs" c="dimmed">+{platform.features.length - 3} more</Text>} />
                        )}
                      </List>
                    </div>

                    <Button
                      fullWidth
                      leftSection={<IconPlus size={16} />}
                      onClick={() => handleConnect(platform)}
                    >
                      Connect {platform.name}
                    </Button>
                  </Stack>
                </Card>
              ))}
          </SimpleGrid>
        </div>

        {/* Connection Modal */}
        <Modal opened={opened} onClose={close} title={`Connect ${selectedPlatform?.name}`} size="md" centered>
          {selectedPlatform && (
            <Stack gap="lg">
              <Group gap="sm">
                <ThemeIcon size="xl" variant="light" color={selectedPlatform.color}>
                  <selectedPlatform.icon size={30} />
                </ThemeIcon>
                <div>
                  <Text fw={500} size="lg">
                    {selectedPlatform.name}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {selectedPlatform.description}
                  </Text>
                </div>
              </Group>

              <Stepper active={connectionStep}>
                <Stepper.Step label="Authorize" description="Grant permissions" icon={<IconLock size={18} />}>
                  <Stack gap="md" py="md">
                    <Alert icon={<IconAlertCircle size={16} />} color="blue" variant="light">
                      <Text size="sm">
                        You'll be redirected to {selectedPlatform.name} to authorize Meedyo to access your account.
                      </Text>
                    </Alert>
                    <List spacing="xs" size="sm">
                      <List.Item icon={<IconCheck size={14} color="green" />}>Read and write posts</List.Item>
                      <List.Item icon={<IconCheck size={14} color="green" />}>Access basic profile information</List.Item>
                      <List.Item icon={<IconCheck size={14} color="green" />}>View analytics and insights</List.Item>
                    </List>
                  </Stack>
                </Stepper.Step>

                <Stepper.Step label="Connecting" description="Establishing connection" loading={connectionStep === 1}>
                  <Center py="xl">
                    <Stack align="center" gap="md">
                      <Text>Connecting to {selectedPlatform.name}...</Text>
                      <Text size="sm" c="dimmed">
                        This may take a few seconds
                      </Text>
                    </Stack>
                  </Center>
                </Stepper.Step>

                <Stepper.Step label="Complete" description="Successfully connected" icon={<IconCheck size={18} />}>
                  <Stack align="center" gap="md" py="md">
                    <ThemeIcon size={60} variant="light" color="green">
                      <IconCheck size={30} />
                    </ThemeIcon>
                    <div style={{ textAlign: 'center' }}>
                      <Text fw={500} mb="xs">
                        Successfully Connected!
                      </Text>
                      <Text size="sm" c="dimmed">
                        Your {selectedPlatform.name} account is now connected to Meedyo.
                      </Text>
                    </div>
                  </Stack>
                </Stepper.Step>
              </Stepper>

              <Group justify="flex-end" mt="md">
                {connectionStep === 0 && (
                  <>
                    <Button variant="light" onClick={close}>
                      Cancel
                    </Button>
                    <Button leftSection={<IconExternalLink size={16} />} onClick={simulateConnection}>
                      Authorize on {selectedPlatform.name}
                    </Button>
                  </>
                )}
                {connectionStep === 3 && <Button onClick={close}>Done</Button>}
              </Group>
            </Stack>
          )}
        </Modal>
      </Stack>
    </Container>
  );
}