import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

/**
 * Shadow map
 * The shadow camera is turned to line up with the track (see shadow-camera-up), so it can be
 * long and narrow and spend its pixels on the track instead of the empty space around it.
 */
const shadowMapSize = [ 1024, 2048 ]
const shadowAhead = 10.5
const shadowBehind = 4.5

// How far the light moves along the track for the shadow to shift by exactly one shadow map pixel.
// (4, 4, 1) is the light direction. Moving in whole pixels keeps the shadow edges from flickering.
const shadowStep = (shadowAhead + shadowBehind) / shadowMapSize[1] / Math.sqrt(32 / 33)

export default function Lights()
{

    const light = useRef()

    useFrame((state) => 
    {
        const targetZ = Math.round((state.camera.position.z - 4) / shadowStep) * shadowStep

        light.current.position.z = targetZ + 1
        light.current.target.position.z = targetZ
        light.current.target.updateMatrixWorld()
    })

    return <>
        <directionalLight
            ref={ light }
            castShadow
            position={ [ 4, 4, 1 ] }
            intensity={ 4.5 }
            shadow-mapSize={ shadowMapSize }
            shadow-camera-up={ [ 0, 0, - 1 ] }
            shadow-camera-near={ 1 }
            shadow-camera-far={ 10 }
            shadow-camera-top={ shadowAhead }
            shadow-camera-right={ 1.7 }
            shadow-camera-bottom={ - shadowBehind }
            shadow-camera-left={ - 2.9 }
        />
        <ambientLight intensity={ 1.5 } />
    </>
}
