import type { Request, Response, NextFunction } from 'express';
import { NotFoundError, IllegalArgumentError, ValidationError, IllegalAccessError, DuplicateKeyError } from '../../../errors/common-errors.mjs';

export function _handleError(err: Error, req: Request, res: Response, next: NextFunction) {
    if (err instanceof NotFoundError)
        return res.status(404).send(err.message);
    if (err instanceof IllegalArgumentError || err instanceof ValidationError)
        return res.status(400).send(err.message);
    if (err instanceof IllegalAccessError)
        return res.status(403).send(err.message);
    if (err instanceof DuplicateKeyError)
        return res.status(409).send(err.message);
    res.status(500).send('Internal Error');
    console.error(err);
}
