import React, { useState, useEffect } from 'react';
import {
  Button,
  Title,
  Text,
  Anchor,
  Stack,
  Alert,
  Loader,
  ThemeIcon,
  Paper,
} from '@mantine/core';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { IconAlertCircle, IconCheck, IconX, IconMail } from '@tabler/icons-react';
import authService from '../../services/authService';

export function VerifyEmail() {
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  useEffect(() => {
    const handleVerification = async () => {
      if (!token || !email) {
        setVerificationStatus('error');
        setError('Invalid verification link');
        return;
      }

      try {
        await authService.verifyEmail({ email, token });
        setVerificationStatus('success');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/auth/login');
        }, 3000);
      } catch (error: any) {
        setVerificationStatus('error');
        setError(error.message || 'Failed to verify email. The link may be expired or invalid.');
      }
    };

    handleVerification();
  }, [token, email, navigate]);

  if (verificationStatus === 'loading') {
    return (
      <Stack gap="lg" align="center">
        <Loader size="lg" />
        <Text c="dimmed">Verifying your email address...</Text>
      </Stack>
    );
  }

  if (verificationStatus === 'success') {
    return (
      <Stack gap="lg" align="center">
        <ThemeIcon size={60} variant="light" color="green">
          <IconCheck size={30} />
        </ThemeIcon>
        
        <div style={{ textAlign: 'center' }}>
          <Title order={2} mb="xs">
            Email verified successfully!
          </Title>
          <Text c="dimmed" size="sm" mb="lg">
            Your email address has been verified. You can now log in to your account.
          </Text>
        </div>

        <Button
          component={Link}
          to="/auth/login"
          fullWidth
        >
          Continue to Login
        </Button>
      </Stack>
    );
  }

  return (
    <Stack gap="lg" align="center">
      <ThemeIcon size={60} variant="light" color="red">
        <IconX size={30} />
      </ThemeIcon>
      
      <div style={{ textAlign: 'center' }}>
        <Title order={2} mb="xs">
          Verification failed
        </Title>
        <Text c="dimmed" size="sm" mb="lg">
          {error || 'Unable to verify your email address. The link may be expired or invalid.'}
        </Text>
      </div>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" variant="light" w="100%">
          {error}
        </Alert>
      )}

      <Button
        component={Link}
        to="/auth/login"
        variant="light"
        fullWidth
      >
        Back to login
      </Button>
    </Stack>
  );
}