import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PersonalityProvider } from "./contexts/PersonalityContext";
import { Loader2 } from "lucide-react";
import { Authenticated, AuthLoading } from "convex/react";
import HomePage from "./pages/HomePage";
import ChatPage from "./pages/ChatPage";
import DebugPage from "./pages/DebugPage";

function App() {
  return (
    <BrowserRouter>
      <PersonalityProvider>
        <AuthLoading>
          <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </AuthLoading>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/debug" element={<DebugPage />} />
          <Route
            path="/chat"
            element={
              <Authenticated>
                <ChatPage />
              </Authenticated>
            }
          />
        </Routes>
      </PersonalityProvider>
    </BrowserRouter>
  );
}

export default App;
