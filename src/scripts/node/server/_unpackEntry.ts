import normalizeCellValue from '../csv/helpers/normalize-cell-value.js';

export function _unpackEntry(
    [key, value]: [key: string, value: any],
    target: Record<string, any>): void {
    value = Array.isArray(value)
        ? value.map(v => normalizeCellValue(v, { newLineReplacer: '' } as any))
        : normalizeCellValue(value, { newLineReplacer: '' } as any);
    if (key.endsWith('[]')) {
        key = key.split('[]')[0]!;
        value = Array.isArray(value) ? value : [value];
    }
    if (key.includes('_')) {
        const [inner, outer] = key.split('_');
        target[inner!] ??= {};
        target[inner!][outer!] = value;
    } else target[key] = value;
}
