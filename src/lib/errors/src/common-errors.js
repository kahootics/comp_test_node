// @ts-check
// temp
/**
 * 
 * @param {string[]} joiners 
 * @param {string} and h
 * @returns 
 */
function formatList(joiners, and) {
    return joiners.join(', ').replace(/, ([^,]+)$/g, ` ${and} $1`);
}

/**
 * Hyerachy:  
 * * {@link BaseError} - 
 *    base error class.
 *   * {@link IllegalStateError} -
 *      when an operation is requested but state is incorrect.
 *      * {@link SingletonNotInitializedError} - 
 *         when a singleton instance is accessed without prior initialization.
 *      * {@link SingletonDuplicateError} - 
 *         when attempting to create a second instance of a singleton.
 *   * {@link IllegalAccessError} - 
 *      when accessing a field without correct authorization.
 *   * {@link PrivateConstructorError} -
 *      when calling a private constructor outside of its class.
 *   * {@link UnsupportedOperationError} - 
 *      when an operation is not supported or not available.
 *   * {@link OperationFailedError} - 
 *      when an operation fails to execute correctly.
 *   * {@link ConfigurationError} -
 *      when a configuration is not valid.
 *   * {@link ParseError} -
 *      when a parsing operation fails.
 *   * {@link AssertionError} -
 *      when an assertion is proven false.
 *   * {@link IOError} -
 *      when a I/O operation has falied or has been interrupted.
 *      * {@link NotFoundError} -
 *         when a resource is missing.
 *      * {@link FileNotFoundError} -
 *         when a file with the specified pathname does not exist.
 *      * {@link PermissionDeniedError} -
 *         when an operation on a file or resource fails due to missing authorization.
 *      * {@link TimeoutError} -
 *         when a timer expires before operation has completed.
 *   * {@link InvalidValueError} -
 *      when a value is not valid.
 *      * {@link IllegalArgumentError} -
 *         whena a value passed to a function does not respect its restrictions.
 *      * {@link ValidationError} -
 *         when data in a process is rejected by a validation protocol.
 *      * {@link NullPointerError} - 
 *         when an expected field is missing.
 *      * {@link DuplicateKeyError} -
 *         when creating another entity with te same unique identificator as another.
 *      * {@link FormatError} -
 *         when a specific shape on a string is expected but not met.
 * 
 * Key distinctions:
 * - NullPointer vs NotFound: 
 *     1. a variable (supposedly holding a value), does not hold any,
 *     2. a physical resource (a folder or an element of the DOM) was expected
 * to be found (the resource may still exist, but could not be found)
 * - IllegalArgument vs Validation: 
 *     1. the constructor of a class or a function
 * that have a specific restriction on its arguments that cannot be captured by type (such as being an integer)  
 * rejected this value; 
 *     2. an actual validation of data (such as from parsing a JSON) rejected this value
 * - Unsupported vs Failed (Operation): 
 *     1. the operation cannot start 
 *     2. the operation started but couldn't finish
 * - IllegalAccess vs PermissionDenied:
 *     1. inproper access to a resource
 *     2. authorization denied by a security protocool
 * 
 * BaseError
 ├─ IllegalStateError
 │   └─ SingletonNotInitializedError / SingletonDuplicateError
 ├─ IllegalAccessError
 │   └─ PrivateConstructorError
 ├─ InvariantError            (ex AssertionError)
 ├─ UnsupportedOperationError
 ├─ OperationFailedError
 │   ├─ IOError
 │   └─ TimeoutError
 ├─ NotFoundError
 │   └─ FileNotFoundError
 ├─ PermissionDeniedError
 └─ InvalidValueError
     ├─ IllegalArgumentError
     ├─ ValidationError       (con issues)
     ├─ MissingValueError     (ex NullPointerError)
     ├─ DuplicateKeyError
     ├─ ParseError            (con FormatError fuso o figlio)
     └─ ConfigurationError    (se sempre strutturata)
 */

class BaseError extends Error {
    /** @override @type {string} */
    name = "BaseError";
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, BaseError.prototype);
    }

    /** 
     * Returns an object with the same properties
     * of the error except `stack` and `cause`. 
     * 
     * @returns {{ name: string, message: string }}
     * */
    toObj() {
        return {
            name: this.name,
            message: this.message
        }
    }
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
class TargetedError extends BaseError {
    /** @override @type {string} */
    name = "TargetedError";
    /** @type {string|undefined} */
    #target;
    /** Invalid resource that triggered the error. */
    get target() { return this.#target; }
    /**
     * @param {string} message - Error message.
     * @param {TargetedErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `target` - Invalid resource that triggered the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, TargetedError.prototype);
        this.#target = options?.target;
    }
}

// ERRORS ====================================================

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
    /** @override @type {string} */
    name = "IllegalArgumentError";
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, IllegalArgumentError.prototype);
    }
}

export class IllegalStateError extends BaseError {
    /** @override @type {string} */
    name = "IllegalStateError";
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, IllegalStateError.prototype);
    }
}

