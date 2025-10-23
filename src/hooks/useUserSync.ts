// Hook to sync Auth0 user with Convex user table
import { useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export function useUserSync() {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const upsertUser = useMutation(api.users.upsertUser);

  useEffect(() => {
    const syncUser = async () => {
      if (isAuthenticated && user && !isLoading) {
        try {
          await upsertUser({
            userId: user.sub || "",
            email: user.email || "",
            name: user.name,
            picture: user.picture, // Cache profile picture from Auth0
          });
        } catch (error) {
          console.error("Failed to sync user:", error);
        }
      }
    };

    syncUser();
  }, [isAuthenticated, user, isLoading, upsertUser]);
}
