import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import CreateRoom from "./pages/CreateRoom";
import JoinRoom from "./pages/JoinRoom";
import RoomSession from "./pages/RoomSession";
import Profile from "./pages/Profile";
import ProfileImport from "./pages/ProfileImport";
import ProfileImportAI from "./pages/ProfileImportAI";
import ImpressGenerator from "./pages/ImpressGenerator";
import VIPUpgrade from "./pages/VIPUpgrade";
import SessionSummary from "./pages/SessionSummary";
import Bookmarks from "./pages/Bookmarks";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/create-room"} component={CreateRoom} />
      <Route path={"/join-room"} component={JoinRoom} />
      <Route path={"/room/:code"} component={RoomSession} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/profile-import"} component={ProfileImport} />
      <Route path={"/profile-import-ai"} component={ProfileImportAI} />
      <Route path={"/impress"} component={ImpressGenerator} />
      <Route path={"/bookmarks"} component={Bookmarks} />
      <Route path={"/session-summary/:roomId"} component={SessionSummary} />
      <Route path={"/bookmarks"} component={Bookmarks} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
