

// addEditableField<E extends editableType>(label: string, type: E, defVal: any, config: editableConfig<E>) {

import { CUSTOM_TAGS } from "../../shared/client-custom-elements-tags.js";
import { CLIENT_ID } from "../../shared/client-ids.js";
import editableTypes from "../../shared/editable-type-config.js";
import { DATA_ATTR } from "../../shared/data-attributes.js";
import type { editableType } from "../../shared/editable-type-config.js";
import { IllegalArgumentError } from "../../../errors/common-errors.mjs";
import { ADD_EDITABLE_INPUT_NAME } from "../../shared/add-editable-field-form-names.js";

const { editableLabelInputId, editableTypeSelectId } = CLIENT_ID;
const { editableTypeTokenList, editableTypeTokenGiver, editableConfigName } = DATA_ATTR;
const { typeInput, labelInput, configInput, initValueInput } = ADD_EDITABLE_INPUT_NAME;
const { dynamicSelector } = CUSTOM_TAGS; //client must init custom element

// BUILDERS ===================================
interface InputTagOptions {
    /** Contenuto interno del tag; ignorato se `soloTag` è true. */
    content?: string;
    soloTag?: boolean;
    alternateTag?: keyof HTMLElementTagNameMap;
    /** Attributi aggiuntivi come coppie [chiave, valore]. */
    attributes?: [key: string, val?: string][];
}

function input(
    name: (typeof ADD_EDITABLE_INPUT_NAME)[keyof typeof ADD_EDITABLE_INPUT_NAME],
    { alternateTag, soloTag = true, content = '', attributes = [] }: InputTagOptions = {},
) {
    const tagName = alternateTag ?? 'input';

    const attrs: [key: string, val?: string][] = [['name', name]];

    attrs.push(...attributes);

    const attrString = attrs.map(([key, val]) => val ? `${key}="${val}"` : key).join(' ');

    return soloTag
        ? `<${tagName} ${attrString}/>`
        : `<${tagName} ${attrString}>${content}</${tagName}>`;
}

function tokenList(
    ...acceptedTypes: editableType[]
): [typeof editableTypeTokenList, string] {
    if (acceptedTypes.length < 1) throw new IllegalArgumentError('');
    return [editableTypeTokenList, acceptedTypes.join(' ')]
}

function label(input: string, labelText: string) {
    const hasTag = /(?:\<|\>)/g;
    if (hasTag.test(labelText))
        throw new IllegalArgumentError(`Label text cannot contain unescaped html tags: "${labelText}"`);
    return `<label>${labelText}: ${input}</label>`;
}

function li(t: string, ...attr: [key: string, val: string][]) {
    const a = attr.map(([key, val]) => `${key}="${val}"`).join(' ');
    return `<li ${a}>${t}</li>`
}

// INPUTS BUILDING ===================================================

/** **1**: Arbitrary label for the new editable field */
const labelFormEl = li(label(
    input(labelInput, {
        attributes: [
            ['type', 'text'],
            ['required'],
            ['id', editableLabelInputId]
        ]
    }),
    'Give a label to the field'
));

const edbOptions = editableTypes.map(t => `<option value="${t}">${t}</option>`).join('');
/** **2**: Allows to pick one of the available types for editable fields */
const typeSelectFormEl = li(label(input(typeInput, {
    alternateTag: 'select',
    soloTag: false,
    content: edbOptions,
    attributes: [
        ['id', editableTypeSelectId],
        ['required'],
        [editableTypeTokenGiver]
    ]
}), 'Select a type for the field'));

/** **3**: Available configuration options (each restricted to some editable types) */
/** **3.1**: Allows to pick a list of options to restrict the value */
const configOptionsFormEl = li(label(
    input(`${configInput}_options[]` as any, {
        alternateTag: dynamicSelector as any, // client will define it
        soloTag: false,
        attributes: [
            tokenList('checklist', 'list'),
            ['required'],
            [editableConfigName, 'options']
        ]
    }),
    'Input a list of options'
));

/** **3.2**: Allows to pick a minimum to restrict the value */
const configMinFormEl = li(label(
    input(`${configInput}_min` as any, {
        attributes: [
            tokenList('value'),
            ['type', 'number'],
            [editableConfigName, 'min'],
            ['required']
        ]
    }),
    'Input minimum value'
));
/** **3.3**: Allows to pick a maximum to restrict the value */
const configMaxFormEl = li(label(
    input(`${configInput}_max` as any, {
        attributes: [
            tokenList('value'),
            ['type', 'number'],
            [editableConfigName, 'max'],
            ['required']
        ]
    }),
    'Input maximum value'));

/** **3.4**: Allows to pick a minimum integer to restrict the value */
const configMinIntFormEl = li(label(
    input(`${configInput}_min` as any, {
        attributes: [
            tokenList('int'),
            ['type', 'number'],
            ['step', '1'],
            ['required'],
            [editableConfigName, 'min']
        ]
    }),
    'Input minimum value'));
/** **3.5**: Allows to pick a maximum integer to restrict the value */
const configMaxIntFormEl = li(label(
    input(`${configInput}_max` as any, {
        attributes: [
            tokenList('int'),
            ['type', 'number'],
            ['step', '1'],
            [editableConfigName, 'max'],
            ['required']
        ]
    }),
    'Input maximum value'));

const MSG_DEF_VAL = 'Give a default value to the field (insert value as text the same way the element would return it)';
/** **4**: Allows to give a default value to non-initialized editable fields  */
const initValueTextFormEl = li(label(
    input(initValueInput, {
        attributes: [
            tokenList('line', 'paragraph', 'list'),
            ['type', 'text'],
            ['required']
        ]
    }), MSG_DEF_VAL));
const initValueNumFormEl = li(label(
    input(initValueInput, {
        attributes: [
            tokenList('int', 'value'),
            ['type', 'number'],
            ['required']
        ]
    }), MSG_DEF_VAL));
const initValueCheckFormEl = li(label(
    input(initValueInput, {
        alternateTag: 'select',
        soloTag: false,
        attributes: [
            tokenList('check'),
            ['required']
        ],
        content: ['true','false'].map(t=>`<option value="${t}">${t}</option>`).join('')
    }), MSG_DEF_VAL));
const initValueUrlFormEl = li(label(
    input(initValueInput, {
        attributes: [
            tokenList('url'),
            ['type', 'url'],
            ['required']
        ]
    }), MSG_DEF_VAL));
const initValueCListFormEl = li(label(
    input(initValueInput + '[]' as any, {
        alternateTag: dynamicSelector as any,
        soloTag: false,
        attributes: [
            tokenList('checklist'),
            ['required']
        ]
    }), MSG_DEF_VAL));

// RESULT ============
export const AddEditableFieldForm = '<ul>'
    /** Arbitrary label for the new editable field
    */ + labelFormEl
    + typeSelectFormEl
    + (
        configOptionsFormEl
        + configMinFormEl
        + configMaxFormEl
        + configMinIntFormEl
        + configMaxIntFormEl
    )
    + (
        initValueTextFormEl
        + initValueNumFormEl
        + initValueCheckFormEl
        + initValueUrlFormEl
        + initValueCListFormEl
    )
    + '</ul>';
