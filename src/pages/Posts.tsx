import React, { useState, useEffect } from 'react';
import {
  Container,
  Stack,
  Title,
  Text,
  Group,
  Button,
  Card,
  Badge,
  ActionIcon,
  Menu,
  TextInput,
  Select,
  SimpleGrid,
  Image,
  Pagination,
  Modal,
  Textarea,
  Paper,
  ThemeIcon,
  Loader,
  Center,
  Alert,
} from '@mantine/core';
import {
  IconPlus,
  IconSearch,
  IconDots,
  IconEdit,
  IconTrash,
  IconEye,
  IconHeart,
  IconMessageCircle,
  IconShare,
  IconBrandTiktok,
  IconBrandInstagram,
  IconBrandFacebook,
  IconBrandYoutube,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandPinterest,
  IconBrandReddit,
  IconPhoto,
  IconVideo,
  IconFileText,
  IconRepeat,
  IconAlertCircle,
  IconCheck,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import postService, { Post, PaginatedPosts } from '../services/postService';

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

const statusConfig = {
  published: { color: 'green', label: 'Published' },
  pending: { color: 'yellow', label: 'Pending' },
  draft: { color: 'gray', label: 'Draft' },
  failed: { color: 'red', label: 'Failed' },
};

const mediaTypeIcons: Record<string, any> = {
  image: IconPhoto,
  video: IconVideo,
  text: IconFileText,
};

export function Posts() {
  const navigate = useNavigate();
  
  // Data states
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<PaginatedPosts | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  
  // UI states
  const [detailModalOpened, { open: openDetail, close: closeDetail }] = useDisclosure(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Load posts on mount and when filters change
  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (isMounted) {
        await loadPosts();
      }
    };
    
    load();
    
    return () => {
      isMounted = false;
    };
  }, [currentPage, selectedPlatform, selectedStatus, searchQuery]); // Reload when filters change

  const loadPosts = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        per_page: 9,
      };

      if (selectedPlatform !== 'all') params.platform = selectedPlatform;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      if (searchQuery) params.search = searchQuery;

      const result = await postService.getPosts(params);
      setPagination(result);
      setPosts(Array.isArray(result.data) ? result.data : []);
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to load posts',
        color: 'red',
      });
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePostClick = async (post: Post) => {
    try {
      // Load full post details
      const fullPost = await postService.getPost(post.id);
      setSelectedPost(fullPost);
      openDetail();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to load post details',
        color: 'red',
      });
    }
  };

  const handleDeletePost = async (postId: number, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      setDeleteLoading(true);
      await postService.deletePost(postId);
      
      notifications.show({
        title: 'Success',
        message: 'Post deleted successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });

      // Reload posts
      loadPosts();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to delete post',
        color: 'red',
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handlePublishPost = async (postId: number) => {
    try {
      const result = await postService.publishPost(postId);
      
      const successCount = Object.values(result.results).filter(r => r.success).length;
      
      notifications.show({
        title: 'Publishing Complete',
        message: `Successfully published to ${successCount} platform(s)`,
        color: 'green',
      });

      // Reload posts
      loadPosts();
      closeDetail();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to publish post',
        color: 'red',
      });
    }
  };

  if (loading && posts.length === 0) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Container size="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Title order={1}>Posts</Title>
            <Text c="dimmed" mt={4}>
              Manage all your social media posts across platforms
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => navigate('/dashboard/create')}
          >
            Create Post
          </Button>
        </Group>

        {/* Filters */}
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Group justify="space-between">
            <Group>
              <TextInput
                placeholder="Search posts..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                w={300}
              />
              <Select
                placeholder="All platforms"
                data={[
                  { value: 'all', label: 'All Platforms' },
                  { value: 'tiktok', label: 'TikTok' },
                  { value: 'instagram', label: 'Instagram' },
                  { value: 'facebook', label: 'Facebook' },
                  { value: 'youtube', label: 'YouTube' },
                  { value: 'x', label: 'X (Twitter)' },
                  { value: 'linkedin', label: 'LinkedIn' },
                ]}
                value={selectedPlatform}
                onChange={(value) => setSelectedPlatform(value || 'all')}
                w={150}
                clearable
              />
              <Select
                placeholder="All statuses"
                data={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'published', label: 'Published' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'draft', label: 'Draft' },
                  { value: 'failed', label: 'Failed' },
                ]}
                value={selectedStatus}
                onChange={(value) => setSelectedStatus(value || 'all')}
                w={150}
                clearable
              />
            </Group>
            <Text size="sm" c="dimmed">
              {pagination?.total || 0} posts found
            </Text>
          </Group>
        </Card>

        {/* Posts Grid */}
        {posts.length === 0 ? (
          <Card shadow="sm" padding="xl" radius="md" withBorder>
            <Stack align="center" gap="md">
              <IconFileText size={48} color="gray" />
              <Title order={3} c="dimmed">No posts found</Title>
              <Text c="dimmed">
                {searchQuery || selectedPlatform !== 'all' || selectedStatus !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Create your first post to get started'}
              </Text>
              <Button onClick={() => navigate('/dashboard/create')}>
                Create Post
              </Button>
            </Stack>
          </Card>
        ) : (
        <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }}>
            {posts.map((post) => {
            const statusConf = statusConfig[post.status];
              const hasMedia = (post.postFiles?.length || 0) > 0;
              const mediaType = hasMedia && post.postFiles?.[0]?.file_type;
            
            return (
              <Card
                key={post.id}
                shadow="sm"
                padding="lg"
                radius="md"
                withBorder
                style={{ cursor: 'pointer' }}
                onClick={() => handlePostClick(post)}
              >
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Group gap="xs">
                        {mediaType && (
                          <ThemeIcon size="xs" variant="light">
                            {mediaType === 'image' ? <IconPhoto size={10} /> : <IconVideo size={10} />}
                      </ThemeIcon>
                        )}
                        <Text size="sm" fw={500} lineClamp={1}>
                          {post.title}
                      </Text>
                    </Group>
                    <Menu shadow="md" width={160}>
                      <Menu.Target>
                        <ActionIcon
                          variant="subtle"
                          size="sm"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <IconDots size={14} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                          <Menu.Item leftSection={<IconEye size={14} />} onClick={(e) => { e.stopPropagation(); handlePostClick(post); }}>
                          View Details
                        </Menu.Item>
                          <Menu.Item leftSection={<IconEdit size={14} />} onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/posts/${post.id}/edit`); }}>
                          Edit Post
                        </Menu.Item>
                          {post.status === 'draft' && (
                            <Menu.Item leftSection={<IconRepeat size={14} />} onClick={(e) => { e.stopPropagation(); }}>
                          Duplicate
                        </Menu.Item>
                          )}
                        <Menu.Divider />
                          <Menu.Item 
                            color="red" 
                            leftSection={<IconTrash size={14} />}
                            onClick={(e) => handleDeletePost(post.id, e)}
                          >
                          Delete
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                  </Group>

                  <Text size="sm" lineClamp={3}>
                      {post.description || 'No description'}
                  </Text>

                    {post.tags && post.tags.length > 0 && (
                  <Group gap="xs">
                        {post.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} size="xs" variant="light">
                            #{tag.replace(/^#/, '')}
                      </Badge>
                    ))}
                        {post.tags.length > 3 && (
                      <Badge size="xs" variant="light" color="gray">
                            +{post.tags.length - 3}
                      </Badge>
                    )}
                  </Group>
                    )}

                  <Group justify="space-between">
                    <Badge color={statusConf.color} variant="light" size="sm">
                      {statusConf.label}
                    </Badge>
                    <Text size="xs" c="dimmed">
                        {new Date(post.created_at).toLocaleDateString()}
                    </Text>
                  </Group>

                    {post.target_platforms && post.target_platforms.length > 0 && (
                        <Group gap="xs">
                        {post.target_platforms.slice(0, 4).map((platform, index) => {
                          const Icon = platformIcons[platform] || IconPhoto;
                          return (
                            <ThemeIcon key={index} size="xs" variant="light">
                              <Icon size={10} />
                            </ThemeIcon>
                          );
                        })}
                        {post.target_platforms.length > 4 && (
                          <Badge size="xs" variant="light">
                            +{post.target_platforms.length - 4}
                      </Badge>
                        )}
                    </Group>
                  )}
                </Stack>
              </Card>
            );
          })}
        </SimpleGrid>
        )}

        {/* Pagination */}
        {pagination && pagination.last_page > 1 && (
          <Group justify="center">
            <Pagination
              value={currentPage}
              onChange={setCurrentPage}
              total={pagination.last_page}
              size="sm"
            />
          </Group>
        )}

        {/* Post Detail Modal */}
        <Modal
          opened={detailModalOpened}
          onClose={closeDetail}
          title={selectedPost ? selectedPost.title : 'Post Details'}
          size="lg"
        >
          {selectedPost && (
            <Stack gap="md">
              <Group justify="space-between">
                <Badge
                  color={statusConfig[selectedPost.status].color}
                  variant="light"
                  size="lg"
                >
                  {statusConfig[selectedPost.status].label}
                </Badge>
                <Text size="xs" c="dimmed">
                  Created: {new Date(selectedPost.created_at).toLocaleString()}
                </Text>
              </Group>

              {selectedPost.postFiles && selectedPost.postFiles.length > 0 && (
                <SimpleGrid cols={selectedPost.postFiles.length > 1 ? 2 : 1}>
                  {selectedPost.postFiles.map((file) => (
                    <Paper key={file.id} p="xs" withBorder>
                      {file.file_type === 'image' ? (
                        <div>
                          <IconPhoto size={16} />
                          <Text size="xs" c="dimmed">Image file</Text>
                        </div>
                      ) : (
                        <div>
                          <IconVideo size={16} />
                          <Text size="xs" c="dimmed">Video file</Text>
                        </div>
                      )}
                      <Text size="xs" mt="xs">
                        {(file.file_size / (1024 * 1024)).toFixed(2)} MB
                      </Text>
                    </Paper>
                  ))}
                </SimpleGrid>
              )}

              <Textarea
                label="Description"
                value={selectedPost.description || 'No description'}
                readOnly
                autosize
                minRows={3}
              />

              {selectedPost.tags && selectedPost.tags.length > 0 && (
              <div>
                  <Text size="sm" fw={500} mb="xs">Tags</Text>
                <Group gap="xs">
                    {selectedPost.tags.map((tag, index) => (
                    <Badge key={index} variant="light">
                        #{tag.replace(/^#/, '')}
                    </Badge>
                  ))}
                </Group>
              </div>
              )}

              {selectedPost.target_platforms && selectedPost.target_platforms.length > 0 && (
                <div>
                  <Text size="sm" fw={500} mb="xs">Target Platforms</Text>
                  <Group gap="xs">
                    {selectedPost.target_platforms.map((platform, index) => {
                      const Icon = platformIcons[platform] || IconPhoto;
                      return (
                        <Paper key={index} p="xs" withBorder>
                          <Group gap="xs">
                            <Icon size={16} />
                            <Text size="sm">{platform}</Text>
                          </Group>
                        </Paper>
                      );
                    })}
                  </Group>
                    </div>
              )}

              {selectedPost.socialPosts && selectedPost.socialPosts.length > 0 && (
                <div>
                  <Text size="sm" fw={500} mb="xs">Published To</Text>
                  <Stack gap="xs">
                    {selectedPost.socialPosts.map((socialPost) => (
                      <Paper key={socialPost.id} p="sm" withBorder>
                        <Group justify="space-between">
                          <Group gap="xs">
                            {platformIcons[socialPost.socialAccount?.slug || ''] && 
                              React.createElement(platformIcons[socialPost.socialAccount?.slug || ''], { size: 16 })
                            }
                            <div>
                              <Text size="sm" fw={500}>
                                {socialPost.socialAccount?.name}
                      </Text>
                              <Text size="xs" c="dimmed">
                                {new Date(socialPost.published_at || '').toLocaleString()}
                      </Text>
                    </div>
                          </Group>
                          <Badge
                            color={socialPost.status === 'published' ? 'green' : socialPost.status === 'failed' ? 'red' : 'yellow'}
                            size="sm"
                          >
                            {socialPost.status}
                          </Badge>
                        </Group>
                        {socialPost.post_url && (
                          <Text size="xs" c="blue" mt="xs" style={{ cursor: 'pointer' }} onClick={() => window.open(socialPost.post_url, '_blank')}>
                            View on platform →
                      </Text>
                        )}
                      </Paper>
                    ))}
                  </Stack>
                    </div>
              )}

              <Group justify="flex-end">
                <Button variant="light" onClick={closeDetail}>
                  Close
                </Button>
                {selectedPost.status === 'draft' && (
                  <Button onClick={() => handlePublishPost(selectedPost.id)}>
                    Publish Now
                  </Button>
                )}
                {selectedPost.status !== 'published' && (
                  <Button variant="light" onClick={() => navigate(`/dashboard/posts/${selectedPost.id}/edit`)}>
                  Edit Post
                </Button>
                )}
              </Group>
            </Stack>
          )}
        </Modal>
      </Stack>
    </Container>
  );
}
