import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { fetchBestTime, submitTime } from '../bestTime.js'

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
        bestTime: null, // Shared by all players, in milliseconds
        isNewBest: false,

        loadBestTime: async () =>
        {
            try
            {
                set({ bestTime: await fetchBestTime() })
            }
            catch(error)
            {
                console.warn(error)
            }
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
                        isNewBest: false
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

        end: async () =>
        {
            if(get().phase !== 'playing')
                return

            const endTime = Date.now()
            const time = endTime - get().startTime
            const previousBest = get().bestTime
            set({ phase: 'ended', endTime })

            try
            {
                const bestTime = await submitTime(time)
                const isSameRun = get().phase === 'ended' && get().endTime === endTime

                set({
                    bestTime,
                    isNewBest: isSameRun && bestTime === time && bestTime !== previousBest
                })
            }
            catch(error)
            {
                console.warn(error)
            }
        },
    }
}))