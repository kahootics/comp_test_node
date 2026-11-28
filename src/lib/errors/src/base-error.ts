/**
 * Base error hierarchy.
 *
 * Requires `lib`/`target` ES2022 or later so that `cause` is typed on `Error`.
 * (With an older lib, add `declare readonly cause?: unknown;` to BaseError.
 * Use `declare`, not a plain field: a plain redeclared field is emitted as
 * `cause = undefined` after `super()` and wipes the native one.)
 */

/** Options shared by every error in the hierarchy. */
export interface BaseErrorOptions extends ErrorOptions {
    /**
     * Stable, machine-readable identifier (e.g. `'DUPLICATE_KEY'`).
     * Unlike `name`, it survives minification and network transport,
     * so clients should branch on this, never on the class name.
     */
    readonly code?: string;
    /** See {@link BaseError.target}. */
    readonly target?: string;
}

/** What is safe to send to a client.  */
export interface BaseErrorJSON {
    name: string;
    code: string;
    message: string;
    target?: string;
    timestamp: number;
}

export class BaseError extends Error {
    /** Stable identifier of the error kind. See {@link BaseErrorOptions.code}. */
    readonly code: string;

    /**
     * Opaque descriptor of the entity responsible for the error.
     *
     * @remarks
     * Its meaning depends on the kind of error (see `code`/`name`):
     * a flattened property path for {@link InvalidValueError}, a file path for
     * a file error, a resource id, and so on. The base class never parses it.
     * It is optional: many errors have no single culprit.
     */
    readonly target?: string;

    /** Creation time as milliseconds since the Unix epoch.
     *  (May differ from the moment the error is thrown.) */
    readonly timestamp: number = Date.now();

    constructor(message: string, options?: BaseErrorOptions) {
        super(message, options?.cause !== undefined ? { cause: options.cause } : undefined);

        // Convenience only: minifiers can mangle class names, use `code` for logic.
        this.name = new.target.name;
        this.code = options?.code ?? 'ERROR';
        this.target = options?.target;

        Object.setPrototypeOf(this, new.target.prototype);

        // Re-capture so that the stack header shows the final `name`
        // and the constructor frames are omitted.
        if ('captureStackTrace' in Error &&
            typeof Error.captureStackTrace === 'function') {
            Error.captureStackTrace(this, new.target);
        }
    }

    /**
     * JSON representation, used by `stringify` and by the
     * envelope builder. Sensitive details (cause, stack) are omitted.
     */
    toJSON(): BaseErrorJSON {
        return {
            name: this.name,
            code: this.code,
            message: this.message,
            target: this.target,
            timestamp: this.timestamp,
        };
    }

    /**
     * Full representation for server logs: everything in {@link toJSON}
     * plus `stack` and the serialized `cause` chain. For internal use.
     */
    toLogObject(): Record<string, unknown> {
        return {
            ...this.toJSON(),
            stack: this.stack,
            cause: serializeCause(this.cause),
        };
    }
}

const MAX_CAUSE_DEPTH = 5;

function serializeCause(cause: unknown, depth = 0): unknown {
    if (depth >= MAX_CAUSE_DEPTH) return '[max depth reached]';
    if (cause instanceof BaseError) return cause.toLogObject();
    if (cause instanceof Error) {
        return {
            name: cause.name,
            message: cause.message,
            stack: cause.stack,
            cause: serializeCause(cause.cause, depth + 1),
        };
    }
    return cause;
}

/**
 * Flattens a path into a descriptor string.
 *
 * - first element: written as is
 * - numbers: `[n]`, attached to the previous element
 * - other keys: prefixed by `_`
 *
 * `['obj', 'prop2', 0]` -> `"obj_prop2[0]"`; `['obj', 0]` -> `"obj[0]"`.
 *
 * @remarks
 * The syntax is ambiguous by nature as it is expected no '_'
 * are used (camelCase is most commonly used for keys in JS). 
 * {@link InvalidValueError} still keeps the raw
 * `propertyPath` array, which is the lossless information.
 */
function flattenPath(path: readonly (string | number)[]): string {
    return path.map((v, i) => {
        if (typeof v === 'number') return `[${v}]`;
        return (i === 0 ? '' : '_') + v;
    }).join('');
}

export interface InvalidValueErrorOptions extends BaseErrorOptions {
    /**
     * Keys to traverse, starting from the root variable, to reach the
     * invalid property. Does not include the root name (see `rootName`),
     * the same convention as Zod's issue paths.
     * Leave empty/undefined if the root value itself is the culprit.
     */
    readonly propertyPath?: readonly (string | number)[];
    /**
     * Name of the variable/entity that holds the invalid property
     * (e.g. `'config'`, `'obj'`). Combined with `propertyPath` to build `target`.
     */
    readonly rootName?: string;
}

export interface InvalidValueErrorJSON extends BaseErrorJSON {
    propertyPath: (string | number)[];
    rootName?: string;
}

/**
 * A value, or a property inside a structured value, that is not acceptable.
 *
 * @remarks
 * `target` is computed from `rootName` + `propertyPath` unless an explicit
 * `target` is provided. For errors that do not concern values inside a
 * structure (a missing file, a locked resource) use a different kind of error.
 *
 * @example
 * ```ts
 * // obj = { prop1: 0, prop2: { propInvalid: 'x' } }
 * throw new InvalidValueError('Expected a number', {
 *     code: 'NOT_A_NUMBER',
 *     rootName: 'obj',
 *     propertyPath: ['prop2', 'propInvalid'],
 * });
 * // error.target === 'obj_prop2_propInvalid'
 * ```
 */
export class InvalidValueError extends BaseError {
    /** Keys leading to the invalid property, root name excluded.
     *  Frozen copy: it cannot be altered after construction. */
    readonly propertyPath: readonly (string | number)[];

    /** Name of the variable/entity holding the invalid property, if known. */
    readonly rootName?: string;

    constructor(message: string, options?: InvalidValueErrorOptions) {
        const propertyPath = Object.freeze([...(options?.propertyPath ?? [])]);
        const rootName = options?.rootName;

        const fullPath = rootName !== undefined
            ? [rootName, ...propertyPath]
            : propertyPath;

        super(message, {
            ...options,
            code: options?.code ?? 'INVALID_VALUE',
            // An explicit target wins; with no root and no path there is no target.
            target: options?.target
                ?? (fullPath.length > 0 ? flattenPath(fullPath) : undefined),
        });

        this.propertyPath = propertyPath;
        this.rootName = rootName;
    }

    override toJSON(): InvalidValueErrorJSON {
        return {
            ...super.toJSON(),
            propertyPath: [...this.propertyPath],
            rootName: this.rootName,
        };
    }
}