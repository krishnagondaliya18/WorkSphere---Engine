import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import { AuthProvider } from './app/providers/AuthProvider';
import { QueryProvider } from './app/providers/QueryProvider';
import { WorkspaceProvider } from './shared/store/workspaceStore';
import { SocialProvider } from './shared/social/socialStore';

export const App: React.FC = () => {
  return (
    <QueryProvider>
      <AuthProvider>
        <WorkspaceProvider>
          <SocialProvider>
            <RouterProvider router={router} />
          </SocialProvider>
        </WorkspaceProvider>
      </AuthProvider>
    </QueryProvider>
  );
};

export default App;
