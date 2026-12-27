let context, sampleRate, fill, nextTime
let paused = false

// 在用户手势内打开设备。首个缓冲播放结束时，另一个仍在播放。
function activate() {
    if (paused)
        return
    if (!context) {
        context = new AudioContext()
        nextTime = context.currentTime
        fill()
        fill()
    }
    if (context.state !== 'running')
        context.resume()
}

export const audio = {
    open(rate, next) {
        sampleRate = rate
        fill = next
        window.addEventListener('pointerup', activate, true)
        window.addEventListener('keydown', activate, true)
    },
    write(data) {
        const samples = new Int16Array(data.slice().buffer)
        const buffer = context.createBuffer(2, samples.length / 2, sampleRate)
        const left = buffer.getChannelData(0)
        const right = buffer.getChannelData(1)
        for (let i = 0; i < buffer.length; i++) {
            left[i] = samples[i * 2] / 32768
            right[i] = samples[i * 2 + 1] / 32768
        }
        const node = context.createBufferSource()
        node.buffer = buffer
        node.connect(context.destination)
        node.onended = fill
        nextTime = Math.max(nextTime, context.currentTime)
        node.start(nextTime)
        nextTime += buffer.duration
    },
    suspend(value) {
        paused = value
        if (!context)
            return
        if (paused)
            context.suspend()
        else
            context.resume()
    },
    close() {
        window.removeEventListener('pointerup', activate, true)
        window.removeEventListener('keydown', activate, true)
        context?.close()
    }
}
