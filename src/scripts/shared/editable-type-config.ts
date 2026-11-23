import z from "zod";

const editableTypes = [
    'checklist',
    'list',
    'url',
    'paragraph',
    'line',
    'value',
    'int',
    'check'
] as const;

export default Object.freeze(editableTypes) as typeof editableTypes;

export const editableTypeSchema = z.enum(editableTypes);
export type editableType = z.infer<typeof editableTypeSchema>;

/**
 * Represents the schema of each descriptor (JSON-like)
 * while in the register.
 */
export const editableEntrySchema = z.object({
    label: z.string(),
    type: editableTypeSchema,
    config: z.record(z.string(), z.unknown()).default({}),
    defVal: z.any(),
    deprecated: z.boolean().optional()
});

export type editableEntry = z.infer<typeof editableEntrySchema>;
/**
 * Editable field descriptors' configurations interface.
 *
 * This interface serves as a type safety net for the rest of the related script.
 */
interface EditableTypeConfig {
    checklist: { options: string[]; };
    list: { options: string[]; };
    url: {};
    paragraph: {};
    line: {};
    value: { min: number; max: number; };
    int: { min: number; max: number; };
    check: {};
}

export type editableConfig<E extends editableType = editableType> = EditableTypeConfig[E];
