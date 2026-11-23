import express from 'express';
import { BundlersRegistry } from '../bundlers/bundlers-registry.js';
import { DataBaseRegistry } from '../db/data-base.js';
import { EditableFieldDescriptor } from '../db/editables/editable-field.js';
import { RowsBuilder } from '../views/rows-builder.js';
import { NotFoundError } from '../../../errors/common-errors.mjs';
import path from 'node:path';
import { editableEntrySchema } from '../../shared/editable-type-config.js';
import normalizeCellArray from '../csv/helpers/normalize-cell-array.js';
import { asyncJob } from './asyncJob.js';
import { _handleError } from './_handleError.js';
import { _unpackEntry } from './_unpackEntry.js';
import type { dbType } from '../db/data-base-types.js';
import { ZodError } from 'zod';


const app = express();
const PORT = 3000;


export function runServer() {

    app.use(express.static(path.join('dist')));

    // edit a record
    app.patch('/db/:type/records', () => { });
    // import csv
    app.post('/db/:type/import', () => { })

    // Perform a job
    app.post('/job/:id', async (req, res, next) => {
        const jobId = req.params.id;
        const p = asyncJob.get(jobId);
        if (!p) return next(new NotFoundError(`with id="${jobId}"`, { type: 'job' }));
        try { res.send(await p); } catch (e) { next(e); }
    });
    // Delete job after consumption

    app.get('/db/:type/records', async (req, res, next) => {
        console.log('get database request')
        try {
            const db = DataBaseRegistry.get(req.params.type);
            await db.ready;

            const editableDescriptors = (await EditableFieldDescriptor.getAllOrInit(db.type))
                .filter(d => !d.deprecated);

            const builder = new RowsBuilder(
                db.type,
                db.dataShape,
                db.derivedShape,
                editableDescriptors,
                true
            );

            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.write('<table><thead>' + builder.getHeaderRow() + '</thead><tbody>');
            for await (const record of db.streamFlatRecords()) {
                for (const row of builder.makeRows(record)) res.write(row);
            }
            res.write('</tbody></table>');
            res.end();
        } catch (err) { next(err); }
    });

    app.get('/db/views/:name', async (req, res, next) => {
        console.log('get view request')
        try {
            console.log('received')
            const bundler = await BundlersRegistry.get(req.params.name);
            console.log('boundler obtained')
            const outputDb = DataBaseRegistry.get(bundler.outputType);
            console.log('db obtained')
            await outputDb.ready;

            console.log('ready')

            const editableDescriptors = (await EditableFieldDescriptor.getAllOrInit(outputDb.type))
                .filter(d => !d.deprecated);

            const builder = new RowsBuilder(
                outputDb.type,
                outputDb.dataShape,
                outputDb.derivedShape,
                editableDescriptors
            );

            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.write('<table><thead>' + builder.getHeaderRow() + '</thead><tbody>');
            for await (const record of bundler.run()) {
                for (const row of builder.makeRows(record)) res.write(row);
            }
            res.write('</tbody></table>');
            res.end();
        } catch (err) { next(err); }
    });


    // Add editable field to db

    app.post('edb/:type/preview/', asyncJob('edb', async (req, ok, fail) => {
        // Prepare Candidate
        const candidate: Record<string, any> = {};
        Object.entries(req.query).forEach(e => _unpackEntry(e, candidate));

        const ed = await editableEntrySchema.safeParseAsync(candidate);
        if (!ed.success) return fail(ed.error);

        // get Db
        const db = DataBaseRegistry.get('MODC');
        await db.ready;

        return db.checkEditableField(ed.data)
            .then(
                (res) => ok(res.toJSON()),
                (rej) => {
                    if (rej instanceof ZodError)
                        console.log(rej.message)
                    return fail(rej)
                } // Not sent as a reject!
            );
    }));

    app.patch('/edb/:type/commit/', asyncJob('edb', async (req, ok, fail) => {
        // Prepare Candidate
        const candidate: Record<string, any> = {};
        Object.entries(req.query).forEach(e => _unpackEntry(e, candidate));

        const ed = await editableEntrySchema.safeParseAsync(candidate);
        if (!ed.success) return fail(ed.error);

        // get Db
        const db = DataBaseRegistry.get('MODC');
        await db.ready;

        return db.addEditableField(ed.data)
            .then(
                (res) => ok(res.toJSON()),
                (rej) => fail(rej) // Not sent as a reject!
            )
    }));



    app.use(_handleError);
    app.listen(PORT, () => {
        console.log(`Server listening at http://localhost:${PORT}`);
    });

}


