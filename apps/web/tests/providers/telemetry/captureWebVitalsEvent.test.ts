import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
    captureWebVitalsEvent,
    getWebVitalsEventParameters,
    type WebVitalsMetric,
} from '#/providers/telemetry/captureWebVitalsEvent.js';
import { EventId } from '#/providers/types/Telemetry.js';

const { captureEventInSafe } = vi.hoisted(() => ({ captureEventInSafe: vi.fn() }));

vi.mock('#/providers/telemetry/index.js', () => ({ TelemetryProvider: { captureEventInSafe } }));

function createMetric(overrides: Partial<WebVitalsMetric>): WebVitalsMetric {
    return { id: 'v6-1', name: 'LCP', value: 0, delta: 0, rating: 'good', navigationType: 'navigate', ...overrides };
}

describe('captureWebVitalsEvent', () => {
    beforeEach(() => captureEventInSafe.mockClear());

    it('rounds millisecond metrics and reports the delta as the GA value', () => {
        const metric = createMetric({ name: 'INP', value: 248.6, delta: 40.4, rating: 'needs-improvement' });

        expect(getWebVitalsEventParameters(metric, '/perpetuals/[coin]')).toEqual({
            metric_name: 'INP',
            metric_id: 'v6-1',
            metric_value: 249,
            metric_delta: 40,
            metric_rating: 'needs-improvement',
            navigation_type: 'navigate',
            page_route: '/perpetuals/[coin]',
            value: 40,
        });
    });

    it('keeps four decimals for the unitless CLS score', () => {
        const metric = createMetric({ name: 'CLS', value: 0.312345, delta: 0.012345, rating: 'poor' });
        const parameters = getWebVitalsEventParameters(metric, '/profile/[source]/[id]');

        expect(parameters.metric_value).toBe(0.3123);
        expect(parameters.value).toBe(0.0123);
    });

    it('sends one web_vitals event through the telemetry provider', () => {
        captureWebVitalsEvent(createMetric({ value: 1800, delta: 1800 }), '/predictions');

        expect(captureEventInSafe).toHaveBeenCalledWith(
            EventId.WEB_VITALS,
            expect.objectContaining({ metric_name: 'LCP', metric_value: 1800, page_route: '/predictions' }),
        );
    });
});
