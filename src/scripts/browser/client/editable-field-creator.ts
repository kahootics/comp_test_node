import { ADD_EDITABLE_INPUT_NAME } from "../../shared/add-editable-field-form-names.js";
import { CLIENT_ID } from "../../shared/client-ids.js";
import { DATA_ATTR } from "../../shared/data-attributes.js";
import { requestJob } from "./request-job.js";
import { log } from "./logger.js";
import { FalseModal } from "../ui/components/mixin-elements.js";
import { getElementByIdAs, getQuerySelectedAs } from "../utilities/get-validated-element.js";
import { dbLoadedEvent } from "./events/db-loaded-event.js";
import type { editableEntry } from "../../shared/editable-type-config.js";
import { IllegalStateError } from "custom-errors";
import { DbLoadRequestEvent, dbLoadRequestEvent, type DbLoaderShape } from "./events/db-load-request.js";

// EDITABLE-FIELD HANDLER =====================================================
const { addEditableFieldFormId, addEditableFieldConfirmMessage, addEditableFieldButtonId, cancelAddEditableFieldButtonId, addEditableFieldConfirmModalId, openAddEditableFieldFormButtonId } = CLIENT_ID;
const { editableTypeTokenGiver /* useless */, editableTypeTokenList, editableConfigName } = DATA_ATTR;
const {
    typeInput: typeName, labelInput: labelName
} = ADD_EDITABLE_INPUT_NAME;

const addEditableFieldButton = getElementByIdAs(HTMLButtonElement, openAddEditableFieldFormButtonId);
const AddEditableForm = getElementByIdAs(HTMLFormElement, addEditableFieldFormId);
const CheckPreviewBtn = getElementByIdAs(HTMLButtonElement, addEditableFieldButtonId);
//const Cancel = getElementByIdAs(HTMLButtonElement, cancelAddEditableFieldButtonId);
const confirmModal = getElementByIdAs(FalseModal, addEditableFieldConfirmModalId);
const LabelInput = getQuerySelectedAs(HTMLInputElement, `:scope [name=${labelName}]`, AddEditableForm);
const TypeSelector = getQuerySelectedAs(HTMLSelectElement, `:scope [name=${typeName}][${editableTypeTokenGiver}]`, AddEditableForm);
const confirmTextBox = getElementByIdAs(HTMLElement, addEditableFieldConfirmMessage);

// Initially off
addEditableFieldButton.disabled = true;
let currentlyLoaded: DbLoaderShape | null = null;
document.addEventListener(dbLoadedEvent, (e) => {
    addEditableFieldButton.disabled = false;
    currentlyLoaded = e.loaded;
});

interface FormControlLike extends HTMLElement {
    value: string | string[];
    disabled: boolean;
    setCustomValidity(message: string): void;
    checkValidity(): boolean;
    reportValidity(): boolean;
}

function isFormControlLike(
    value: unknown
): value is FormControlLike {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const obj = value as Record<string, unknown>;

    return (
        (typeof obj.value === 'string' || Array.isArray(obj.value)) &&
        typeof obj.disabled === 'boolean' &&
        typeof obj.setCustomValidity === "function" &&
        typeof obj.checkValidity === "function" &&
        typeof obj.reportValidity === "function"
    );
}

// Cannot request all extend HTMLInput because of custom element
const TokenizedInputs = AddEditableForm.querySelectorAll(`:scope [${editableTypeTokenList}]`);
const TokenMap = new Map<string, { input: FormControlLike; li: HTMLLIElement; }[]>();

TokenizedInputs.forEach(c => {

    if (!isFormControlLike(c)){
        console.log(c)
        throw new Error();}

    const tokens = c.getAttribute(editableTypeTokenList)?.split(' ');
    if (!tokens || tokens.length < 1)
        throw new Error();

    const li = c.closest('li');
    if (!li) throw new Error();

    tokens.forEach(t => {
        const tokenized = TokenMap.get(t) ?? [];
        tokenized.push({ input: c, li });
        TokenMap.set(t, tokenized);
    });
});


// listen to token:
function _disableAllTokenized() {
    for (const [, tokenized] of TokenMap.entries())
        for (const { input, li } of tokenized) {
            input.disabled = true;
            li.hidden = true;
        }
}
function concileTypeConfigs(token: string) {
    const disclose = TokenMap.get(token);
    _disableAllTokenized();
    if (disclose) {
        for (const { input, li } of disclose) {
            input.disabled = false;
            li.hidden = false;
        }
    }
}

const defaultTypeValue =TypeSelector.value;
TypeSelector.addEventListener('change', () => concileTypeConfigs(TypeSelector.value));
AddEditableForm.addEventListener('reset', () => concileTypeConfigs(defaultTypeValue));
concileTypeConfigs(defaultTypeValue);
// Form submission

async function postFormData(operation: 'preview' | 'commit') {
    if (!currentlyLoaded)
        throw new Error('a database must exist')
    AddEditableForm.setAttribute('aria-busy', 'true');
    const data = new FormData(AddEditableForm);
    const query = new URLSearchParams(data as any).toString();
    const loader = currentlyLoaded;

    const msg = await requestJob<editableEntry>(`/edb/${loader.dbType}/${operation}/?${query}`, { method: 'POST' });

    AddEditableForm.removeAttribute('aria-busy');
    return { msg, loader };
}

export function lun() {

    AddEditableForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {

            if (e.submitter === CheckPreviewBtn) {
                // Preview validation
            const { msg, loader } = await postFormData('preview');

                if (!msg.success) {
                    let invalidInput: FormControlLike;
                    if ('target' in msg.error && typeof msg.error.target === 'string') {
                        const target = msg.error.target.replaceAll(/\[(?:[0-9]+)\]/g, '[]');
                        const t = AddEditableForm.querySelector(`:scope :not([hidden]) [name="${target}"]:not([disabled])`);
                        if (isFormControlLike(t)) invalidInput = t;
                    }
                    invalidInput ??= LabelInput;

                    invalidInput.setAttribute('aria-invalid', 'true');
                    invalidInput.setCustomValidity(msg.error.message);
                    invalidInput.reportValidity();

                    // Retry preview after something changes
                    AddEditableForm.addEventListener('change', () => {
                        invalidInput.removeAttribute('aria-invalid');
                        invalidInput.setCustomValidity('');
                    }, { once: true });
                    return;
                } else {
                    confirmTextBox.textContent = `A new editable field "${msg.data.label}" of type ${msg.data.type} will be initialized for db ${loader.dbType} using ${msg.data.defVal} as default value:`
                    confirmModal.show(); // Next step is committing
                }
            } else {
            const { msg, loader } = await postFormData('commit');
                // Commit
                if (!msg.success) throw new IllegalStateError(`Previewed editable field failed to be created for database ${loader.dbType} due to server internal error`)
                AddEditableForm.reset();
                log(`A new ${msg.data.type}-type editable field "${msg.data.label}" was created for database ${loader.dbType}`);
                confirmModal.close().then(() => {
                    document.dispatchEvent(new DbLoadRequestEvent(dbLoadRequestEvent, loader))
                })
                /* !! Reload DB !! */
            }
        } catch (err) {
            log(`[${err instanceof Error ? err.name : 'Error'}]: ${(err as Error).message}`);
        }
    });
}