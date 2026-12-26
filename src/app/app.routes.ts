import { Routes } from '@angular/router';
import { allPieces } from './content';
import { Wall } from './wall/wall';

// The wall is always the page. An address below it only says which piece is held up, so the
// wall is never rebuilt underneath. Each one is prerendered.
export const routes: Routes = [
  {
    path: '',
    component: Wall,
    title: 'The Wall | Vithesh Akula',
    children: allPieces.map((piece) => ({
      path: piece.path.slice(1),
      title: `${piece.title} | The Wall`,
      children: [],
    })),
  },
];
