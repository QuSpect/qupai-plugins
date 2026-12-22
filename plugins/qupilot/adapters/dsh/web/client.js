window.__ModuleLoader__.load({
  id: '@quspect/qupilot',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    /* quspect:figures */
    /* qupilot:account */
    const device = 'https://qupai.quspect.com/device'
    const enter = 'https://qupai.quspect.com/sso/enter?ticket='
    const request = device + '?request='
    // Authorize sends the browser back to the computer it runs on. Only there is DSH to be found.
    const local = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)
    const opens = url => !!url && (url.startsWith(enter) || (local && url.startsWith(request)))
    const copy = {
      zh: {
        open: 'QuPilot · QuPai 账号', close: '关闭', signIn: '登录 QuPai', sso: name => name ? '使用 ' + name + ' 账号登录' : '使用 SSO 登录',
        pageTitle: '在 QuPai 授权', pageHint: '在打开的 QuPai 页面点“授权”，完成后会自动连接。', pageOpen: '打开授权页 ↗', useCode: '改用授权码', ssoMethod: 'SSO',
        pageClosed: '授权窗口已关闭，还没有连接。如需连接，请重新登录。',
        ssoFail: 'SSO 登录暂时不可用，请稍后重试，或联系平台管理员。', useCLI: '复用 CLI 登录',
        title: '连接 QuPai 账号', sub: 'QuSpect 在本机运行，不需要登录。登录后可用 QuPai 查看芯片误差的影响、准备真机任务，或在本机无法计算时使用线上工具。',
        approved: '已连接', code: '在 QuPai 授权', instructions: '打开授权页，输入下方短码，核对应用名称为 QuPilot for DSH 后确认。',
        verify: '打开 QuPai 授权页 ↗', waiting: '正在等待浏览器授权…', retry: '重试', check: '刷新状态',
        checking: '正在检查连接…', cancel: '取消授权', disconnect: '断开连接', account: 'QuPai 账号',
        logout: '已断开本机连接。可在 QuPai 账号设置中撤销密钥，CLI 登录不受影响。',
        device: '浏览器授权', method: '登录方式', expiry: '授权到期日', tools: ' 个可用工具',
        envKey: '环境变量 QUPAI_API_KEY', envNote: '由 QUPAI_API_KEY 连接。取消该变量并重启后断开。',
        fail: '暂时无法连接 QuPai', failureHint: '请检查网络和 QuPai 登录状态，然后重试。',
        expired: '授权已过期或已被撤销，请重新登录。', denied: '未获得授权，请检查 QuPai 账号权限后重试。',
        ask: '可以这样问', askSignedOut: '登录后可以这样问',
        noCLI: '没有找到匹配的 QuPai CLI 登录，请使用浏览器登录。', switched: 'CLI 账号已更换，请重新连接。',
        busy: '请求过于频繁，请稍后再试。', credit: '当前操作需要可用的 QuPai 额度。',
      },
      en: {
        open: 'QuPilot · QuPai account', close: 'Close', signIn: 'Sign in to QuPai', sso: name => name ? 'Sign in with ' + name : 'Sign in with SSO',
        pageTitle: 'Authorize in QuPai', pageHint: 'Press Authorize on the QuPai page. QuPilot then connects by itself.', pageOpen: 'Open the page ↗', useCode: 'Use a code instead', ssoMethod: 'SSO',
        pageClosed: 'The QuPai window was closed and QuPilot is not connected. Sign in again to connect.',
        ssoFail: 'SSO is unavailable. Try again later, or contact the platform administrator.', useCLI: 'Use QuPai CLI',
        title: 'Connect your QuPai account', sub: 'QuSpect runs on this machine without a sign-in. Sign in to see what a chip’s errors do, prepare a run on real hardware, or calculate on QuPai when this machine cannot.',
        approved: 'Connected', code: 'Approve in QuPai', instructions: 'Enter this code on QuPai. Confirm that the app is QuPilot for DSH before approving.',
        verify: 'Open QuPai ↗', waiting: 'Waiting for browser approval…', retry: 'Retry', check: 'Refresh',
        checking: 'Checking connection…', cancel: 'Cancel sign-in', disconnect: 'Disconnect', account: 'QuPai account',
        logout: 'Disconnected from DSH. Revoke the key in QuPai settings if needed. The CLI sign-in is unchanged.',
        device: 'Browser', method: 'Sign-in method', expiry: 'Access expires', tools: ' tools available',
        envKey: 'QUPAI_API_KEY', envNote: 'Connected by QUPAI_API_KEY. Unset it and restart to disconnect.',
        fail: 'QuPai connection unavailable', failureHint: 'Check the network and your QuPai sign-in, then try again.',
        expired: 'This authorization expired or was revoked. Sign in again.', denied: 'Check the access granted to your QuPai account and try again.',
        ask: 'Try asking', askSignedOut: 'Sign in, then ask',
        noCLI: 'No matching QuPai CLI sign-in was found. Sign in through your browser.', switched: 'The CLI account changed. Reconnect to continue.',
        busy: 'Too many requests. Try again later.', credit: 'This operation requires QuPai credit.',
      },
    }
    const errorLabel = (c, message = '') => {
      if (/^SSO /.test(message)) return c.ssoFail
      if (/expired|revoked/i.test(message)) return c.expired
      if (/denied|403/i.test(message)) return c.denied
      if (/No QuPai CLI/i.test(message)) return c.noCLI
      if (/sign-in changed/i.test(message)) return c.switched
      if (/rate limit|429/i.test(message)) return c.busy
      if (/credit|402/i.test(message)) return c.credit
      return c.failureHint
    }
    return {
      inject: ['slots', 'uiConversation'],
      apply(ctx) {
        registerFigures(ctx, React, figureStyles)
        function Account({ sessionId, inputActions }) {
          const zh = (document.documentElement.lang || navigator.language).startsWith('zh')
          const c = zh ? copy.zh : copy.en
          const dialog = React.useRef()
          const asking = React.useRef()
          const confirmation = React.useRef()
          const [busy, setBusy] = React.useState(false)
          const [view, setView] = React.useState(null)
          const reset = React.useCallback(() => {
            asking.current?.abort()
            setView(null)
            setBusy(false)
          }, [])
          const run = React.useCallback(async (action, quiet = false) => {
            asking.current?.abort()
            const op = new AbortController()
            asking.current = op
            if (!quiet) setBusy(true)
            try {
              const response = await fetch('api/qupilot/account', {
                method: 'POST', credentials: 'same-origin', mode: 'same-origin', redirect: 'error', cache: 'no-store',
                headers: { 'X-QuPilot-Action': action },
                signal: AbortSignal.any([op.signal, AbortSignal.timeout(30000)]),
              })
              if (!response.ok) throw new Error()
              const data = await response.json()
              if (!op.signal.aborted) setView(data)
              return op.signal.aborted ? undefined : data
            } catch {
              if (!op.signal.aborted) setView({ state: 'error' })
            } finally { if (!op.signal.aborted) setBusy(false) }
          }, [])
          // The window opens with the click, before the ticket is there: a browser
          // blocks one that opens later. Blocked anyway, the panel keeps a link.
          const signIn = React.useCallback(async action => {
            const page = window.open('', '_blank', 'popup,width=520,height=720')
            if (page) page.opener = null
            confirmation.current = undefined
            // An earlier attempt may still wait for a window that was closed.
            if (view?.state === 'pending') await run('cancel')
            const data = await run(action)
            if (!page) return
            confirmation.current = page
            if (opens(data?.url)) page.location.replace(data.url)
            else page.close()
          }, [run, view])
          const open = React.useCallback(() => {
            if (!dialog.current) return
            if (!dialog.current.open) dialog.current.showModal()
            void run('status')
          }, [run])
          React.useEffect(() => {
            const off = ctx.on('command/executed', (id, name) => {
              if (id === sessionId && name === 'qupilot') open()
            })
            return () => { asking.current?.abort(); off() }
          }, [sessionId, open])
          React.useEffect(() => {
            if (view?.state !== 'pending' || busy) return
            const timer = setTimeout(() => { if (dialog.current?.open) void run('status', true) }, 1600)
            return () => clearTimeout(timer)
          }, [view, busy, run])
          const mark = size => h('img', { src: orbit, alt: '', width: size, height: size })
          const button = (text, action, cls = '') => h('button', {
            type: 'button', disabled: busy, className: cls,
            onClick: async () => { if (closed) await run('cancel'); return run(action) },
          }, text)
          const row = (label, value) => h('div', null, h('dt', null, label), h('dd', null, value))
          const linked = view?.state === 'connected'
          const error = view?.state === 'error'
          const grant = view?.member
          // Closed without an answer: offer the sign-in again. The attempt itself goes on until
          // it ends or a new one starts, since a browser can also report an open window as closed
          // (Cross-Origin-Opener-Policy) and the approval may still come.
          const closed = view?.state === 'pending' && opens(view.url) && !!confirmation.current?.closed
          const onPage = opens(view?.url)
          let content
          if (!view) {
            content = h('p', { role: 'status' }, c.checking)
          } else if (linked) {
            content = h(React.Fragment, null,
              h('div', { className: 'qp-heading' }, h('strong', null, grant?.displayName || c.account),
                h('span', { className: 'qp-linked', role: 'status' }, c.approved)),
              h('dl', null,
                row(c.method, grant?.via === 'cli' ? 'QuPai CLI' : grant?.via === 'sso' ? c.ssoMethod : grant?.via === 'env' ? c.envKey : c.device),
                row('QuSpect MCP', view.tools + c.tools),
                grant?.expiresAt && row(c.expiry, new Date(grant.expiresAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US'))),
              grant?.via === 'env' && h('p', { role: 'note' }, c.envNote),
              h('div', { className: 'qp-actions' }, button(c.check, 'status'),
                grant?.via !== 'env' && button(c.disconnect, 'logout', 'qp-clear')))
          } else if (view.state === 'pending' && !closed) {
            content = h(React.Fragment, null,
              h('strong', null, onPage ? c.pageTitle : c.code),
              onPage && h('p', null, c.pageHint),
              !onPage && view.code && h('p', null, c.instructions),
              !onPage && view.code && h('div', { className: 'qp-code' }, view.code),
              h('p', { role: 'status' }, c.waiting),
              h('div', { className: 'qp-actions' },
                onPage && h('a', { className: 'qp-primary', href: view.url, target: '_blank', rel: 'noopener noreferrer' }, c.pageOpen),
                // A sign-in already authorized on the page takes no code: another one starts.
                onPage && view.code && h('button', { type: 'button', disabled: busy, onClick: async () => { await run('cancel'); return run('login code') } }, c.useCode),
                !onPage && view.code && h('a', { className: 'qp-primary', href: device, target: '_blank', rel: 'noopener noreferrer' }, c.verify),
                button(c.cancel, 'cancel')))
          } else {
            content = h(React.Fragment, null,
              h('strong', null, error ? c.fail : c.title),
              h('p', { role: error ? 'alert' : 'status' },
                error ? errorLabel(c, view.message) : closed ? c.pageClosed : view.state === 'disconnected' ? c.logout : c.sub),
              h('div', { className: 'qp-actions' },
                view.sso && h('button', { type: 'button', disabled: busy, className: 'qp-primary', onClick: () => signIn('login sso') }, c.sso(view.sso.name)),
                local ? h('button', { type: 'button', disabled: busy, className: view.sso ? '' : 'qp-primary', onClick: () => signIn('login') }, c.signIn)
                  : button(c.signIn, 'login', view.sso ? '' : 'qp-primary'), !view.sso && button(c.useCLI, 'login cli'),
                error && button(c.retry, 'status'), error && button(c.disconnect, 'logout', 'qp-clear')))
          }
          // Signed in, a question goes to the composer, beside what is already written there. Nothing is sent.
          const ask = text => { if (inputActions.insertText(text, inputActions.captureInsertion())) dialog.current.close() }
          const asks = view && view.state !== 'pending' && !error && h('div', { className: 'qp-asks' },
            h('span', null, linked ? c.ask : c.askSignedOut),
            questions.map(item => {
              const text = zh ? item.zh : item.en
              const parts = [text, h('small', { key: 'why' }, zh ? item.why.zh : item.why.en)]
              return linked && inputActions?.insertText ? h('button', { key: text, type: 'button', onClick: () => ask(text) }, ...parts) : h('p', { key: text }, ...parts)
            }))
          return h(React.Fragment, null,
            h('style', null, accountStyles),
            h('button', { className: 'qp-launch', type: 'button', title: c.open, 'aria-label': c.open, onClick: open }, mark(17), 'QuPilot'),
            h('dialog', { ref: dialog, onClose: reset, className: 'qp-account', 'aria-label': c.open, 'aria-busy': busy },
              h('div', { className: 'qp-head' }, mark(24), 'QuPilot',
                h('button', { 'aria-label': c.close, className: 'qp-close', type: 'button', onClick: () => dialog.current.close() }, '×')),
              content, asks))
        }
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left', id: 'qupilot-account', order: 5,
        }, Account))
      },
    }
  },
})
