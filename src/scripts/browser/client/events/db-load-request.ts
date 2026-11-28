type dbLoadRequestEventInit = EventInit & DbLoaderShape;

export type DbLoaderShape = {
    dbType: string;
    kind: 'db';
} | {
    dbType: string;
    kind: 'view';
    view: string;
}

export const dbLoadRequestEvent: 'dbLoadRequestEvent' = 'dbLoadRequestEvent';
/**
 * Event emitted by thtet.
 */
export class DbLoadRequestEvent extends Event  {
    readonly request: DbLoaderShape;
    constructor(type: typeof dbLoadRequestEvent, eventInitDict: dbLoadRequestEventInit) {
        super(type, eventInitDict);
        this.request = Object.freeze(eventInitDict.kind === 'db' ? { 
            dbType: eventInitDict.dbType, 
            kind: eventInitDict.kind
        } : { 
            dbType: eventInitDict.dbType, 
            kind: eventInitDict.kind,
            view: eventInitDict.view
        });
    }
}

declare global {
    interface HTMLElementEventMap {
        [dbLoadRequestEvent]: DbLoadRequestEvent;
    }
}
declare global {
    interface DocumentEventMap {
        [dbLoadRequestEvent]: DbLoadRequestEvent;
    }
}