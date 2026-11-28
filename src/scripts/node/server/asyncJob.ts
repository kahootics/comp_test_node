import type { Request, RequestHandler } from 'express';
import crypto from 'node:crypto';
import { makePromise } from 'tools/misc';
import type { ServerMessage } from '../../shared/server-message.js';
import type { Brand } from '../../shared/general-types.js';
import type { editableEntry } from '../../shared/editable-type-config.js';
import type { dbType } from '../db/data-base-types.js';
import { isDbType } from '../db/base-field.js';
import { IllegalArgumentError, NotFoundError } from 'custom-errors';
import { ZodError, treeifyError, formatError, prettifyError } from 'zod';
import { ValidationError } from 'custom-errors';

type jobId = Brand<string, 'job-id'>;
function _generateJobId(): jobId {
    return crypto.randomBytes(4).toString('hex') as jobId;
}

interface JobKind {
    'db': string;
    'view': string;
    'edb': editableEntry
}

class Job<
    K extends keyof JobKind = keyof JobKind,
    D extends dbType = dbType
> {
    readonly #kind: K;
    readonly #db: D;
    readonly #id: jobId;
    readonly #promise: Promise<ServerMessage<JobKind[K]>>;
    readonly #resolve: (value: ServerMessage<JobKind[K]> | PromiseLike<ServerMessage<JobKind[K]>>) => void;
    readonly #reject: (reason?: unknown) => void;

    constructor(kind: K, db: D) {
        this.#kind = kind;
        this.#db = db;
        const jobId = this.#id = _generateJobId();
        const { promise, resolve, reject } = makePromise<ServerMessage<JobKind[K]>>();
        promise.catch(() => { });
        jobs.set(jobId, promise);
        setTimeout(() => jobs.delete(jobId), 10 * 60000); // TTL
        this.#promise = promise;
        this.#resolve = resolve;
        this.#reject = reject;
    }

    // ACCESSORS =============
    /** Kind of job to perform. */
    get kind() { return this.#kind }
    /** Type of the main database or view which will be the main subject for the job. */
    get db() { return this.#db }
    /** Job's unique identificator. */
    get id() { return this.#id }
    /** The promise of the job's resolution. */
    get promise() { return this.#promise }
    /** Callback whose argument will be the value of the fulfilled promise. */
    get resolve() { return this.#resolve }
    /** Callback whose argument will be the reason of the unfulfilled promise. */
    get reject() { return this.#reject }


    /** 
     * Validates typization for this job.
     * 
     * @example
     * As seen in VSCode:
     * ```ts
     * es;// es: Job<keyof JobKind, "MODC" | "LDOR" | "TEST">
     * if (es.isTypedAs('db', 'MODC'))
     *     es;// es: Job<"db", "MODC">
     * ```
     */
    isTypedAs<
        Kind extends keyof JobKind,
        DB extends dbType
    >(
        kind: Kind,
        db: DB
    ): this is Job<Kind, DB> {
        return this.isKind(kind) && this.isDbType(db);
    }
    /**
     * Validates database type for this job.
     * 
     * @example
     * As seen in VSCode:
     * ```ts
     * es;// es: Job<keyof JobKind, "MODC" | "LDOR" | "TEST">
     * if (es.isDbType('LDOR'))
     *     es;// es: Job<keyof JobKind, "LDOR">
     * ```
     */
    isDbType<DB extends dbType>(db: DB): this is Job<K, DB> {
        return (this.#db as unknown) === db;
    }
    /**
     * Validates the kind of this job.
     * 
     * @example
     * As seen in VSCode:
     * ```ts
     * es;// es: Job<keyof JobKind, "MODC" | "LDOR" | "TEST">
     * if (es.isKind('db'))
     *     es;// es: Job<"db", "MODC" | "LDOR" | "TEST">
     * ```
     */
    isKind<Kind extends keyof JobKind>(kind: Kind): this is Job<Kind, D> {
        return (this.#kind as unknown) === kind;
    }
}

const jobs = new Map<jobId, Promise<unknown>>();

/* function _makeJob<V>() {
    const jobId = _generateJobId();
    const { promise, resolve, reject } = makePromise<V>();
    promise.catch(() => { });
    jobs.set(jobId, promise);
    setTimeout(() => jobs.delete(jobId), 10 * 60000); // TTL
    return { resolve, reject, jobId };
} */

const ok = <R>(data: R): ServerMessage<R> => ({ success: true, data });
type Ok<T> = typeof ok<T>;

const fail = (e: unknown): ServerMessage<never> => {
    const err = (e instanceof Error) ? e : new Error(String(e));

    if ('toObj' in err && typeof err.toObj === 'function')
        return { success: false, error: err.toObj() };

    return { success: false, error: { name: err.name, message: err.message } };
};
type Fail = typeof fail;

type JobHandler<T> = (
    req: Request,
    ok: Ok<T>,
    fail: Fail
) => ServerMessage<T> | Promise<ServerMessage<T>>;

function asyncJob<
    K extends keyof JobKind
>(
    kind: K,
    handler: JobHandler<JobKind[K]>): RequestHandler {
    return (req, res) => {
        const t = req.params.type;
        switch (typeof t) {
            case 'string':
                if (!isDbType(t))
                    throw new NotFoundError(`Cannot find database of type ${String(t)}`);
                break;
            case 'undefined':
                throw new IllegalArgumentError('Must provide a database type for the job');
            default:
                throw new IllegalArgumentError('Must provide exactly one database type for the job');
        }

        const { resolve, reject, id: jobId } = new Job(kind, t);

        // async IIFE
        (async () => handler(req, ok, fail))().then(resolve, reject);

        // Once the handler is started, if it did not throw, accept the job
        res.status(202).location(`/job/${jobId}`).send(jobId);
    };
}

const aJ = Object.assign(asyncJob, {
    get(jobId: string) {
        if (jobs.has(jobId as jobId))
            return jobs.get(jobId as jobId)
    }
})

export { aJ as asyncJob }
// Add abort-like behaviour for unfinished jobs that outlast timer

type Operations = 'commit' | 'preview'
/* 
export const parth = <
    K extends keyof JobKind,
    D extends dbType,
    O extends Operations
>({ kind,type, operation }: { kind: K, type?: D, operation: O }): `${K}/${type ? D : ':type'}/${O}` => {
    return `${kind}/:type/${operation}`;
}
 */
type Chunk<T extends string, D extends string, M extends T | undefined> =
    M extends T ? M : `:${D}`;

const segment = <T extends string, D extends string>(placeholder: D) =>
    <M extends T | undefined = undefined>({ value }: { value?: M }): Chunk<T, D, M> =>
        (value ?? `:${placeholder}`) as Chunk<T, D, M>;

