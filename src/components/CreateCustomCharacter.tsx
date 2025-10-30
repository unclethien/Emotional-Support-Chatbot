import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Sparkles, Loader2 } from "lucide-react";
import { useAction, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

interface CreateCustomCharacterProps {
  onCharacterCreated?: () => void;
}

export default function CreateCustomCharacter({
  onCharacterCreated,
}: CreateCustomCharacterProps) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePersonality = useAction(api.customCharacters.generatePersonality);
  const generateAvatar = useAction(api.customCharacters.generateAvatar);
  const createCustomCharacter = useMutation(
    api.customCharacters.createCustomCharacter
  );

  const handleCreate = async () => {
    if (!description.trim()) {
      setError("Please describe the personality you want to talk to");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // Generate personality and avatar in parallel
      const [personalityResult, avatarResult] = await Promise.all([
        generatePersonality({ characterDescription: description }),
        generateAvatar({ characterDescription: description }),
      ]);

      // Extract friendly name from description (first few words or full if short)
      const friendlyName = description
        .split(" ")
        .slice(0, 3)
        .join(" ")
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .trim();

      // Create the custom character in the database
      await createCustomCharacter({
        characterDescription: description,
        friendlyName:
          friendlyName.charAt(0).toUpperCase() + friendlyName.slice(1),
        description: personalityResult.description,
        systemPrompt: personalityResult.systemPrompt,
        avatarUrl: avatarResult.avatarUrl,
        generationCost: personalityResult.generationCost,
        personalityTokensUsed: personalityResult.personalityTokensUsed,
        descriptionTokensUsed: personalityResult.descriptionTokensUsed,
      });

      // Reset and close
      setDescription("");
      setOpen(false);
      onCharacterCreated?.();
    } catch (err) {
      console.error("Error creating custom character:", err);
      setError(
        err instanceof Error ? err.message : "Failed to create character"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Card className="cursor-pointer transition-all duration-200 hover:shadow-md hover:border-primary/60 border-2 border-dashed border-primary/30 hover:border-primary bg-gradient-to-br from-primary/5 to-primary/10">
          <div className="flex items-center justify-center gap-3 p-6">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Plus className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-bold text-base text-foreground mb-1 flex items-center gap-2">
                Create Custom Character
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">
                Design your own companion with AI
              </p>
            </div>
          </div>
        </Card>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Create Your Custom Character
          </DialogTitle>
          <DialogDescription>
            Describe the personality you'd like to talk to. We'll use AI to
            create a unique supportive companion for you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label
              htmlFor="character-description"
              className="text-sm font-medium"
            >
              What personality do you want to talk to?
            </label>
            <Input
              id="character-description"
              placeholder="e.g., Harry Potter, a wise dragon, a kind grandmother..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isGenerating}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Try characters from books, movies, or describe any personality
              trait
            </p>
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="bg-muted/50 p-4 rounded-lg space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              How it works
            </h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• AI generates a unique personality profile</li>
              <li>• Creates a custom avatar for your character</li>
              <li>• Remembers conversations across sessions</li>
              <li>• Provides emotional support in their style</li>
            </ul>
          </div>

          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isGenerating}
            >
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Create Character
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
