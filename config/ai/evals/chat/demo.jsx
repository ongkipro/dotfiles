import { useChat } from '@ai-sdk/react'
import { createChat } from '@shadcn/helpers/ai-sdk'
import { useState } from 'react'
import { createRoot } from 'react-dom/client'

function fixture() {
  const demo = createChat()
    .user('Show progress')
    .assistant(({ writer }) => {
      writer.text('Started')
      writer.sleep(1500)
      writer.text('Finished')
    })
  const other = createChat().user('Refresh orders').assistant(({ writer }) => {
    writer.text('Fetching')
    writer.sleep(2000)
    writer.text('Orders ready')
  })
  const failure = createChat().user('Load report').error('Report unavailable')
  const recovered = createChat().user('Load report').assistant('Report ready')
  // Retry uses the original user turn. Only the injected outcome changes.
  return {
    sendMessages(options) {
      const prompt = options.messages[0].parts[0].text
      const script = prompt === 'Show progress' ? demo
        : prompt === 'Refresh orders' ? other
        : options.trigger === 'regenerate-message' ? recovered : failure
      return script.transport({ delayMs: 0 }).sendMessages(options)
    },
  }
}

function Thread() {
  const [transport] = useState(fixture)
  const { status, messages, error, sendMessage, stop, regenerate } = useChat({ transport })
  return <>
    <p role="status">{status}</p>
    <div role="log">{messages.map(m =>
      <p key={m.id} data-role={m.role}>{m.parts.map(p => p.text).join(' ')}</p>
    )}</div>
    {['Show progress', 'Load report', 'Refresh orders'].map(text =>
      <button key={text} disabled={status !== 'ready' || messages.length > 0}
        onClick={() => sendMessage({ text })}>{text}</button>
    )}
    {status === 'streaming' && <button onClick={() => stop()}>Stop</button>}
    {error && <><p role="alert">{error.message}</p>
      <button onClick={() => regenerate()}>Retry</button></>}
  </>
}

function Demo() {
  const [thread, setThread] = useState(0)
  return <>
    <button onClick={() => setThread(n => n + 1)}>New thread</button>
    <Thread key={thread} />
  </>
}

createRoot(document.getElementById('app')).render(<Demo />)
