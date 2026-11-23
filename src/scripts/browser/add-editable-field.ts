import { ADD_EDITABLE_INPUT_NAME } from "../shared/add-editable-field-form-names.js";
import { CLIENT_ID } from "../shared/client-ids.js";
import { DATA_ATTR } from "../shared/data-attributes.js";
import { requestJob } from "./request-job.js";
import { log } from "./logger.js";
import { FalseModal } from "./ui/components/mixin-elements.js";
import { getElementByIdAs, getQuerySelectedAs } from "./utilities/get-validated-element.js";
import { dbLoadedEvent, type DbLoadedEvent } from "./db-loaded-event.js";

// EDITABLE-FIELD HANDLER =====================================================
const { addEditableFieldFormId, addEditableFieldButtonId, cancelAddEditableFieldButtonId, addEditableFieldConfirmModalId, openAddEditableFieldFormButtonId } = CLIENT_ID;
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

// Initially off
addEditableFieldButton.disabled = true;

let currentlyLoadedDB = '';
document.addEventListener(dbLoadedEvent, (e) => {
    currentlyLoadedDB = e.loaded;
})

type InputLike = HTMLElement & { value: string | string[]; disabled: boolean; };
function _isInputLike(el: Element): el is InputLike {
    return 'value' in el
        && (typeof el.value === 'string' || Array.isArray(el.value))
        && 'disabled' in el && typeof el.disabled === 'boolean'
        && el instanceof HTMLElement;
}
// Cannot request all extend HTMLInput because of custom element
const TokenizedInputs = AddEditableForm.querySelectorAll(`:scope [${editableTypeTokenList}]`);
const TokenMap = new Map<string, { input: InputLike; li: HTMLLIElement; }[]>();
TokenizedInputs.forEach(c => {

    if (!_isInputLike(c))
        throw new Error();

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
TypeSelector.addEventListener('change', () => concileTypeConfigs(TypeSelector.value));
concileTypeConfigs(TypeSelector.value);
// Form submission

export function lun() {

    AddEditableForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            if (e.submitter === CheckPreviewBtn) {
                AddEditableForm.setAttribute('aria-busy', 'true');
                const data = new FormData(AddEditableForm);
                const query = new URLSearchParams(data as any).toString();

                const msg = await requestJob<any>(`/edb/${currentlyLoadedDB}/preview/?${query}`, { method: 'POST' });

                AddEditableForm.removeAttribute('aria-busy');

                if (!msg.success) {
                    if (msg.error.name = 'DuplicateKeyError')
                        LabelInput.setAttribute('aria-invalid', 'true');
                    LabelInput.setCustomValidity(msg.error.message);
                    LabelInput.reportValidity();
                    LabelInput.addEventListener('input', () => {
                        LabelInput.removeAttribute('aria-invalid');
                        LabelInput.setCustomValidity('');
                    }, { once: true });
                    /* showFieldError */ //log('[Error]: ' + msg.error.message);
                    return;
                } else {
                    confirmModal.show();
                }

                //log(JSON.stringify(msg.data));

            } else {
                log('submitted');

            }
        } catch (err) {
            log('[Error]: ' + (err as Error).message);
        }
    });
}