export class IllegalAccessError extends BaseError {
    /** @override @type {string} */
    name = "IllegalAccessError";
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, IllegalAccessError.prototype);
    }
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
    /** @override @type {string} */
    name = "NullPointerError";
    /**
     * @param {string} expected - Expected result of operations.
     * @param {ErrorOptions & {found?: string}} [options] - Optional fields: 
     * * `cause` - A cause for the error.
     * * `found` - Actual result (defaults to `undefined`).
     */
    constructor(expected, options) {
        const message = `Expected ${expected}, but found ${String(options?.found)}`
            + typeof options?.cause === 'string' ? `; ${options?.cause}` : '';
        super(message, options);
        Object.setPrototypeOf(this, NullPointerError.prototype);
    }
}

export class NotFoundError extends BaseError {
    /** @override @type {string} */
    name = "NotFoundError";
    /**
     * "Cannot find {type} {name(s)}"
     * @typedef {ErrorOptions & {type?: string}} NotFoundErrorOptions
     * @param {string | string[]} name - Name or identifier string of the missing resource (allows multiple).
     * @param {NotFoundErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `type` - Type of the missing resource.
     */
    constructor(name, options) {
        const message = `Cannot find ${options?.type ? options.type + ' ' : ''
            }${typeof name === 'string' ?
                name : formatList(name, 'nor')
            }`;
        super(message, options);
        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}

export class FileNotFoundError extends BaseError {
    /** @override @type {string} */
    name = "FileNotFoundError";
    /**
     * "Cannot find {type}{name} at {path}"
     * @typedef {ErrorOptions & {name?: string, type?: string}} FileNotFoundErrorOptions
     * @param {string} filePath - Path to the missing resource.
     * @param {FileNotFoundErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `name` - Name of the missing resource.
     * * `type` - Type of file.
     */
    constructor(filePath, options) {
        const { type, name } = options ?? {}
        const message = `Cannot find ${type
            ? (type + ' ') : ''}${name
                ? ('with name ' + name)
                : 'file'}at ${filePath}`;
        super(message, options);
        Object.setPrototypeOf(this, FileNotFoundError.prototype);
    }
}


export class DirectoryNotFoundError extends BaseError {
    /** @override @type {"DirectoryNotFoundError"} */
    name = "DirectoryNotFoundError";
    /**
     * "Cannot find directory at {path}"
     * @param {string} dirPath - Path to the missing resource.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(dirPath, options) {
        const message = `Cannot find directory at ${dirPath}`;
        super(message, options);
        Object.setPrototypeOf(this, DirectoryNotFoundError.prototype);
    }
}

export class DuplicateKeyError extends TargetedError {
    /** @override @type {string} */
    name = "DuplicateKeyError";
    /**
     * @param {string} message - Error message.
     * @param {TargetedErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, DuplicateKeyError.prototype);
    }
}
export class DuplicateOperationError extends BaseError {
    /** @override @type {string} */
    name = "DuplicateOperationError";
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, DuplicateOperationError.prototype);
    }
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
    /** @override @type {string} */
    name = "ValidationError";
    /**
     * @param {string} message - Error message.
     * @param {TargetedErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     * * `target` - Invalid resource that triggered the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, ValidationError.prototype);
    }

    /**
     * 
     * @param {{ code: string, message: string, path: (number|string|symbol)[] }} zError 
     * @param {string} baseTarget 
     * @returns {ValidationError}
     */
    static fromIssue({ code, message, path }, baseTarget) {
        return new this(
            `[${formatCode(code)}] ${message}`, {
                target: stringifyPath([baseTarget,...path])
            });
    }

    /**
     * @override
     */
    toObj() {
        return {
            ...super.toObj(),
            target: this.target
        }
    }
}

/**
 * 
 * @param {string} code 
 * @returns 
 */
function formatCode(code) {
    return (/** @type {string} */code[0])?.toLocaleUpperCase() 
    + code.split('_').join(' ').slice(1);
}

/**
 * 
 * @param {(number|string|symbol)[]} path 
 */
function stringifyPath(path) {
    return path.map((v,i) => {
        const isNum = typeof v === 'number';
        const key = isNum ?  `[${v}]` : String(v);
        const pref = (i === 0 || isNum) ? '' : '_';
        return pref + key
    }).join('');
}

export class ConfigurationError extends BaseError {
    /** @override @type {string} */
    name = "ConfigurationError";
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, ConfigurationError.prototype);
    }
}





export class UnsupportedOperationError extends BaseError {
    /** @override @type {string} */
    name = "UnsupportedOperationError";
    /**
     * @param {string} message - Error message.
     * @param {ErrorOptions} [options] - Optional fields:
     * * `cause` - A cause for the error.
     */
    constructor(message, options) {
        super(message, options);
        Object.setPrototypeOf(this, UnsupportedOperationError.prototype);
    }
}
