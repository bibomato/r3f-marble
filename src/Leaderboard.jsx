import { useState } from 'react'
import useGame from './stores/useGame'
import { cleanName, maxNameLength } from './leaderboard.js'

function NameForm()
{
    const savePlayerName = useGame((state) => state.savePlayerName)
    const [ name, setName ] = useState('')

    const submit = (event) =>
    {
        event.preventDefault()

        if(cleanName(name))
            savePlayerName(cleanName(name))
    }

    // Typing must not move or reset the ball, and a movement key still held from the run must not type
    const onKeyDown = (event) =>
    {
        event.stopPropagation()

        if(event.repeat && event.key.length === 1)
            event.preventDefault()
    }

    return <form className="nameForm" onSubmit={ submit }>
        <input
            autoFocus
            aria-label="Your name"
            placeholder="Your name"
            maxLength={ maxNameLength }
            value={ name }
            onChange={ (event) => setName(event.target.value) }
            onKeyDown={ onKeyDown }
        />
        <button type="submit">Save</button>
    </form>
}

export default function Leaderboard()
{
    const phase = useGame((state) => state.phase)
    const topPlayers = useGame((state) => state.topPlayers)
    const playerName = useGame((state) => state.playerName)
    const isEditingName = useGame((state) => state.isEditingName)
    const editPlayerName = useGame((state) => state.editPlayerName)

    const showForm = isEditingName || (phase === 'ended' && !playerName)

    return <div className="leaderboard">
        <div>Best times</div>
        { topPlayers.length > 0
            ? <ol>
                { topPlayers.map(({ name, ms }, index) =>
                    <li key={ name } className={ name === playerName ? 'you' : '' }>
                        <span>{ index + 1 }</span>
                        <span className="name">{ name }</span>
                        <span>{ (ms / 1000).toFixed(2) }</span>
                    </li>
                ) }
            </ol>
            : <div>--</div>
        }
        { showForm && <NameForm /> }
        { !showForm && playerName && <div className="player">
            Playing as { playerName } <button onClick={ editPlayerName }>Change</button>
        </div> }
    </div>
}
