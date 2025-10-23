/**
 * Posts Service
 * Handles all post-related API calls
 */
import api, { extractData, handleApiError } from './api';

export interface PostFile {
  id: number;
  post_id: number;
  file_path: string;
  file_type: 'image' | 'video';
  file_size: number;
  mime_type: string;
  status: 'pending' | 'validated' | 'rejected' | 'draft';
  duration?: number;
  dimensions?: { width: number; height: number };
  created_at: string;
  updated_at: string;
}

export interface SocialPost {
  id: number;
  customer_account_id: number;
  post_id: number;
  social_account_id: number;
  platform_post_id: string;
  post_url?: string;
  status: 'pending' | 'published' | 'failed';
  platform_response?: any;
  published_at?: string;
  created_at: string;
  updated_at: string;
  socialAccount?: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface Post {
  id: number;
  customer_id: number;
  title: string;
  description?: string;
  metadata?: any;
  tags?: string[];
  target_platforms?: string[];
  scheduled_at?: string;
  status: 'draft' | 'pending' | 'published' | 'failed';
  created_at: string;
  updated_at: string;
  postFiles?: PostFile[];
  socialPosts?: SocialPost[];
}

export interface CreatePostData {
  title: string;
  description?: string;
  tags?: string[];
  target_platforms?: string[];
  scheduled_at?: string;
  metadata?: any;
  files?: File[];
}

export interface UpdatePostData {
  title?: string;
  description?: string;
  tags?: string[];
  target_platforms?: string[];
  scheduled_at?: string;
  metadata?: any;
  files?: File[];
  delete_files?: number[];
}

export interface PublishPostData {
  platforms?: string[];
}

export interface PostsListParams {
  status?: 'draft' | 'pending' | 'published' | 'failed';
  platform?: string;
  search?: string;
  per_page?: number;
  page?: number;
}

export interface PaginatedPosts {
  current_page: number;
  data: Post[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  next_page_url?: string;
  path: string;
  per_page: number;
  prev_page_url?: string;
  to: number;
  total: number;
}

export interface PublishResult {
  message: string;
  results: Record<string, {
    success: boolean;
    platform_post_id?: string;
    platform_url?: string;
    status?: string;
    error?: string;
    details?: any;
  }>;
  post: Post;
}

export interface PostAnalytics {
  post_id: number;
  analytics: Record<string, any>;
}

export interface PostStats {
  total_posts: number;
  published_posts: number;
  scheduled_posts: number;
  draft_posts: number;
  failed_posts: number;
  total_engagement: number;
  total_reach: number;
  average_engagement_rate: number;
  posts_this_month: number;
  posts_remaining: number;
}

const postService = {
  /**
   * Get all posts with optional filters
   */
  async getPosts(params?: PostsListParams): Promise<PaginatedPosts> {
    try {
      const response = await api.get('/v1/customerBackOffice/posts', { params });
      return extractData<PaginatedPosts>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get a single post by ID
   */
  async getPost(id: number): Promise<Post> {
    try {
      const response = await api.get(`/v1/customerBackOffice/posts/${id}`);
      return extractData<Post>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Create a new post
   */
  async createPost(data: CreatePostData): Promise<{ message: string; post: Post }> {
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      if (data.description) formData.append('description', data.description);
      if (data.tags) formData.append('tags', JSON.stringify(data.tags));
      if (data.target_platforms) formData.append('target_platforms', JSON.stringify(data.target_platforms));
      if (data.scheduled_at) formData.append('scheduled_at', data.scheduled_at);
      if (data.metadata) formData.append('metadata', JSON.stringify(data.metadata));

      // Add files
      if (data.files && data.files.length > 0) {
        data.files.forEach((file, index) => {
          formData.append(`files[${index}]`, file);
        });
      }

      const response = await api.post('/v1/customerBackOffice/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return extractData(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Update an existing post
   */
  async updatePost(id: number, data: UpdatePostData): Promise<{ message: string; post: Post }> {
    try {
      const formData = new FormData();
      if (data.title) formData.append('title', data.title);
      if (data.description) formData.append('description', data.description);
      if (data.tags) formData.append('tags', JSON.stringify(data.tags));
      if (data.target_platforms) formData.append('target_platforms', JSON.stringify(data.target_platforms));
      if (data.scheduled_at) formData.append('scheduled_at', data.scheduled_at);
      if (data.metadata) formData.append('metadata', JSON.stringify(data.metadata));

      // Add new files
      if (data.files && data.files.length > 0) {
        data.files.forEach((file, index) => {
          formData.append(`files[${index}]`, file);
        });
      }

      // Add delete_files array
      if (data.delete_files && data.delete_files.length > 0) {
        formData.append('delete_files', JSON.stringify(data.delete_files));
      }

      const response = await api.put(`/v1/customerBackOffice/posts/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return extractData(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Delete a post
   */
  async deletePost(id: number): Promise<{ message: string }> {
    try {
      const response = await api.delete(`/v1/customerBackOffice/posts/${id}`);
      return extractData(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Publish post to social media platforms
   */
  async publishPost(id: number, data?: PublishPostData): Promise<PublishResult> {
    try {
      const response = await api.post(`/v1/customerBackOffice/posts/${id}/publish`, data);
      return extractData<PublishResult>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get post analytics
   */
  async getPostAnalytics(id: number): Promise<PostAnalytics> {
    try {
      const response = await api.get(`/v1/customerBackOffice/posts/${id}/analytics`);
      return extractData<PostAnalytics>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Upload post (subscription-protected)
   */
  async uploadPost(data: CreatePostData): Promise<{ message: string; post: Post }> {
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      if (data.description) formData.append('description', data.description);
      if (data.tags) formData.append('tags', JSON.stringify(data.tags));
      if (data.target_platforms) formData.append('target_platforms', JSON.stringify(data.target_platforms));
      if (data.scheduled_at) formData.append('scheduled_at', data.scheduled_at);

      // Add files
      if (data.files && data.files.length > 0) {
        data.files.forEach((file, index) => {
          formData.append(`files[${index}]`, file);
        });
      }

      const response = await api.post('/v1/customerBackOffice/posts/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return extractData(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Publish to social (subscription + security protected)
   */
  async publishToSocial(id: number, data: any): Promise<PublishResult> {
    try {
      const response = await api.post(`/v1/customerBackOffice/posts/${id}/publish-social`, data);
      return extractData<PublishResult>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /**
   * Get post stats overview
   */
  async getStats(postId?: number): Promise<PostStats> {
    try {
      const params = postId ? { post_id: postId } : {};
      const response = await api.get('/v1/customerBackOffice/posts/stats/overview', { params });
      return extractData<PostStats>(response);
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },
};

export default postService;

