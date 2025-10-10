// src/lib/awards.ts
import { Award, Feather, MessageCircle, Star, Zap, FlaskConical, Sigma, Languages, Heart } from 'lucide-react';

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
    'scientist': {
        name: 'Scientist',
        description: 'Most contributions in the Science category.',
        icon: FlaskConical,
    },
    'mathematician': {
        name: 'Mathematician',
        description: 'Most contributions in the Mathematics category.',
        icon: Sigma,
    },
    'linguist': {
        name: 'Linguist',
        description: 'Most contributions in the Language category.',
        icon: Languages,
    },
    'gold_award': {
        name: 'Gold Award',
        description: 'Awarded to a community favourite.',
        icon: Heart,
    },
};

export const allAwards: Award[] = Object.entries(awardsMap).map(([id, award]) => ({
    id,
    ...award,
}));
