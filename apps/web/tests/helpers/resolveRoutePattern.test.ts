import { describe, expect, it } from 'vitest';

import { resolveRoutePattern } from '#/helpers/resolveRoutePattern.js';

describe('resolveRoutePattern', () => {
    it('keeps a static pathname as is', () => {
        expect(resolveRoutePattern('/predictions', { locale: 'en' })).toBe('/predictions');
        expect(resolveRoutePattern('/', { locale: 'en' })).toBe('/');
    });

    it('replaces dynamic segments with their param names', () => {
        expect(resolveRoutePattern('/profile/x/elonmusk', { locale: 'en', source: 'x', id: 'elonmusk' })).toBe(
            '/profile/[source]/[id]',
        );
    });

    it('resolves two params that share a value', () => {
        expect(resolveRoutePattern('/profile/x/x', { source: 'x', id: 'x' })).toBe('/profile/[source]/[id]');
    });

    it('leaves a static segment alone when a param has the same value', () => {
        expect(resolveRoutePattern('/profile/farcaster/profile', { source: 'farcaster', id: 'profile' })).toBe(
            '/profile/[source]/[id]',
        );
    });

    it('collapses a catch-all param into one placeholder', () => {
        expect(resolveRoutePattern('/token/binance/eth/0xabc', { exchange: 'binance', slug: ['eth', '0xabc'] })).toBe(
            '/token/[exchange]/[...slug]',
        );
        expect(resolveRoutePattern('/token/binance', { exchange: 'binance', slug: undefined })).toBe(
            '/token/[exchange]',
        );
    });

    it('matches encoded segments against encoded or decoded param values', () => {
        expect(resolveRoutePattern('/search/hello%20world', { query: 'hello world' })).toBe('/search/[query]');
        expect(resolveRoutePattern('/search/hello%20world', { query: 'hello%20world' })).toBe('/search/[query]');
    });

    it('never puts the locale param into the pattern', () => {
        expect(resolveRoutePattern('/en', { locale: 'en' })).toBe('/en');
    });
});
