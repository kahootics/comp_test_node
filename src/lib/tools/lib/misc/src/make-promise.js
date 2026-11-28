// @ts-check

/**
 * @template T
 */
export function makePromise() {
    /** @type {(value: T | PromiseLike<T>) => void} */
    let resolve = () => {};
    /** @type {(reason?: unknown) => void} */
    let reject = () => {};

    /** @type {Promise<T>} */
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return { promise, resolve, reject };
}
