export type ServerError = { name: string; message: string; code?: string };

export type ServerMessage<R> =
    | { success: true; data: R }
    | { success: false; error: ServerError };

