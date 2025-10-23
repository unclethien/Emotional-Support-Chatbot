import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function SignIn() {
  const { loginWithRedirect } = useAuth0();

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Emotional Support Chatbot
          </h1>
          <p className="text-muted-foreground">
            Sign in to access your personal AI companion
          </p>
        </div>
        
        <div className="space-y-4">
          <Button
            onClick={() => loginWithRedirect()}
            className="w-full"
            size="lg"
          >
            Sign in with Auth0
          </Button>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          <p>Your chat history is private and secure</p>
        </div>
      </Card>
    </div>
  );
}
