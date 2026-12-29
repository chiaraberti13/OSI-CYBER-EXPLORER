// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import PracticeCatalog from './PracticeCatalog';
import { VIEW_REGISTRY, VIEW_ORDER } from '../content/viewRegistry';
import { useStore } from '../store';
afterEach(cleanup);
it('exposes every preexisting lab with its original stable route and filters by title', () => {
  useStore.setState({ language: 'it' });
  render(<PracticeCatalog />);
  const labs = VIEW_ORDER.filter((id) => VIEW_REGISTRY[id].group === 'labs');
  expect(
    screen
      .getAllByRole('link')
      .filter((a) => a.classList.contains('eco-card'))
      .map((a) => a.getAttribute('href'))
      .sort()
  ).toEqual(labs.map((id) => '#/' + id).sort());
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: VIEW_REGISTRY.ports.it } });
  expect(screen.getAllByRole('link').some((a) => a.getAttribute('href') === '#/ports')).toBeTruthy();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'unfindable-text' } });
  expect(screen.getByText('Nessuna corrispondenza')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Azzera filtri' }));
  expect(screen.getAllByRole('link').filter((a) => a.classList.contains('eco-card'))).toHaveLength(labs.length);
});
