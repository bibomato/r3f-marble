/**
 * Each player's best time, kept in Firestore as players/{name}.
 * The rules in firestore.rules only accept a time that beats the player's saved one.
 */
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID
const host = import.meta.env.VITE_FIRESTORE_HOST || 'https://firestore.googleapis.com'
const documents = `${host}/v1/projects/${projectId}/databases/(default)/documents`

export const maxNameLength = 12

// Keeps letters, numbers, spaces, - and _, which is what the rules accept
export function cleanName(name)
{
    return name
        .normalize('NFC')
        .toUpperCase()
        .replace(/[^\p{L}\p{N} _-]/gu, '')
        .replace(/^[ _-]+/, '')
        .slice(0, maxNameLength)
        .trim()
}

// Resolves to the fastest players, as [ { name, ms } ]
export async function fetchTopPlayers()
{
    const response = await fetch(`${documents}:runQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            structuredQuery: {
                from: [ { collectionId: 'players' } ],
                orderBy: [ { field: { fieldPath: 'ms' } } ],
                limit: 5
            }
        })
    })

    if(!response.ok)
        throw new Error(`Could not load the best times (${response.status})`)

    const results = await response.json()

    return results
        .filter((result) => result.document)
        .map(({ document }) => ({
            name: decodeURIComponent(document.name.split('/').pop()),
            ms: Number(document.fields.ms.integerValue)
        }))
}

export async function submitTime(name, ms)
{
    const response = await fetch(`${documents}/players/${encodeURIComponent(name)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { ms: { integerValue: String(ms) } } })
    })

    // 403 is the normal answer when the player already has a faster time
    if(!response.ok && response.status !== 403)
        throw new Error(`Could not save the time (${response.status})`)
}
