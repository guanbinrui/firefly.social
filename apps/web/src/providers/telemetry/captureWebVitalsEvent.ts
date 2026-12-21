import { TelemetryProvider } from '#/providers/telemetry/index.js';
import { EventId } from '#/providers/types/Telemetry.js';

export interface WebVitalsMetric {
    id: string;
    /** `LCP`, `CLS`, `INP`, `FCP` or `TTFB`. */
    name: string;
    value: number;
    delta: number;
    rating: 'good' | 'needs-improvement' | 'poor';
    navigationType: string;
}

// CLS is a unitless score, kept to four decimals; every other metric is in milliseconds.
function roundMetric(name: string, value: number) {
    return name === 'CLS' ? Math.round(value * 10000) / 10000 : Math.round(value);
}

export function getWebVitalsEventParameters(metric: WebVitalsMetric, pageRoute: string) {
    return {
        metric_name: metric.name,
        metric_id: metric.id,
        metric_value: roundMetric(metric.name, metric.value),
        metric_delta: roundMetric(metric.name, metric.delta),
        metric_rating: metric.rating,
        navigation_type: metric.navigationType,
        page_route: pageRoute,
        // GA sums `value`. A metric can report more than once per page (CLS and INP grow), so the
        // delta is what adds up to the final value for one `metric_id`.
        value: roundMetric(metric.name, metric.delta),
    };
}

/** Reports one Core Web Vitals sample measured in the visitor's browser, tagged with its route. */
export function captureWebVitalsEvent(metric: WebVitalsMetric, pageRoute: string) {
    return TelemetryProvider.captureEventInSafe(EventId.WEB_VITALS, getWebVitalsEventParameters(metric, pageRoute));
}
