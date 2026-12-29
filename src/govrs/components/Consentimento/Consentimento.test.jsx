import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Consentimento from './Consentimento';
import { saveConsent } from './consentimento';

jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useState: jest.fn(),
  useEffect: jest.fn(),
  useRef: () => ({ current: null }),
  useCallback: (callback) => callback,
}));
jest.mock('react-router-dom', () => ({ useLocation: jest.fn() }), {
  virtual: true,
});
jest.mock('@plone/volto/registry', () => ({ settings: {} }), {
  virtual: true,
});
jest.mock('./consentimento', () => ({
  ...jest.requireActual('./consentimento'),
  saveConsent: jest.fn(),
}));

const renderBanner = (pathname, visible = true) => {
  useLocation.mockReturnValue({ pathname });
  useState.mockImplementation((initial) => [
    typeof initial === 'boolean'
      ? visible
      : typeof initial === 'function'
        ? initial()
        : initial,
    jest.fn(),
  ]);
  return Consentimento();
};

beforeEach(() => {
  jest.clearAllMocks();
});

it.each(['/termos', '/termos/'])(
  'oculta o banner em %s sem salvar consentimento',
  (pathname) => {
    expect(renderBanner(pathname)).toBeNull();
    expect(saveConsent).not.toHaveBeenCalled();
  },
);

it.each(['/noticias', '/termos/mais', '/termos-de-uso'])(
  'exibe o banner em %s quando há consentimento pendente',
  (pathname) => {
    expect(renderBanner(pathname).props.className).toBe(
      'consentimento__overlay',
    );
    expect(saveConsent).not.toHaveBeenCalled();
  },
);

it('mantém o banner fechado quando não há consentimento pendente', () => {
  expect(renderBanner('/noticias', false)).toBeNull();
});
