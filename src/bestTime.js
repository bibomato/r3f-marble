/**
 * Best time shared by every player, kept in one Firestore document.
 * The rules in firestore.rules only accept a time that beats the saved one.
 */
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID
const host = import.meta.env.VITE_FIRESTORE_HOST || 'https://firestore.googleapis.com'
const url = `${host}/v1/projects/${projectId}/databases/(default)/documents/bestTimes/main`

// Resolves to milliseconds, or null when nobody has finished yet
export async function fetchBestTime()
{
    if(!projectId)
        throw new Error('VITE_FIREBASE_PROJECT_ID is not set')

    const response = await fetch(url, { cache: 'no-store' })

    if(response.status === 404)
        return null

    if(!response.ok)
        throw new Error(`Could not load the best time (${response.status})`)

    const document = await response.json()
    return Number(document.fields.ms.integerValue)
}

// Saves the time if it is a new record, and resolves to the current best
export async function submitTime(ms)
{
    const best = await fetchBestTime()

    if(best !== null && best <= ms)
        return best

    const response = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { ms: { integerValue: String(ms) } } })
    })

    if(response.ok)
        return ms

    // Someone else may have saved a faster time in between
    return fetchBestTime()
}
