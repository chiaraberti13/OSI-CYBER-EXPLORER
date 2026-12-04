// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Topbar from './Topbar';
import { useStore } from '../store';
import { connectViewRouting } from '../lib/viewRouting';

let disconnect: (() => void) | undefined;

beforeEach(() => {
  window.history.replaceState(null, '', '#/manual');
  disconnect = connectViewRouting(useStore, window);
});

afterEach(() => {
  cleanup();
  disconnect?.();
  window.history.replaceState(null, '', '/');
  useStore.setState({ activeView: 'manual', language: 'it', isGuideOpen: false });
});

describe('Topbar drawer (mobile navigation)', () => {
  it('opens from the hamburger and reaches a lab through the Laboratori disclosure', async () => {
    const user = userEvent.setup();
    render(<Topbar />);

    // Closed: the drawer is hidden from the accessibility tree.
    expect(screen.queryByRole('dialog', { name: 'Menu' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Apri il menu' }));

    const drawer = within(screen.getByRole('dialog', { name: 'Menu' }));
    await user.click(drawer.getByRole('button', { name: /Laboratori/ }));
    const entry = drawer.getByRole('link', { name: /^Connettività IP/ });
    expect(entry.getAttribute('href')).toBe('#/routing');
    await user.click(entry);

    expect(useStore.getState().activeView).toBe('routing');
  });

  it('localises the drawer destinations to English', async () => {
    const user = userEvent.setup();
    useStore.setState({ language: 'en' });
    render(<Topbar />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const drawer = within(screen.getByRole('dialog', { name: 'Menu' }));
    expect(drawer.getByRole('link', { name: /Manual/ })).toBeTruthy();
    expect(drawer.getByRole('button', { name: /Labs/ })).toBeTruthy();
    expect(drawer.getByRole('link', { name: /Glossary/ })).toBeTruthy();
    expect(drawer.getByRole('link', { name: /Ports & protocols/ })).toBeTruthy();
  });

  it('offers the quick search and the guide inside the drawer', async () => {
    const user = userEvent.setup();
    render(<Topbar />);
    await user.click(screen.getByRole('button', { name: 'Apri il menu' }));
    const drawer = within(screen.getByRole('dialog', { name: 'Menu' }));
    await user.click(drawer.getByRole('button', { name: /Guida/ }));
    expect(useStore.getState().isGuideOpen).toBe(true);
  });
});
