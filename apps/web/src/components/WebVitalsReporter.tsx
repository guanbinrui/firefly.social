'use client';

import { stripLocalePathname } from '@dimensiondev/utils/stripLocalePathname';
import { useParams } from 'next/navigation.js';
import { useReportWebVitals } from 'next/web-vitals.js';
import { useEffect } from 'react';

import { usePathname } from '#/esm/navigation.js';
import { resolveRoutePattern } from '#/helpers/resolveRoutePattern.js';
import { captureWebVitalsEvent, type WebVitalsMetric } from '#/providers/telemetry/captureWebVitalsEvent.js';

const UNKNOWN_ROUTE = '(unknown)';

// Route pattern of every pathname visited in this tab. A metric is reported long after the
// navigation it measures (CLS and INP when the tab is hidden), so the route is looked up by the
// URL the metric carries, not read from the router at report time.
const routeByPathname = new Map<string, string>();

function resolveMetricPathname(metric: WebVitalsMetric & { navigationURL?: string }) {
    // Next's bundled web-vitals attaches the URL of the navigation a metric belongs to, which is
    // the soft navigation's URL in browsers that report those.
    const href = metric.navigationURL || window.location.href;
    try {
        return stripLocalePathname(new URL(href, window.location.origin).pathname);
    } catch {
        return stripLocalePathname(window.location.pathname);
    }
}

// Module-level so the reference is stable: useReportWebVitals re-subscribes whenever it changes.
function reportWebVitals(metric: WebVitalsMetric) {
    captureWebVitalsEvent(metric, routeByPathname.get(resolveMetricPathname(metric)) ?? UNKNOWN_ROUTE);
}

/**
 * Sends real-user Core Web Vitals (LCP, CLS, INP, plus FCP and TTFB) to GA as `web_vitals`
 * events grouped by route pattern. Renders nothing.
 */
export function WebVitalsReporter() {
    const pathname = usePathname();
    const params = useParams();

    useEffect(() => {
        routeByPathname.set(pathname, resolveRoutePattern(pathname, params));
    }, [pathname, params]);

    useReportWebVitals(reportWebVitals);

    return null;
}
