import type { ServerMessage } from "../../shared/server-message.js";

// JOB ===========================================================

export async function requestJob<T>(at: string, { method = 'GET' } = {}) {
    const jobRequest = await fetch(at, { method });
    if (!jobRequest.ok) throw new Error(await jobRequest.text() || `request failed (${jobRequest.status})`);

    const jobId = await jobRequest.text();

    const b = await fetch(`/job/${jobId}`, { method: 'POST' });
    if (!b.ok) throw new Error(await b.text());

    const msg: ServerMessage<T> = await b.json();
    return msg;
}
