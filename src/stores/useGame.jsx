import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { fetchTopPlayers, submitTime } from '../leaderboard.js'

const nameKey = 'playerName'

// Storage can be blocked, for example in a private window
const readName = () =>
{
    try { return localStorage.getItem(nameKey) || '' }
    catch { return '' }
}

const storeName = (name) =>
{
    try { localStorage.setItem(nameKey, name) }
    catch(error) { console.warn(error) }
}

export default create(subscribeWithSelector((set, get) =>
{
    return{
        blocksCount: 10,
        blocksSeed: 0,

        phase: 'ready',

        /**
         * Time
         */
        startTime: 0,
        endTime: 0,

        /**
         * Stats
         */
        falls: 0, // Since the last finish
        topPlayers: [], // Fastest players, as { name, ms }
        playerName: readName(),
        isEditingName: false,
        unsavedTime: null, // Finished without a name yet, in milliseconds

        loadTopPlayers: async () =>
        {
            try
            {
                set({ topPlayers: await fetchTopPlayers() })
            }
            catch(error)
            {
                console.warn(error)
            }
        },

        saveTime: async (time) =>
        {
            try
            {
                await submitTime(get().playerName, time)
            }
            catch(error)
            {
                console.warn(error)
            }

            await get().loadTopPlayers()
        },

        editPlayerName: () => set({ isEditingName: true }),

        savePlayerName: (playerName) =>
        {
            const time = get().unsavedTime
            storeName(playerName)
            set({ playerName, isEditingName: false, unsavedTime: null })

            if(time !== null)
                get().saveTime(time)
        },

        start: () =>
        {
            set((state) => 
            {
                if(state.phase === 'ready')
                {
                    return { phase: 'playing', startTime: Date.now() }
                }
                return {}
            })
        },

        restart: () =>
        {
            set((state) => 
            {
                if(state.phase === 'playing' || state.phase === 'ended')
                {
                    return {
                        phase: 'ready',
                        blocksSeed: Math.random(),
                        falls: state.phase === 'ended' ? 0 : state.falls,
                        isEditingName: false,
                        unsavedTime: null
                    }
                }
                return {}
            })
        },

        fall: () =>
        {
            if(get().phase === 'playing')
            {
                set((state) => ({ falls: state.falls + 1 }))
                get().restart()
            }
        },

        end: () =>
        {
            if(get().phase !== 'playing')
                return

            const endTime = Date.now()
            const time = endTime - get().startTime
            set({ phase: 'ended', endTime })

            if(get().playerName)
                get().saveTime(time)
            else
                set({ unsavedTime: time })
        },
    }
}))
