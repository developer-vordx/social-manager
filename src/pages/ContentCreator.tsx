import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  Text,
  Title,
  Button,
  Stack,
  Group,
  Textarea,
  Badge,
  Paper,
  Tabs,
  FileInput,
  Image,
  Container,
  Modal,
  Switch,
  Divider,
  Alert,
  Progress,
  Checkbox,
  SimpleGrid,
  MultiSelect,
  TagsInput,
  List,
  ThemeIcon,
} from '@mantine/core';
import {
  IconUpload,
  IconHash,
  IconCalendar,
  IconClock,
  IconPhoto,
  IconVideo,
  IconX,
  IconCheck,
  IconAlertCircle,
  IconBrandTiktok,
  IconBrandInstagram,
  IconBrandFacebook,
  IconBrandYoutube,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandPinterest,
  IconBrandReddit,
  IconSparkles,
  IconBulb,
  IconWand,
} from '@tabler/icons-react';
import { useDisclosure } from '@mantine/hooks';
import { DateTimePicker } from '@mantine/dates';
import { useNavigate } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import postService, { CreatePostData } from '../services/postService';
import socialService, { ConnectedAccount } from '../services/socialService';

// Platform icons mapping
const platformIcons: Record<string, any> = {
  tiktok: IconBrandTiktok,
  instagram: IconBrandInstagram,
  facebook: IconBrandFacebook,
  youtube: IconBrandYoutube,
  x: IconBrandTwitter,
  linkedin: IconBrandLinkedin,
  pinterest: IconBrandPinterest,
  reddit: IconBrandReddit,
};

