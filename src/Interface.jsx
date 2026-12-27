import { useKeyboardControls } from '@react-three/drei'
import useGame from './stores/useGame'
import { useEffect, useRef } from 'react'
import { addEffect } from '@react-three/fiber'

const formatTime = (ms) => ms === null ? '--' : (ms / 1000).toFixed(2)

export default function Interface()
{

    const time = useRef()

    useEffect(() => 
    {
        const unsubscribeEffect = addEffect(() => 
        {
            const state = useGame.getState()

            let elapsedTime = 0

            if(state.phase === 'playing')
            {
                elapsedTime = Date.now() - state.startTime
            }
            else if(state.phase === 'ended')
            {
                elapsedTime = state.endTime - state.startTime
            }

            elapsedTime /= 1000
            elapsedTime = elapsedTime.toFixed(2)

            if(time.current)
            {
                time.current.textContent = elapsedTime
            }
        })

        return () =>
        {
            unsubscribeEffect()
        }
    }, [])

    const restart = useGame((state) => state.restart)
    const phase = useGame((state) => state.phase)
    const falls = useGame((state) => state.falls)
    const bestTime = useGame((state) => state.bestTime)
    const isNewBest = useGame((state) => state.isNewBest)
    const loadBestTime = useGame((state) => state.loadBestTime)

    useEffect(() => 
    {
        loadBestTime()
    }, [])

    const forward = useKeyboardControls((state) => state.forward)
    const backward = useKeyboardControls((state) => state.backward)
    const leftward = useKeyboardControls((state) => state.leftward)
    const rightward = useKeyboardControls((state) => state.rightward)
    const jump = useKeyboardControls((state) => state.jump)
    const forceReset = useKeyboardControls((state) => state.forceReset)

    const controls = useKeyboardControls((state) => 
    {
        return state
    })

    return <div className="interface">

        {/* TIME */}
        <div ref={ time } className="time">0.00</div>

        {/* STATS */}
        { phase !== 'playing' && <div className="stats">
            <span>{ isNewBest ? 'New best time' : 'Best time' } { formatTime(bestTime) }</span>
            <span>Falls { falls }</span>
        </div> }

        {/* RESTART BUTTON */}
        { phase === 'ended' && <div className="restart" onClick={ restart }>Restart</div> }

        {/* RESET BUTTON */}
        <div className="reset">
            <div className="raw">
                <div className={ `key ${ forceReset ? 'active' : '' }` }>
                    <span className={ "keyText" }>R</span>
                </div>
                <span className="text">RESET</span>
            </div>
        </div>

        {/* MOVEMENT BUTTONS */}
        <div className="controls">
            <div className="raw">
                <div className={ `key ${ forward ? 'active' : '' }` }>
                    <span>W</span>
                </div>
            </div>
            <div className="raw">
                <div className={ `key ${ leftward ? 'active' : '' }` }>
                    <span>A</span>
                </div>
                <div className={ `key ${ backward ? 'active' : '' }` }>
                    <span>S</span>
                </div>
                <div className={ `key ${ rightward ? 'active' : '' }` }>
                    <span>D</span>
                </div>
            </div>
            <div className="raw">
                <div className={ `key large ${ jump ? 'active' : '' }` }>
                    <span>Space</span>
                </div>
            </div>
        </div>

    </div>
}