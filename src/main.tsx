import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { ModalsProvider } from '@mantine/modals';
import App from './App';
import { theme } from './theme';
import { AuthProvider } from './context/AuthProvider';
import { SocialProvider } from "./context/SocialProvider";
import 'react-phone-input-2/lib/style.css';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/charts/styles.css';
import './index.css';

// Disabled React.StrictMode to prevent duplicate API calls in development
// React.StrictMode intentionally double-renders components to detect side effects
// This was causing all API calls to execute 2 times
// Re-enable for production builds or when debugging side effects

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <MantineProvider theme={theme}>
      <ModalsProvider>
        <Notifications />
          <AuthProvider>
            <SocialProvider>
              <App />
            </SocialProvider>
          </AuthProvider>
      </ModalsProvider>
    </MantineProvider>
  </BrowserRouter>
);