export function ContentCreator() {
  const navigate = useNavigate();
  
  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [scheduledTime, setScheduledTime] = useState<Date | null>(null);
  const [isScheduled, setIsScheduled] = useState(false);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [availablePlatforms, setAvailablePlatforms] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string>('compose');
  const [previewModalOpened, { open: openPreview, close: closePreview }] = useDisclosure(false);
  
  // AI states
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiHashtags, setAiHashtags] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Load connected social accounts and platforms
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
      setAvailablePlatforms(platforms);
    } catch (error) {
      console.error('Failed to load platforms:', error);
    }
  };

  const loadConnectedAccounts = async () => {
    try {
      const accounts = await socialService.getConnectedAccounts();
      setConnectedAccounts(Array.isArray(accounts) ? accounts : []);
    } catch (error) {
      console.error('Failed to load connected accounts:', error);
      setConnectedAccounts([]);
    }
  };

  const handleFileUpload = (files: File | File[] | null) => {
    if (!files) {
      setUploadedFiles([]);
      return;
    }
    
    const fileArray = Array.isArray(files) ? files : [files];
    setUploadedFiles(fileArray);
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (action: 'draft' | 'publish') => {
    try {
      setLoading(true);

      if (!title.trim()) {
        notifications.show({
          title: 'Validation Error',
          message: 'Please enter a title for your post',
          color: 'red',
        });
        return;
      }

      if (action === 'publish' && selectedPlatforms.length === 0) {
        notifications.show({
          title: 'Validation Error',
          message: 'Please select at least one platform to publish',
          color: 'red',
        });
        return;
      }

      const postData: CreatePostData = {
        title,
        description,
        tags,
        target_platforms: selectedPlatforms,
        files: uploadedFiles,
        scheduled_at: isScheduled && scheduledTime ? scheduledTime.toISOString() : undefined,
      };

      const result = await postService.createPost(postData);

      notifications.show({
        title: 'Success',
        message: result.message || 'Post created successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });

      // If publishing immediately
      if (action === 'publish') {
        try {
          const publishResult = await postService.publishPost(result.post.id, {
            platforms: selectedPlatforms,
          });

          const successfulPlatforms = Object.entries(publishResult.results)
            .filter(([_, result]) => result.success)
            .map(([platform]) => platform);

          notifications.show({
            title: 'Publishing Complete',
            message: `Successfully published to ${successfulPlatforms.length} platform(s)`,
            color: 'green',
          });
        } catch (publishError: any) {
          notifications.show({
            title: 'Publishing Failed',
            message: publishError.message,
            color: 'red',
          });
        }
      }

      // Reset form
      setTitle('');
      setDescription('');
      setSelectedPlatforms([]);
      setTags([]);
      setUploadedFiles([]);
      setScheduledTime(null);
      setIsScheduled(false);

      // Navigate to posts page
      setTimeout(() => navigate('/dashboard/posts'), 1000);

    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to create post',
        color: 'red',
        icon: <IconAlertCircle size={16} />,
      });
    } finally {
      setLoading(false);
    }
  };

  const getConnectedPlatforms = () => {
    if (!Array.isArray(connectedAccounts)) return [];
    return connectedAccounts.map(account => ({
      value: account.socialAccount?.slug || '',
      label: account.socialAccount?.name || '',
    }));
  };

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Title order={1}>Create Content</Title>
            <Text c="dimmed" mt={4}>
              Create and publish content across all your connected social media platforms
            </Text>
          </div>
        </Group>

        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tabs.List>
            <Tabs.Tab value="compose">
              Compose
            </Tabs.Tab>
            <Tabs.Tab value="ai-assistant" leftSection={<IconSparkles size={14} />}>
              AI Assistant
            </Tabs.Tab>
            <Tabs.Tab value="schedule" leftSection={<IconClock size={14} />}>
              Scheduling
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="compose" pt="xl">
            <Grid>
              <Grid.Col span={{ base: 12, md: 8 }}>
                <Card shadow="sm" padding="xl" radius="md" withBorder>
                  <Stack gap="lg">
                    {/* Platform Selection */}
                    <div>
                      <Text fw={500} mb="sm">Select Platforms *</Text>
                      {!Array.isArray(connectedAccounts) || connectedAccounts.length === 0 ? (
                        <Alert color="blue" variant="light">
                          <Text size="sm">
                            You haven't connected any social media accounts yet.{' '}
                            <Button
                              variant="subtle"
                              size="xs"
                              onClick={() => navigate('/dashboard/social-connections')}
                            >
                              Connect now
                            </Button>
                          </Text>
                        </Alert>
                      ) : (
                      <Group gap="xs">
                          {Array.isArray(connectedAccounts) && connectedAccounts.map((account) => {
                            const platform = account.socialAccount?.slug || '';
                            const PlatformIcon = platformIcons[platform] || IconPhoto;
                            const isSelected = selectedPlatforms.includes(platform);
                            
                            return (
                              <Paper
                                key={account.id}
                                p="sm"
                                withBorder
                                style={{
                                  cursor: 'pointer',
                                  border: isSelected ? '2px solid #228be6' : undefined,
                                  background: isSelected ? '#e7f5ff' : undefined,
                                }}
                                onClick={() => {
                                  if (isSelected) {
                                    setSelectedPlatforms(prev => prev.filter(p => p !== platform));
                                  } else {
                                    setSelectedPlatforms(prev => [...prev, platform]);
                                  }
                                }}
                              >
                                <Stack gap="xs" align="center">
                                  <PlatformIcon size={24} />
                                  <Text size="xs">{account.socialAccount?.name}</Text>
                                  {isSelected && <IconCheck size={14} color="blue" />}
                                </Stack>
                              </Paper>
                            );
                          })}
                      </Group>
                      )}
                    </div>
                    
                    {/* Title */}
                    <Textarea
                      label="Title *"
                      placeholder="Give your post a catchy title..."
                      minRows={2}
                      value={title}
                      onChange={(e) => setTitle(e.currentTarget.value)}
                      error={title.length > 150 ? 'Title too long (max 150 characters)' : null}
                    />

                    {/* Description */}
                    <div>
                      <Group justify="space-between" mb="sm">
                        <Text fw={500}>Description</Text>
                        <Group gap="xs">
                          <Button
                            size="xs"
                            variant="light"
                            leftSection={<IconSparkles size={14} />}
                            onClick={() => {
                              notifications.show({
                                title: 'AI Feature',
                                message: 'AI content generation will be available soon!',
                                color: 'blue',
                                icon: <IconSparkles size={16} />,
                              });
                            }}
                          >
                            Generate with AI
                          </Button>
                          <Text size="xs" c="dimmed">
                            {description.length}/2200 characters
                          </Text>
                          <Progress value={(description.length / 2200) * 100} size="xs" w={100} />
                        </Group>
                      </Group>

                      <Textarea
                        placeholder="Write your caption here..."
                        minRows={6}
                        value={description}
                        onChange={(e) => setDescription(e.currentTarget.value)}
                        error={description.length > 2200 ? 'Description too long' : null}
                      />
                        </div>

                    {/* Tags/Hashtags */}
                    <div>
                      <Group justify="space-between" mb="xs">
                        <Text component="label" size="sm" fw={500}>
                          Tags/Hashtags
                        </Text>
                        <Button
                          size="xs"
                          variant="light"
                          leftSection={<IconWand size={14} />}
                          onClick={() => {
                            notifications.show({
                              title: 'AI Feature',
                              message: 'AI hashtag suggestions will be available soon!',
                              color: 'blue',
                              icon: <IconSparkles size={16} />,
                            });
                          }}
                        >
                          AI Suggestions
                      </Button>
                      </Group>
                      <TagsInput
                        placeholder="Enter tag and press Enter"
                        value={tags}
                        onChange={setTags}
                        leftSection={<IconHash size={16} />}
                        description={`${tags.length}/30 tags`}
                        error={tags.length > 30 ? 'Maximum 30 tags allowed' : null}
                      />
                    </div>

                    <Divider />

                    {/* Action Buttons */}
                    <Group justify="flex-end">
                      <Button
                        variant="light"
                        onClick={() => handleSubmit('draft')}
                        disabled={loading || !title.trim() || selectedPlatforms.length === 0}
                      >
                        Save as Draft
                      </Button>
                      <Button
                        onClick={() => handleSubmit('publish')}
                        loading={loading}
                        disabled={!title.trim() || selectedPlatforms.length === 0}
                      >
                        {isScheduled ? 'Schedule Post' : 'Publish Now'}
                      </Button>
                    </Group>
                  </Stack>
                </Card>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <Stack>
                  {/* Media Upload */}
                  <Card shadow="sm" padding="lg" radius="md" withBorder>
                    <Title order={4} mb="md">
                      Media Upload
                    </Title>
                    <FileInput
                      placeholder="Upload image or video"
                      leftSection={<IconUpload size={14} />}
                      accept="image/*,video/*"
                      multiple
                      onChange={handleFileUpload}
                      description="You can upload multiple files"
                    />
                    
                    {uploadedFiles.length > 0 && (
                      <Stack mt="md" gap="xs">
                        {uploadedFiles.map((file, index) => (
                          <Paper key={index} p="sm" withBorder>
                            <Group justify="space-between">
                              <Group gap="xs">
                                {file.type.startsWith('image/') ? (
                                  <IconPhoto size={16} />
                                ) : (
                                  <IconVideo size={16} />
                                )}
                                <Text size="sm" lineClamp={1}>
                                  {file.name}
                        </Text>
                              </Group>
                              <Button
                                variant="subtle"
                                color="red"
                                size="xs"
                                onClick={() => handleRemoveFile(index)}
                              >
                                <IconX size={14} />
                              </Button>
                            </Group>
                            {file.type.startsWith('image/') && (
                        <Image
                                src={URL.createObjectURL(file)}
                          alt="Preview"
                          radius="sm"
                                h={80}
                          fit="cover"
                                mt="xs"
                        />
                            )}
                        </Paper>
                      ))}
                    </Stack>
                    )}
                  </Card>

                  {/* Preview */}
                  <Card shadow="sm" padding="lg" radius="md" withBorder>
                    <Group justify="space-between" mb="md">
                      <Title order={4}>Preview</Title>
                      <Badge size="sm" variant="light">
                        {selectedPlatforms.length} platform{selectedPlatforms.length !== 1 ? 's' : ''}
                      </Badge>
                    </Group>
                    <Paper p="md" withBorder>
                      <Stack gap="xs">
                          <Text size="sm" fw={500}>
                          {title || 'Post title'}
                          </Text>
                        <Text size="sm">
                          {description || 'Your description will appear here...'}
                        </Text>
                        {tags.length > 0 && (
                          <Group gap={4}>
                            {tags.slice(0, 5).map((tag, index) => (
                              <Text key={index} size="xs" c="blue">
                                #{tag.replace(/^#/, '')}
                              </Text>
                            ))}
                            {tags.length > 5 && (
                              <Text size="xs" c="dimmed">
                                +{tags.length - 5} more
                          </Text>
                            )}
                          </Group>
                        )}
                        {isScheduled && scheduledTime && (
                          <Text size="xs" c="dimmed">
                            Scheduled for: {scheduledTime.toLocaleString()}
                          </Text>
                        )}
                      </Stack>
                    </Paper>
                  </Card>

                  {/* Quick Stats */}
                  {Array.isArray(connectedAccounts) && connectedAccounts.length > 0 && (
                    <Card shadow="sm" padding="lg" radius="md" withBorder>
                      <Title order={4} mb="md">
                        Connected Accounts
                    </Title>
                      <Stack gap="xs">
                        {Array.isArray(connectedAccounts) && connectedAccounts.slice(0, 3).map((account) => (
                          <Group key={account.id} gap="xs">
                            <IconCheck size={14} color="green" />
                            <Text size="sm">{account.socialAccount?.name}</Text>
                            <Text size="xs" c="dimmed">
                              @{account.username}
                    </Text>
                </Group>
                        ))}
                        {Array.isArray(connectedAccounts) && connectedAccounts.length > 3 && (
                          <Text size="xs" c="dimmed">
                            +{connectedAccounts.length - 3} more accounts
                          </Text>
                        )}
              </Stack>
            </Card>
                  )}
                </Stack>
              </Grid.Col>
            </Grid>
          </Tabs.Panel>

          <Tabs.Panel value="ai-assistant" pt="xl">
            <Grid>
              <Grid.Col span={{ base: 12, md: 8 }}>
            <Card shadow="sm" padding="xl" radius="md" withBorder>
              <Stack gap="xl">
                  <div>
                    <Title order={3} mb="sm">
                        AI Content Assistant
                    </Title>
                    <Text c="dimmed">
                        Let AI help you create engaging content for your audience
                    </Text>
                  </div>

                    <Alert color="blue" variant="light" icon={<IconSparkles size={16} />}>
                      <Text size="sm" fw={500} mb="xs">
                        AI Features Coming Soon!
                    </Text>
                      <Text size="sm">
                        We're working on bringing you powerful AI tools including:
                    </Text>
                      <List size="sm" mt="xs">
                        <List.Item>✨ AI Content Generation - Create engaging posts in seconds</List.Item>
                        <List.Item>🎯 Smart Hashtag Suggestions - Get trending and relevant hashtags</List.Item>
                        <List.Item>📝 Caption Variations - Generate multiple caption options</List.Item>
                        <List.Item>🔄 Content Repurposing - Adapt content for different platforms</List.Item>
                        <List.Item>🎨 Tone & Style Adjustment - Match your brand voice</List.Item>
                    </List>
                    </Alert>

                    <Divider label="Try AI Features (Demo)" />

                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                      <Card shadow="sm" padding="lg" withBorder>
                        <Stack gap="md">
                              <Group gap="xs">
                            <ThemeIcon variant="light" size="lg" color="violet">
                              <IconSparkles size={20} />
                                  </ThemeIcon>
                            <div>
                              <Text fw={500}>AI Caption Writer</Text>
                              <Text size="xs" c="dimmed">Generate engaging captions</Text>
                            </div>
                              </Group>
                              <Text size="sm">
                            Describe your post and let AI create compelling captions optimized for each platform.
                              </Text>
                          <Button
                            variant="light"
                            fullWidth
                            leftSection={<IconSparkles size={14} />}
                            onClick={() => {
                              notifications.show({
                                title: 'Coming Soon',
                                message: 'AI Caption Writer will be available in the next update!',
                                color: 'blue',
                              });
                            }}
                          >
                            Generate Caption
                  </Button>
              </Stack>
            </Card>

                      <Card shadow="sm" padding="lg" withBorder>
                        <Stack gap="md">
                          <Group gap="xs">
                            <ThemeIcon variant="light" size="lg" color="blue">
                              <IconHash size={20} />
                            </ThemeIcon>
                  <div>
                              <Text fw={500}>Hashtag Generator</Text>
                              <Text size="xs" c="dimmed">Find trending hashtags</Text>
                  </div>
      </Group>
                          <Text size="sm">
                            Get AI-powered hashtag suggestions based on your content and target audience.
        </Text>
                          <Button
                            variant="light"
                            fullWidth
                            leftSection={<IconHash size={14} />}
                            onClick={() => {
                              notifications.show({
                                title: 'Coming Soon',
                                message: 'AI Hashtag Generator will be available in the next update!',
                                color: 'blue',
                              });
                            }}
                          >
                            Suggest Hashtags
                          </Button>
                        </Stack>
                      </Card>

                      <Card shadow="sm" padding="lg" withBorder>
                  <Stack gap="md">
                          <Group gap="xs">
                            <ThemeIcon variant="light" size="lg" color="green">
                          <IconBulb size={20} />
                        </ThemeIcon>
                            <div>
                              <Text fw={500}>Content Ideas</Text>
                              <Text size="xs" c="dimmed">Never run out of ideas</Text>
                            </div>
                      </Group>
                          <Text size="sm">
                            Get creative content ideas tailored to your niche and audience preferences.
                      </Text>
                          <Button
                            variant="light"
                            fullWidth
                            leftSection={<IconBulb size={14} />}
                            onClick={() => {
                              notifications.show({
                                title: 'Coming Soon',
                                message: 'AI Content Ideas will be available in the next update!',
                                color: 'blue',
                              });
                            }}
                          >
                            Get Ideas
                      </Button>
                        </Stack>
                      </Card>

                      <Card shadow="sm" padding="lg" withBorder>
                        <Stack gap="md">
                          <Group gap="xs">
                            <ThemeIcon variant="light" size="lg" color="orange">
                              <IconWand size={20} />
                        </ThemeIcon>
                            <div>
                              <Text fw={500}>Content Optimizer</Text>
                              <Text size="xs" c="dimmed">Improve your posts</Text>
                            </div>
                      </Group>
                          <Text size="sm">
                            Optimize your content for better engagement with AI-powered suggestions.
                      </Text>
                          <Button
                            variant="light"
                            fullWidth
                            leftSection={<IconWand size={14} />}
                            onClick={() => {
                              notifications.show({
                                title: 'Coming Soon',
                                message: 'Content Optimizer will be available in the next update!',
                                color: 'blue',
                              });
                            }}
                          >
                            Optimize Content
                      </Button>
                        </Stack>
                      </Card>
                    </SimpleGrid>

                    <Divider />

                    <Group justify="flex-end">
                      <Button variant="light" onClick={() => setActiveTab('compose')}>
                        Back to Compose
                      </Button>
                    </Group>
                  </Stack>
                </Card>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Stack gap="md">
                    <div>
                      <Title order={4} mb="xs">
                        AI Writing Tips
                      </Title>
                      <Text size="sm" c="dimmed">
                        Pro tips for better AI-generated content
                      </Text>
                    </div>

                    <Divider />

                      <Stack gap="sm">
                      <Paper p="md" withBorder>
                        <Text size="sm" fw={500} mb="xs">
                          💡 Be Specific
                            </Text>
                        <Text size="xs" c="dimmed">
                          The more details you provide, the better AI can tailor content to your needs
                        </Text>
                          </Paper>

                      <Paper p="md" withBorder>
                        <Text size="sm" fw={500} mb="xs">
                          🎯 Define Your Audience
                        </Text>
                        <Text size="xs" c="dimmed">
                          Tell AI about your target audience for more relevant content
                        </Text>
                    </Paper>

                      <Paper p="md" withBorder>
                        <Text size="sm" fw={500} mb="xs">
                          ✏️ Review & Edit
                      </Text>
                        <Text size="xs" c="dimmed">
                          Always review AI suggestions and add your personal touch
                        </Text>
                      </Paper>

                      <Paper p="md" withBorder>
                        <Text size="sm" fw={500} mb="xs">
                          🔄 Iterate
                        </Text>
                        <Text size="xs" c="dimmed">
                          Generate multiple variations and pick the best one
                        </Text>
                    </Paper>
                  </Stack>
              </Stack>
            </Card>
              </Grid.Col>
            </Grid>
          </Tabs.Panel>

          <Tabs.Panel value="schedule" pt="xl">
            <Card shadow="sm" padding="xl" radius="md" withBorder>
              <Stack gap="xl">
                  <div>
                    <Title order={3} mb="sm">
                      Advanced Scheduling
                    </Title>
                    <Text c="dimmed">
                    Schedule your post for optimal engagement times
              </Text>
                  </div>

                <Switch
                  label="Schedule for later"
                  description="Post will be published automatically at the specified time"
                  checked={isScheduled}
                  onChange={(e) => setIsScheduled(e.currentTarget.checked)}
                  size="md"
                />

                {isScheduled && (
                  <Stack gap="md">
                    <DateTimePicker
                      label="Schedule Date & Time"
                      placeholder="Select date and time"
                      value={scheduledTime}
                      onChange={setScheduledTime}
                      minDate={new Date()}
                      clearable
                    />

                    {scheduledTime && (
            <Alert color="blue" variant="light">
                          <Text size="sm">
                          Your post will be published on{' '}
                          <strong>{scheduledTime.toLocaleString()}</strong>
                          </Text>
            </Alert>
                    )}
                  </Stack>
            )}

            <Group justify="flex-end">
                  <Button variant="light" onClick={() => setActiveTab('compose')}>
                    Back to Compose
              </Button>
                  <Button
                    onClick={() => handleSubmit('publish')}
                    loading={loading}
                    disabled={!title.trim() || selectedPlatforms.length === 0}
                  >
                    {isScheduled ? 'Schedule Post' : 'Publish Now'}
              </Button>
            </Group>
          </Stack>
            </Card>
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Container>
  );
}
