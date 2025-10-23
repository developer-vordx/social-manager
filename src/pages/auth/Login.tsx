import React, { useState } from 'react';
import {
  TextInput,
  PasswordInput,
  Button,
  Title,
  Text,
  Anchor,
  Stack,
  Alert,
  Loader,
  Checkbox,
  Divider,
  Group,
  SimpleGrid,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { 
  IconAlertCircle, 
  IconBrandGoogle, 
  IconBrandFacebook,
  IconBrandTwitter,
  IconBrandTiktok,
  IconBrandLinkedin,
  IconMail, 
  IconLock 
} from '@tabler/icons-react';

export function Login() {
  const { login, googleLogin, facebookLogin, xLogin, linkedinLogin, tiktokLogin } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  
  const form = useForm({
    initialValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : 'Invalid email address'),
      password: (value) => (value.length < 6 ? 'Password must be at least 6 characters' : null),
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    try {
      setError(null);
      setIsLoading(true);
      await login(values.email, values.password);
      // Login function already redirects to dashboard
    } catch (error: any) {
      setError(error.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    try {
      setError(null);
      
      switch(provider) {
        case 'google':
          googleLogin();
          break;
        case 'facebook':
          facebookLogin();
          break;
        case 'x':
          xLogin();
          break;
        case 'linkedin':
          linkedinLogin();
          break;
        case 'tiktok':
          tiktokLogin();
          break;
        default:
          setError('Invalid provider');
      }
    } catch (error: any) {
      setError(error.message || 'Social login failed');
    }
  };

  return (
    <Stack gap="lg">
      <div style={{ textAlign: 'center' }}>
        <Title order={2} mb="xs">
          Welcome back
        </Title>
        <Text c="dimmed" size="sm">
          Sign in to your Meedyo account to continue
        </Text>
      </div>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" variant="light">
          {error}
        </Alert>
      )}

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Email address"
            placeholder="your@email.com"
            size="md"
            leftSection={<IconMail size={16} />}
            {...form.getInputProps('email')}
          />
          
          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            size="md"
            leftSection={<IconLock size={16} />}
            {...form.getInputProps('password')}
          />

          <Group justify="space-between">
            <Checkbox
              label="Remember me"
              {...form.getInputProps('rememberMe', { type: 'checkbox' })}
            />
            <Anchor component={Link} to="/auth/forgot-password" size="sm">
              Forgot password?
            </Anchor>
          </Group>

          <Button 
            type="submit" 
            fullWidth 
            size="md"
            loading={isLoading}
            disabled={isLoading}
          >
            Sign in
          </Button>
        </Stack>
      </form>

      <Divider label="Or continue with" labelPosition="center" />

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <Button
          variant="light"
          leftSection={<IconBrandGoogle size={16} />}
          fullWidth
          onClick={() => handleSocialLogin('google')}
        >
          Google
        </Button>
        <Button
          variant="light"
          color="blue"
          leftSection={<IconBrandFacebook size={16} />}
          fullWidth
          onClick={() => handleSocialLogin('facebook')}
        >
          Facebook
        </Button>
        <Button
          variant="light"
          color="cyan"
          leftSection={<IconBrandTwitter size={16} />}
          fullWidth
          onClick={() => handleSocialLogin('x')}
        >
          X (Twitter)
        </Button>
        <Button
          variant="light"
          color="dark"
          leftSection={<IconBrandTiktok size={16} />}
          fullWidth
          onClick={() => handleSocialLogin('tiktok')}
        >
          TikTok
        </Button>
        <Button
          variant="light"
          color="blue"
          leftSection={<IconBrandLinkedin size={16} />}
          fullWidth
          onClick={() => handleSocialLogin('linkedin')}
          style={{ gridColumn: 'span 2' }}
        >
          LinkedIn
        </Button>
      </SimpleGrid>

      <Text ta="center" size="sm">
        Don't have an account?{' '}
        <Anchor component={Link} to="/auth/signup" fw={500}>
          Create account
        </Anchor>
      </Text>
    </Stack>
  );
}