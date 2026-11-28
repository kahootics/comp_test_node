export class SingletonNotInitializedError extends IllegalStateError {
    /**
     * @typedef {ErrorOptions & { init?: {method: string} }} SingletonNotInitializedErrorOptions
     * @param {string} className - Name of the singleton class.
     * @param {SingletonNotInitializedErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `initMethod` - Name of the method that initializes singleton (leave blank if constructor is not private).
     */
    constructor(className: string, options?: ErrorOptions & {
        init?: {
            method: string;
        };
    });
    /** @override @type {"SingletonNotInitializedError"} */
    override name: "SingletonNotInitializedError";
}
export class SingletonDuplicateError extends IllegalStateError {
    /** @override @type {"SingletonDuplicateError"} */
    override name: "SingletonDuplicateError";
}
export class PrivateConstructorError extends IllegalAccessError {
    /**
     * @typedef {ErrorOptions & { init?: { method: string, type: 'factory'|'singleton' } }} PrivateConstructorErrorOptions
     * @param {string} className - Name of the singleton class.
     * @param {PrivateConstructorErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `init.type` - factory or singleton pattern.
     * * `init.method` - Name of the method that instantiates.
     */
    constructor(className: string, options?: ErrorOptions & {
        init?: {
            method: string;
            type: "factory" | "singleton";
        };
    });
    /** @override @type {"PrivateConstructorError"} */
    override name: "PrivateConstructorError";
}
export class OperationFailedError extends Error {
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message: string, options?: ErrorOptions);
}
import { IllegalStateError } from "./common-errors.js";
import { IllegalAccessError } from "./common-errors.js";
//# sourceMappingURL=specialized-errors.d.ts.map