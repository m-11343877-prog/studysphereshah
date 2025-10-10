// src/lib/awards.ts
import { Award, Feather, MessageCircle, Star, Zap } from 'lucide-react';

export type Award = {
    id: string;
    name: string;
    description: string;
    icon: React.ElementType;
};

export const awardsMap: Record<string, Omit<Award, 'id'>> = {
    'top_contributor_s1_2024': {
        name: 'Top Contributor (S1 2024)',
        description: 'Awarded for being the #1 contributor in the first semester of 2024.',
        icon: Award,
    },
    'first_post': {
        name: 'Ice Breaker',
        description: 'Awarded for making your very first contribution.',
        icon: Feather,
    },
    'first_discussion': {
        name: 'Conversation Starter',
        description: 'Awarded for starting your first discussion.',
        icon: MessageCircle,
    },
    'ten_posts': {
        name: 'Dedicated Contributor',
        description: 'Awarded for making 10 contributions.',
        icon: Star,
    },
    'power_user': {
        name: 'Power User',
        description: 'Awarded for reaching 10,000 points.',
        icon: Zap,
    },
};

export const allAwards: Award[] = Object.entries(awardsMap).map(([id, award]) => ({
    id,
    ...award,
}));
