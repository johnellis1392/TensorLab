import { GameMetadata } from './types';

export const GAMES: GameMetadata[] = [
  // Beginner
  {
    id: 'tensor-tetris',
    title: 'Tensor Tetris',
    description: 'Reshape, transpose, and broadcast falling tensors before they stack.',
    difficulty: 'Beginner',
    category: 'Intuition & Foundations'
  },
  {
    id: 'gradient-descent',
    title: 'Gradient Descent Ski Slope',
    description: 'Control a skier navigating a 3D loss landscape. Pick learning rates and momentum.',
    difficulty: 'Beginner',
    category: 'Intuition & Foundations'
  },
  {
    id: 'layer-stacker',
    title: 'Layer Stacker',
    description: 'Drag and drop layers into a sequential stack to solve classification tasks.',
    difficulty: 'Intermediate',
    category: 'API Mastery & Architecture'
  },
  {
    id: 'diffusion-darkroom',
    title: 'Diffusion Darkroom',
    description: 'Guide the denoising process of noise images to reveal the hidden data.',
    difficulty: 'Research Frontier',
    category: 'State-of-the-Art'
  },
  {
    id: 'bug-bounty',
    title: 'Bug Bounty Blitz',
    description: 'Timed debugging of broken PyTorch training loops. Find the shape mismatch!',
    difficulty: 'Meta-Layer',
    category: 'Community & Retention'
  }
];
