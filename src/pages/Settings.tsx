import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  Text,
  Title,
  Button,
  Stack,
  Group,
  TextInput,
  PasswordInput,
  Select,
  Tabs,
  Container,
  Divider,
  Loader,
  Center,
  Alert,
} from '@mantine/core';
import {
  IconUser,
  IconBell,
  IconCreditCard,
  IconShield,
  IconInfoCircle,
  IconCheck,
} from '@tabler/icons-react';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { settingsService, socialService } from '../services';
import type { UserProfile } from '../services/settingsService';
import type { ConnectedAccount } from '../services/socialService';

const timezones = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'EST', label: 'EST (Eastern Standard Time)' },
  { value: 'CST', label: 'CST (Central Standard Time)' },
  { value: 'MST', label: 'MST (Mountain Standard Time)' },
  { value: 'PST', label: 'PST (Pacific Standard Time)' },
  { value: 'GMT', label: 'GMT (Greenwich Mean Time)' },
  { value: 'CET', label: 'CET (Central European Time)' },
  { value: 'JST', label: 'JST (Japan Standard Time)' },
];

export function Settings() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const profileForm = useForm({
    initialValues: {
      name: '',
      email: '',
      phone: '',
      company: '',
      timezone: 'UTC',
    },
  });

  const passwordForm = useForm({
    initialValues: {
      current_password: '',
      new_password: '',
      new_password_confirmation: '',
    },
    validate: {
      new_password: (value) => (value.length < 8 ? 'Password must be at least 8 characters' : null),
      new_password_confirmation: (value, values) =>
        value !== values.new_password ? 'Passwords do not match' : null,
    },
  });

  useEffect(() => {
    let isMounted = true;
    
    const load = async () => {
      if (isMounted) {
        await Promise.all([
          loadProfile(),
          loadConnectedAccounts()
        ]);
      }
    };
    
    load();
    
    return () => {
      isMounted = false;
    };
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await settingsService.getProfile();
      setProfile(data);
      
      // Update form with actual data
      profileForm.setValues({
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        company: data.company || '',
        timezone: data.timezone || 'UTC',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to load profile',
        color: 'red',
      });
    } finally {
      setLoading(false);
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

  const handleProfileSubmit = async (values: typeof profileForm.values) => {
    try {
      setProfileLoading(true);
      await settingsService.updateProfile(values);
      
      notifications.show({
        title: 'Success',
        message: 'Profile updated successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });
      
      await loadProfile();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to update profile',
        color: 'red',
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (values: typeof passwordForm.values) => {
    try {
      setPasswordLoading(true);
      await settingsService.updatePassword(values);
      
      notifications.show({
        title: 'Success',
        message: 'Password updated successfully',
        color: 'green',
        icon: <IconCheck size={16} />,
      });
      
      passwordForm.reset();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to update password',
        color: 'red',
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDisconnect = async (accountId: number) => {
    try {
      await socialService.disconnectAccount(accountId);
      notifications.show({
        title: 'Success',
        message: 'Account disconnected successfully',
        color: 'green',
      });
      await loadConnectedAccounts();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to disconnect account',
        color: 'red',
      });
    }
  };

  if (loading) {
    return (
      <Container size="xl">
        <Center h={400}>
          <Loader size="lg" />
        </Center>
      </Container>
    );
  }

  return (
    <Container size="xl">
      <Stack gap="xl">
        <div>
          <Title order={1}>Settings</Title>
          <Text c="dimmed" mt={4}>
            Manage your account settings and preferences
          </Text>
        </div>

        <Tabs defaultValue="profile">
          <Tabs.List>
            <Tabs.Tab value="profile" leftSection={<IconUser size={14} />}>
              Profile
            </Tabs.Tab>
            <Tabs.Tab value="security" leftSection={<IconShield size={14} />}>
              Security
            </Tabs.Tab>
            <Tabs.Tab value="connected-accounts" leftSection={<IconBell size={14} />}>
              Connected Accounts
            </Tabs.Tab>
          </Tabs.List>

          {/* Profile Tab */}
          <Tabs.Panel value="profile" pt="xl">
            <Grid>
              <Grid.Col span={{ base: 12, md: 8 }}>
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Title order={3} mb="md">
                    Profile Information
                  </Title>
                  <form onSubmit={profileForm.onSubmit(handleProfileSubmit)}>
                    <Stack>
                      <Group grow>
                        <TextInput
                          label="Full Name"
                          placeholder="John Doe"
                          required
                          {...profileForm.getInputProps('name')}
                        />
                        <TextInput
                          label="Phone"
                          placeholder="+1234567890"
                          required
                          {...profileForm.getInputProps('phone')}
                        />
                      </Group>
                      <TextInput
                        label="Email"
                        placeholder="john@example.com"
                        required
                        type="email"
                        disabled
                        readOnly
                        description="Email cannot be changed"
                        {...profileForm.getInputProps('email')}
                      />
                      <TextInput
                        label="Company"
                        placeholder="Example Company"
                        {...profileForm.getInputProps('company')}
                      />
                      <Select
                        label="Timezone"
                        data={timezones}
                        {...profileForm.getInputProps('timezone')}
                      />
                      <Group justify="flex-end" mt="md">
                        <Button 
                          variant="light" 
                          onClick={() => profileForm.reset()}
                          disabled={profileLoading}
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit"
                          loading={profileLoading}
                        >
                          Save Changes
                        </Button>
                      </Group>
                    </Stack>
                  </form>
                </Card>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 4 }}>
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Title order={4} mb="md">
                    Account Information
                  </Title>
                  <Stack gap="sm">
                    <div>
                      <Text size="xs" c="dimmed">
                        Account ID
                      </Text>
                      <Text size="sm" fw={500}>
                        #{profile?.id || 'N/A'}
                      </Text>
                    </div>
                    <Divider />
                    <div>
                      <Text size="xs" c="dimmed">
                        Member Since
                      </Text>
                      <Text size="sm" fw={500}>
                        {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
                      </Text>
                    </div>
                    <Divider />
                    <div>
                      <Text size="xs" c="dimmed">
                        Connected Platforms
                      </Text>
                      <Text size="sm" fw={500}>
                        {connectedAccounts.length}
                      </Text>
                    </div>
                  </Stack>
                </Card>
              </Grid.Col>
            </Grid>
          </Tabs.Panel>

          {/* Security Tab */}
          <Tabs.Panel value="security" pt="xl">
            <Grid>
              <Grid.Col span={{ base: 12, md: 8 }}>
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Title order={3} mb="md">
                    Change Password
                  </Title>
                  <Alert icon={<IconInfoCircle size={16} />} title="Password Requirements" mb="md" color="blue">
                    Password must be at least 8 characters long
                  </Alert>
                  <form onSubmit={passwordForm.onSubmit(handlePasswordSubmit)}>
                    <Stack>
                      <PasswordInput
                        label="Current Password"
                        placeholder="Enter current password"
                        required
                        {...passwordForm.getInputProps('current_password')}
                      />
                      <PasswordInput
                        label="New Password"
                        placeholder="Enter new password"
                        required
                        {...passwordForm.getInputProps('new_password')}
                      />
                      <PasswordInput
                        label="Confirm New Password"
                        placeholder="Confirm new password"
                        required
                        {...passwordForm.getInputProps('new_password_confirmation')}
                      />
                      <Group justify="flex-end" mt="md">
                        <Button 
                          variant="light" 
                          onClick={() => passwordForm.reset()}
                          disabled={passwordLoading}
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit"
                          loading={passwordLoading}
                        >
                          Update Password
                        </Button>
                      </Group>
                    </Stack>
                  </form>
                </Card>
              </Grid.Col>
            </Grid>
          </Tabs.Panel>

          {/* Connected Accounts Tab */}
          <Tabs.Panel value="connected-accounts" pt="xl">
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Title order={3} mb="md">
                Connected Social Accounts
              </Title>
              {connectedAccounts.length === 0 ? (
                <Center p="xl">
                  <Text c="dimmed">No connected accounts</Text>
                </Center>
              ) : (
                <Stack gap="md">
                  {connectedAccounts.map((account) => (
                    <Card key={account.id} padding="md" withBorder>
                      <Group justify="space-between">
                        <Group>
                          <div>
                            <Text fw={500}>{account.socialAccount?.name || 'Unknown'}</Text>
                            <Text size="sm" c="dimmed">
                              @{account.username || account.display_name || 'Unknown'}
                            </Text>
                          </div>
                        </Group>
                        <Button
                          variant="light"
                          color="red"
                          size="xs"
                          onClick={() => handleDisconnect(account.id)}
                        >
                          Disconnect
                        </Button>
                      </Group>
                    </Card>
                  ))}
                </Stack>
              )}
            </Card>
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Container>
  );
}
