import {dotnet} from './_framework/dotnet.js'
import {audio} from './audio.js'

const game = document.getElementById('game')
game.addEventListener('contextmenu', event => event.preventDefault())

const runtime = await dotnet.create()
runtime.setModuleImports('game', {
    audio,
    watchActivity(notify) {
        document.getElementById('loading').remove()
        const update = () => notify(!document.hidden && document.hasFocus())
        document.addEventListener('visibilitychange', update)
        window.addEventListener('focus', update)
        window.addEventListener('blur', update)
        update()
    },
    supportsFullscreen: () => document.fullscreenEnabled === true,
    toggleFullscreen() {
        if (document.fullscreenElement)
            document.exitFullscreen()
        else
            document.documentElement.requestFullscreen()
    }
})
await runtime.runMain(runtime.getConfig().mainAssemblyName, [])
