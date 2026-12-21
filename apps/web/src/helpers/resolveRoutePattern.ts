type RouteParams = Record<string, string | string[] | undefined>;

function decodeSegment(segment: string) {
    try {
        return decodeURIComponent(segment);
    } catch {
        return segment;
    }
}

function findLastSequence(segments: string[], values: string[]) {
    for (let start = segments.length - values.length; start >= 0; start -= 1) {
        if (values.every((value, offset) => segments[start + offset] === value)) return start;
    }

    return -1;
}

/**
 * Turns a concrete pathname into its route pattern (`/profile/x/elonmusk` → `/profile/[source]/[id]`)
 * from the params `useParams()` reports for it, so analytics can group by route instead of by URL.
 *
 * The App Router does not expose the pattern on the client, so each param value is matched back
 * to its segment. Params are taken last to first and matched from the right, because dynamic
 * segments follow the static ones: `/profile/farcaster/profile` resolves `id` to the last
 * segment, not the leading static `profile`. The `locale` param is skipped (the pathname given
 * here is already locale-free).
 */
export function resolveRoutePattern(pathname: string, params: RouteParams) {
    const segments = pathname.split('/').filter(Boolean);
    const decoded = segments.map(decodeSegment);

    for (const [key, value] of Object.entries(params).reverse()) {
        if (key === 'locale' || value === undefined) continue;
        const values = (Array.isArray(value) ? value : [value]).map(decodeSegment);
        if (!values.length) continue;

        const start = findLastSequence(decoded, values);
        if (start === -1) continue;

        // The brackets can never equal a decoded param value, so a replaced segment is not matched twice.
        const placeholder = Array.isArray(value) ? `[...${key}]` : `[${key}]`;
        segments.splice(start, values.length, placeholder);
        decoded.splice(start, values.length, placeholder);
    }

    return `/${segments.join('/')}`;
}
