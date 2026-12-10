import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Layout } from '@/components/site/Layout';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { routes } from '@/content/site';
import BookPenTest from '@/pages/book-a-penetration-test';
import Contact from '@/pages/contact';
import FieldNote from '@/pages/field-note';
import FieldNotes from '@/pages/field-notes';
import Home from '@/pages/home';
import NotFound from '@/pages/not-found';
import Partners from '@/pages/partners';
import Services from '@/pages/services';
import Team from '@/pages/team';
import UnderAttack from '@/pages/under-attack';

const queryClient = new QueryClient();

function Router() {
  return (
    // The shared shell sits outside the boundary so it survives a page crash.
    <Layout>
      <RoutedErrorBoundary>
        <Switch>
          <Route path={routes.home} component={Home} />
          <Route path={routes.services} component={Services} />
          <Route path={routes.team} component={Team} />
          <Route path={routes.partners} component={Partners} />
          <Route path={routes.fieldNotes} component={FieldNotes} />
          <Route path={routes.fieldNote} component={FieldNote} />
          <Route path={routes.contact} component={Contact} />
          <Route path={routes.penTest} component={BookPenTest} />
          <Route path={routes.underAttack} component={UnderAttack} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Layout>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
