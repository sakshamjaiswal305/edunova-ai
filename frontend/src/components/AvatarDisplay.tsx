interface AvatarDisplayProps {
  value?: string | null;
  alt?: string;
  className?: string;
  emojiClassName?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}

const AVATAR_OBJECT_POSITION: Record<string, string> = {
  '/avatars/cool-gamer-boy.jpg': '50% 25%',
  '/avatars/gaming-girl.jpg': '50% 25%',
  '/avatars/ninja-warrior.jpg': '50% 25%',
  '/avatars/astronaut-boy.jpg': '50% 25%',
  '/avatars/princess-girl.jpg': '50% 22%',
  '/avatars/panda-friend.jpg': '50% 28%',
  '/avatars/super-hero.jpg': '50% 25%',
  '/avatars/fairy-magic.jpg': '50% 22%',
  '/avatars/stylish-boy.jpg': '50% 22%',
  '/avatars/wizard-boy-v2.jpg': '50% 25%',
  '/avatars/unicorn-girl.jpg': '50% 24%',
  '/avatars/dragon-king.jpg': '36% 30%',
  '/avatars/tech-boy.jpg': '56% 18%',
  '/avatars/dream-girl.jpg': '56% 20%',
  '/avatars/wizard-boy.jpg': '56% 22%',
  '/avatars/space-girl.jpg': '44% 22%',
  '/avatars/super-boy.jpg': '50% 20%',
  '/avatars/princess.jpg': '64% 18%',
};

export function AvatarDisplay({
  value,
  alt = 'Avatar',
  className = 'h-10 w-10 rounded-full object-cover',
  emojiClassName = 'text-2xl',
  fetchPriority,
}: AvatarDisplayProps) {
  const val = value || '/avatars/cool-gamer-boy.jpg';
  if (val.startsWith('/') || val.startsWith('http')) {
    const objectPosition = AVATAR_OBJECT_POSITION[val] ?? '50% 20%';
    return (
      <img
        src={val}
        alt={alt}
        className={className}
        style={{ objectPosition }}
        decoding="async"
        fetchPriority={fetchPriority}
      />
    );
  }
  return <span className={emojiClassName}>{val}</span>;
}
