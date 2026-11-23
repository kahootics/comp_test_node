import type { editableEntrySchema } from "./editable-type-config.js"

export const ADD_EDITABLE_INPUT_NAME = {
    labelInput: 'label',
    typeInput: 'type',
    configInput: 'config',
    initValueInput: 'defVal'
} satisfies {
    [k: string]: keyof typeof editableEntrySchema.shape
}