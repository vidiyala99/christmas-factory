import type { Station } from '../types';
import { TreeCard } from './Card';
import { checkTree } from './check';
import { generateTree, type TreeOutput } from './generate';
import { treeInput, type TreeInput } from './input';

export const tree: Station<TreeInput, TreeOutput> = {
  id: 'tree',
  title: 'Family tree',
  emoji: '🌲',
  tags: ['family', 'history', 'genealogy'],
  buildInput: treeInput,
  generate: generateTree,
  check: checkTree,
  Card: TreeCard,
};
