import { CLIENT_ID } from "../shared/client-ids.js";
import { dbLoadedEvent, DbLoadedEvent } from "./db-loaded-event.js";
import { log } from "./logger.js";
import { FalseModal } from "./ui/components/mixin-elements.js";
import { getElementByIdAs } from "./utilities/get-validated-element.js";

const {
    databaseOperationsFieldsetId,
    loadDBButtonId, loadDBFormModalId,
    selectorOptionsId, containerId, containerTitleId,
} = CLIENT_ID;

// DB-LOADER ================================================================
const load = getElementByIdAs(HTMLButtonElement, loadDBButtonId);
const selector = getElementByIdAs(HTMLSelectElement, selectorOptionsId);
const container = getElementByIdAs(HTMLElement, containerId);
const title = getElementByIdAs(HTMLHeadingElement, containerTitleId);
const loadFormModal = getElementByIdAs(FalseModal, loadDBFormModalId);
const operationsFieldset = getElementByIdAs(HTMLFieldSetElement, databaseOperationsFieldsetId);
/**
 * Registers the data from the inputs within all the rows
 * filter only for rows that have inputs
 * throw if no storeId type or inv are present
 */
function snapshotOriginals() {
    /* TBD */
    container.querySelectorAll(':scope td > *');
}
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
export function run(){
load.addEventListener('click', async () => {
    const [kind, id] = selector.value.split(':');
    const url = kind === 'db' ? `/db/${id}/records` : `/db/views/${id}`;
    log(`fetching ${url}`);
    const res = await fetch(url);

    if (!res.ok) {
        const m = await res.text();
        alert(res.status + m);
        return;
    }
    title.textContent = id ?? '';
    container.innerHTML = await res.text();
    log(`fetched ${url} successfully`);
    loadFormModal.close().then(
        // enable operations on DB 
        // once a database has been loaded
        () => operationsFieldset.disabled = false
    );
    snapshotOriginals();
    stickifyTableHeaders();
    document.dispatchEvent(new DbLoadedEvent(dbLoadedEvent, { loaded: id!}))
});
}