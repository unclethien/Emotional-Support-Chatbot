import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useCharacterImage } from "@/hooks/useCharacterImages";

interface CharacterAvatarProps {
  characterId: string;
  fallbackSrc: string;
  alt: string;
  fallbackText: string;
  className?: string;
}

/**
 * Character Avatar component that fetches images from Convex storage
 * Falls back to public folder URL if Convex image is not yet loaded
 */
export function CharacterAvatar({
  characterId,
  fallbackSrc,
  alt,
  fallbackText,
  className,
}: CharacterAvatarProps) {
  const convexImageUrl = useCharacterImage(characterId);

  // Use Convex image if available, otherwise use fallback
  const imageSrc = convexImageUrl || fallbackSrc;

  return (
    <Avatar className={className}>
      <AvatarImage src={imageSrc} alt={alt} className="object-cover" />
      <AvatarFallback className="text-lg bg-white">{fallbackText}</AvatarFallback>
    </Avatar>
  );
}
