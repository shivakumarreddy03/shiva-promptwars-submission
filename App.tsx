import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CareerProvider } from "./contexts/CareerContext";
import Shell from "./components/career/Shell";
import Dashboard from "./pages/Dashboard";
const Home = lazy(() => import("./pages/Home"));
const Discover = lazy(() => import("./pages/Discover"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const Learn = lazy(() => import("./pages/Learn"));
const Projects = lazy(() => import("./pages/Projects"));
const Opportunities = lazy(() => import("./pages/Opportunities"));
const Agent = lazy(() => import("./pages/Agent"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));
function Workspace() {
  return (
    <Shell>
      <Suspense
        fallback={
          <div className="page-loading">
            <div className="loading-ring" />
            Preparing your next step…
          </div>
        }
      >
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/discover" component={Discover} />
          <Route path="/roadmap" component={Roadmap} />
          <Route path="/learn" component={Learn} />
          <Route path="/projects" component={Projects} />
          <Route path="/opportunities" component={Opportunities} />
          <Route path="/agent" component={Agent} />
          <Route path="/profile" component={Profile} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </Shell>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <CareerProvider>
            <Toaster position="bottom-right" richColors />
            <Suspense
              fallback={
                <div className="page-loading">Loading CareerCompass AI…</div>
              }
            >
              <Switch>
                <Route path="/home" component={Home} />
                <Route component={Workspace} />
              </Switch>
            </Suspense>
          </CareerProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
