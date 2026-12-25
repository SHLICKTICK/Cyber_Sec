import { TERMINAL_FILESYSTEM } from '../data/LabData.js'

export function resolvePath(cwd, inputPath) {
  if (!inputPath || inputPath === '~') return '/home/analyst'
  let raw = inputPath
  if (raw.startsWith('~/')) {
    raw = '/home/analyst/' + raw.slice(2)
  } else if (!raw.startsWith('/')) {
    raw = cwd === '/' ? '/' + raw : cwd + '/' + raw
  }
  const parts = raw.split('/').filter(Boolean)
  const stack = []
  for (const part of parts) {
    if (part === '.') continue
    if (part === '..') stack.pop()
    else stack.push(part)
  }
  return '/' + stack.join('/')
}

export function executeTerminalCommand(rawCommand, cwd) {
  const trimmed = rawCommand.trim()
  if (!trimmed) return { output: '', nextCwd: cwd, clear: false }

  const tokens = trimmed.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || []
  const cleanTokens = tokens.map((t) => t.replace(/^["']|["']$/g, ''))
  const cmd = cleanTokens[0]
  const args = cleanTokens.slice(1)

  if (cmd === 'clear') {
    return { output: '', nextCwd: cwd, clear: true }
  }

  if (cmd === 'help') {
    return {
      nextCwd: cwd,
      output: `Available offline lab commands:
  pwd, ls [-la], cd <dir>, cat <file>, grep <term> <file>, find / -perm -4000
  whoami, id, uname -a, sudo -l, ip a, ss -tulnp, ps aux, env
  nmap [-sV] <target>, curl -I <url>
  file <path>, strings <path>, sha256sum <path>, echo <text>, clear`,
    }
  }

  if (cmd === 'pwd') return { output: cwd, nextCwd: cwd }
  if (cmd === 'whoami') return { output: 'analyst', nextCwd: cwd }
  if (cmd === 'id') {
    return {
      output: 'uid=1000(analyst) gid=1000(analyst) groups=1000(analyst),27(sudo-audit)',
      nextCwd: cwd,
    }
  }
  if (cmd === 'uname') {
    return {
      output: args.includes('-a')
        ? 'Linux fieldsec-lab01 6.1.0-28-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux'
        : 'Linux',
      nextCwd: cwd,
    }
  }
  if (cmd === 'env') {
    return {
      output: `USER=analyst\nHOME=/home/analyst\nSHELL=/bin/bash\nPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\nLANG=en_US.UTF-8`,
      nextCwd: cwd,
    }
  }
  if (cmd === 'echo') {
    return { output: args.join(' '), nextCwd: cwd }
  }

  if (cmd === 'cd') {
    const dest = resolvePath(cwd, args[0] || '~')
    const node = TERMINAL_FILESYSTEM[dest]
    if (!node) return { output: `cd: ${args[0]}: No such file or directory`, nextCwd: cwd }
    if (node.type !== 'dir') return { output: `cd: ${args[0]}: Not a directory`, nextCwd: cwd }
    return { output: '', nextCwd: dest }
  }

  if (cmd === 'ls') {
    const flagStr = args.filter((a) => a.startsWith('-')).join('')
    const showAll = flagStr.includes('a')
    const showLong = flagStr.includes('l')
    const targetArg = args.find((a) => !a.startsWith('-'))
    const targetPath = resolvePath(cwd, targetArg || cwd)
    const node = TERMINAL_FILESYSTEM[targetPath]
    if (!node) return { output: `ls: cannot access '${targetArg}': No such file or directory`, nextCwd: cwd }
    if (node.type === 'file') {
      return {
        output: showLong ? `${node.perms} 1 ${node.owner} ${node.group} ${targetPath}` : targetPath.split('/').pop(),
        nextCwd: cwd,
      }
    }
    const items = node.children.filter((name) => showAll || !name.startsWith('.'))
    if (showLong) {
      const entries = showAll ? ['.', '..', ...items] : items
      const lines = entries.map((name) => {
        if (name === '.' || name === '..') return `drwxr-xr-x 2 ${node.owner} ${node.group} 4096 Dec 25 08:00 ${name}`
        const full = targetPath === '/' ? '/' + name : targetPath + '/' + name
        const child = TERMINAL_FILESYSTEM[full]
        const size = child?.content ? child.content.length : 4096
        return `${child?.perms || '-rw-r--r--'} 1 ${child?.owner || 'root'} ${child?.group || 'root'} ${String(size).padStart(5)} Dec 25 08:15 ${name}`
      })
      return { output: lines.join('\n'), nextCwd: cwd }
    }
    return { output: items.join('  '), nextCwd: cwd }
  }

  if (cmd === 'cat') {
    if (!args[0]) return { output: 'cat: missing file operand', nextCwd: cwd }
    const path = resolvePath(cwd, args[0])
    const node = TERMINAL_FILESYSTEM[path]
    if (!node) return { output: `cat: ${args[0]}: No such file or directory`, nextCwd: cwd }
    if (node.type === 'dir') return { output: `cat: ${args[0]}: Is a directory`, nextCwd: cwd }
    return { output: node.content, nextCwd: cwd }
  }

  if (cmd === 'grep') {
    if (args.length < 2) return { output: 'Usage: grep <pattern> <file>', nextCwd: cwd }
    const caseInsensitive = args.includes('-i')
    const positional = args.filter((a) => !a.startsWith('-'))
    const pattern = positional[0]
    const filePath = resolvePath(cwd, positional[1])
    const node = TERMINAL_FILESYSTEM[filePath]
    if (!node || node.type !== 'file') return { output: `grep: ${positional[1]}: No such file`, nextCwd: cwd }
    const flags = caseInsensitive ? 'i' : ''
    let matcher
    try {
      matcher = new RegExp(pattern, flags)
    } catch {
      return { output: `grep: invalid pattern '${pattern}'`, nextCwd: cwd }
    }
    const matches = node.content.split('\n').filter((line) => matcher.test(line))
    return { output: matches.length ? matches.join('\n') : '(no matching lines)', nextCwd: cwd }
  }

  if (cmd === 'find') {
    const joined = args.join(' ')
    if (joined.includes('4000')) {
      return {
        nextCwd: cwd,
        output: `/usr/bin/passwd\n/usr/bin/sudo\n/usr/local/bin/audit_helper   <-- Custom non-standard SUID binary!`,
      }
    }
    if (joined.includes('writable')) {
      return {
        nextCwd: cwd,
        output: `/tmp\n/opt/backup/rotate.sh   <-- World-writable script invoked by root crontab!`,
      }
    }
    const rootArg = args[0] && !args[0].startsWith('-') ? resolvePath(cwd, args[0]) : cwd
    const matches = Object.keys(TERMINAL_FILESYSTEM).filter((p) => p.startsWith(rootArg))
    return { output: matches.join('\n') || '(no results)', nextCwd: cwd }
  }

  if (cmd === 'sudo') {
    if (args[0] === '-l') {
      return {
        nextCwd: cwd,
        output: `Matching Defaults entries for analyst on fieldsec-lab01:
    env_reset, mail_badpass, secure_path=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin

User analyst may run the following commands on fieldsec-lab01:
    (root) NOPASSWD: /usr/bin/find
    [Audit Note] Allowing NOPASSWD on /usr/bin/find enables arbitrary command execution via -exec.`,
      }
    }
    return { output: 'sudo: only `sudo -l` is enabled in this offline audit sandbox.', nextCwd: cwd }
  }

  if (cmd === 'ip') {
    return {
      nextCwd: cwd,
      output: `1: lo: <LOOPBACK,UP> mtu 65536
    inet 127.0.0.1/8 scope host lo
2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500
    inet 10.10.20.5/24 brd 10.10.20.255 scope global eth0`,
    }
  }

  if (cmd === 'ss') {
    return {
      nextCwd: cwd,
      output: `Netid  State   Local Address:Port   Peer Address:Port  Process
tcp    LISTEN  0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=812))
tcp    LISTEN  127.0.0.1:5432       0.0.0.0:*          users:(("postgres",pid=904))
tcp    LISTEN  0.0.0.0:8080         0.0.0.0:*          users:(("python3",pid=1120))`,
    }
  }

  if (cmd === 'ps') {
    return {
      nextCwd: cwd,
      output: `USER       PID %CPU %MEM COMMAND
root         1  0.0  0.2 /sbin/init
root       812  0.0  0.1 sshd: /usr/sbin/sshd -D
postgres   904  0.1  0.9 /usr/lib/postgresql/15/bin/postgres
analyst   1120  0.2  0.4 /usr/bin/python3 -m http.server 8080
analyst   1402  0.0  0.1 /bin/bash`,
    }
  }

  if (cmd === 'nmap') {
    const target = args.find((a) => !a.startsWith('-')) || '10.10.20.14'
    return {
      nextCwd: cwd,
      output: `Starting Nmap 7.95 (offline lab simulation)
Nmap scan report for ${target}
Host is up (0.0014s latency).
Not shown: 996 closed tcp ports (reset)
PORT     STATE    SERVICE    VERSION
22/tcp   open     ssh        OpenSSH 9.2p1 Debian
80/tcp   open     http       nginx 1.22.1
445/tcp  closed   microsoft-ds
8080/tcp filtered http-proxy

Service detection performed. Verify scope and firewall ACLs before re-testing.`,
    }
  }

  if (cmd === 'curl') {
    return {
      nextCwd: cwd,
      output: `HTTP/1.1 200 OK
Server: nginx/1.22.1
Date: Fri, 25 Dec 2026 08:45:00 GMT
Content-Type: text/html; charset=utf-8
X-Powered-By: LabAPI/1.4
[Audit Note] Missing Strict-Transport-Security, Content-Security-Policy, and X-Content-Type-Options: nosniff.`,
    }
  }

  if (cmd === 'file') {
    if (!args[0]) return { output: 'Usage: file <path>', nextCwd: cwd }
    const path = resolvePath(cwd, args[0])
    const node = TERMINAL_FILESYSTEM[path]
    if (!node) return { output: `${args[0]}: cannot open (No such file)`, nextCwd: cwd }
    if (node.type === 'dir') return { output: `${path}: directory`, nextCwd: cwd }
    return { output: `${path}: ${node.fileInfo || 'ASCII text'}`, nextCwd: cwd }
  }

  if (cmd === 'strings') {
    if (!args[0]) return { output: 'Usage: strings <file>', nextCwd: cwd }
    const path = resolvePath(cwd, args[0])
    const node = TERMINAL_FILESYSTEM[path]
    if (!node || node.type !== 'file') return { output: `strings: '${args[0]}': No such file`, nextCwd: cwd }
    if (node.strings) return { output: node.strings.join('\n'), nextCwd: cwd }
    return { output: node.content, nextCwd: cwd }
  }

  if (cmd === 'sha256sum') {
    if (!args[0]) return { output: 'Usage: sha256sum <file>', nextCwd: cwd }
    const path = resolvePath(cwd, args[0])
    const node = TERMINAL_FILESYSTEM[path]
    if (!node || node.type !== 'file') return { output: `sha256sum: ${args[0]}: No such file`, nextCwd: cwd }
    const hash = node.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    return { output: `${hash}  ${args[0]}`, nextCwd: cwd }
  }

  return {
    nextCwd: cwd,
    output: `${cmd}: command not found in offline sandbox. Type 'help' for supported commands.`,
  }
}
