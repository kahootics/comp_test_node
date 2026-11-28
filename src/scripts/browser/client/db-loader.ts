import { CLIENT_ID } from "../../shared/client-ids.js";
import { DbLoadRequestEvent, dbLoadRequestEvent } from "./events/db-load-request.js";
import { dbLoadedEvent, DbLoadedEvent } from "./events/db-loaded-event.js";
import { log } from "./logger.js";
import { FalseModal } from "../ui/components/mixin-elements.js";
import { getElementByIdAs } from "../utilities/get-validated-element.js";


export default {
    run: () => document.addEventListener(dbLoadRequestEvent, _DbLoadRequestHandler),
    stop: () => document.removeEventListener(dbLoadRequestEvent, _DbLoadRequestHandler)
}
const {
    databaseOperationsFieldsetId,
    loadDBFormModalId,
    containerId, containerTitleId,
} = CLIENT_ID;


async function _DbLoadRequestHandler(e: DbLoadRequestEvent) {
    const { request } = e;
    const url = request.kind === 'db' ? `/db/${request.dbType}/records` : `/db/views/${request.view}`;
    log(`fetching ${url}`);
    const res = await fetch(url);

    if (!res.ok) {
        const m = await res.text();
        alert(res.status + m);
        return;
    }
    title.textContent = request.kind === 'db' 
    ? `DB ${request.dbType}`
    :`View ${request.view} : ${request.dbType}`;
    container.innerHTML = await res.text();
    log(`fetched ${url} successfully`);
    loadFormModal.close().then(
        // enable operations on DB 
        // once a database has been loaded
        () => operationsFieldset.disabled = false
    );
    stickifyTableHeaders();
    document.dispatchEvent(new DbLoadedEvent(dbLoadedEvent, request ));
}

// DB-LOADER ================================================================
const container = getElementByIdAs(HTMLElement, containerId);
const title = getElementByIdAs(HTMLHeadingElement, containerTitleId);
const loadFormModal = getElementByIdAs(FalseModal, loadDBFormModalId);
const operationsFieldset = getElementByIdAs(HTMLFieldSetElement, databaseOperationsFieldsetId);

function stickifyTableHeaders() {
    const styleEl = document.createElement('style');
    container.append(styleEl);
    let stick: number | null = null;

    container.querySelectorAll(':scope > table thead tr th')
        .forEach(
            (th, i) => th.addEventListener('click', () => {
                if (stick !== i) {
                    styleEl.textContent =
                        `#${containerId} table tr :is(td,th):nth-child(${String(i + 1)})`
                        + '{ position: sticky; left:0; z-index:10; }';
                    stick = i;
                } else {
                    styleEl.textContent = '';
                    stick = null;
                }
            })
        );
}
