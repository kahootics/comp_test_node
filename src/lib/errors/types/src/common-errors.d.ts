/**
 * Thrown where a parameter/argument passed to a function
 * does not respect its restrictions.
 *
 * @example
 * ```ts
 * function functionCall(num) {
 *     if(typeof num !== "number")
 *         throw new IllegalArgumentError("Argument must be a number; " + num + " is not");
 * }
 * let four = true;
 * functionCall(four);
 * ```
 * ```txt
 * Error: Argument must be a number; true is not
 * ```
 */
export class IllegalArgumentError extends BaseError {
}
export class IllegalStateError extends BaseError {
}
export class IllegalAccessError extends BaseError {
}
/**
 * Thrown where a resource is expected but is missing;
 * (either `null` or `undefined`).
 *
 * @example
 * ```ts
 * function functionCall(anything) {
 *     if(!anything)
 *         throw new NullPointerException("any","variable is not initialized");
 * }
 * let four;
 * functionCall(four);
 * ```
 * ```txt
 * Error: Expected any, found undefined; variable is not initialized
 * ```
 */
export class NullPointerError extends BaseError {
    /**
     * @param {string} expected - Expected result of operations.
     * @param {ErrorOptions & {found?: string}} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `found` - Actual result (defaults to `undefined`).
     */
    constructor(expected: string, options?: ErrorOptions & {
        found?: string;
    });
}
export class NotFoundError extends BaseError {
    /**
     * "Cannot find {type} {name(s)}"
     * @typedef {ErrorOptions & {type?: string}} NotFoundErrorOptions
     * @param {string | string[]} name - Name or identifier string of the missing resource (allows multiple).
     * @param {NotFoundErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `type` - Type of the missing resource.
     */
    constructor(name: string | string[], options?: ErrorOptions & {
        type?: string;
    });
}
export class FileNotFoundError extends BaseError {
    /**
     * "Cannot find {type}{name} at {path}"
     * @typedef {ErrorOptions & {name?: string, type?: string}} FileNotFoundErrorOptions
     * @param {string} filePath - Path to the missing resource.
     * @param {FileNotFoundErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `name` - Name of the missing resource.
     * * `type` - Type of file.
     */
    constructor(filePath: string, options?: ErrorOptions & {
        name?: string;
        type?: string;
    });
}
export class DirectoryNotFoundError extends BaseError {
    /** @override @type {"DirectoryNotFoundError"} */
    override name: "DirectoryNotFoundError";
}
export class DuplicateKeyError extends TargetedError {
}
export class DuplicateOperationError extends BaseError {
}
/**
 * Thrown when data in a process is rejected by a validation protocol.
 *
 * @example
 * ```ts
 * function isInt(int) {
 *     if(!(typeof int === "number" && int % 1 === 0))
 *         throw new ValidationError("Required integer");
 * }
 * let four;
 * functionCall(four);
 * ```
 * ```txt
 * Error: Required integer
 * ```
 */
export class ValidationError extends TargetedError {
    /**
     *
     * @param {{ code: string, message: string, path: (number|string|symbol)[] }} zError
     * @param {string} baseTarget
     * @returns {ValidationError}
     */
    static fromIssue({ code, message, path }: {
        code: string;
        message: string;
        path: (number | string | symbol)[];
    }, baseTarget: string): ValidationError;
    /**
     * @override
     */
    override toObj(): {
        target: string | undefined;
        name: string;
        message: string;
    };
}
export class ConfigurationError extends BaseError {
}
export class UnsupportedOperationError extends BaseError {
}
/**
 * Thrown when data in a process is rejected due to some reason.
 *
 * This error carries a string that indicates the variable (or property)
 * that holds the data that triggered the error.
 */
export type TargetedErrorOptions = ErrorOptions & {
    target?: string;
};
/**
 * Hyerachy:
 * * {@link Error} (native) -
 *    base error class.
 *   * {@link TypeError} (native) -
 *      when a variable or parameter is not of a valid type.
 *   * {@link AggregateError} (native) -
 *      when multiple errors need to be reported by an operation (wraps them).
 *   * {@link IllegalArgumentError} -
 *      whena a parameter/argument passed to a function does not respect its restrictions.
 *   * {@link IllegalStateError} -
 *      when an operation is requested but state is incorrect.
 *      * {@link SingletonNotInitializedError} -
 *         when a singleton instance is accessed without prior initialization.
 *      * {@link SingletonDuplicateError} -
 *         when a singleton instance is accessed without prior initialization.
 *   * {@link IllegalAccessError} -
 *      when accessing a field without correct authorization.
 *   * {@link NullPointerError} -
 *      when an expected field is missing.
 *   * {@link UnsupportedOperationError} -
 *      when an operation is not supported or not available.
 *   * {@link OperationFailedError} -
 *      when an operation fails to execute correctly.
 *   * {@link ValidationError} -
 *      when data in a process is rejected by a validation protocol.
 *   * {@link ConfigurationError} -
 *      when a configuration is not valid.
 *   * {@link ParseError} -
 *      when a parsing operation fails.
 *   * {@link AssertionError} -
 *      when an assertion is proven false.
 *   * {@link IOException} -
 *      when a I/O operation has falied or has been interrupted.
 *      * {@link FileNotFoundError} -
 *         when a file with the specified pathname does not exist.
 *      * {@link PermissionDeniedError} -
 *
 *      * {@link TimeoutError} -
 *
 *   * {@link ResourceError} -
 *
 *      * {@link NotFoundError} -
 *
 *      * {@link AlreadyExistsError} -
 *
 *      * {@link DuplicateKeyError} -
 *
 *      * {@link DuplicateOperationError} -
 *
 */
declare class BaseError extends Error {
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message: string, options?: ErrorOptions);
    /**
     * Returns an object with the same properties
     * of the error except `stack` and `cause`.
     *
     * @returns {{ name: string, message: string }}
     * */
    toObj(): {
        name: string;
        message: string;
    };
}
/**
 * Thrown when data in a process is rejected due to some reason.
 *
 * This error carries a string that indicates the variable (or property)
 * that holds the data that triggered the error.
 *
 * @typedef {ErrorOptions & {target?: string}} TargetedErrorOptions
 * @implements {TargetedErrorOptions}
 *
 *
 * @example
 * If `target` is a property of an object,
 * its name will flatten the path to the
 * property from the object that holds it:
 * ```ts
 * const obj = {
 *     prop1: 0,
 *     prop2: {
 *         propInvalid: 'this is the target'
 *     }
 * }
 * ```
 * this will be flattened to `"obj_prop2_propInvalid"`
 */
declare class TargetedError extends BaseError implements TargetedErrorOptions {
    /**
     * @param {string} message - Error message.
     * @param {TargetedErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `target` - Invalid resource that triggered the error.
     */
    constructor(message: string, options?: TargetedErrorOptions);
    /** Invalid resource that triggered the error. */
    get target(): string | undefined;
    #private;
}
export {};
//# sourceMappingURL=common-errors.d.ts.map