// Exact offline calculators for CIDR subnetting, CVSS v3.1, HTTP sandbox, packet filtering, and YARA matching

export function ipToInt(ip) {
  const parts = ip.trim().split('.')
  if (parts.length !== 4) return null
  let result = 0
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null
    const num = Number(part)
    if (num < 0 || num > 255) return null
    result = (result << 8) | num
  }
  return result >>> 0
}

export function intToIp(num) {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.')
}

export function intToBinary32(num) {
  return (num >>> 0).toString(2).padStart(32, '0')
}

export function calculateSubnet(ipString, prefix) {
  const ipInt = ipToInt(ipString)
  if (ipInt === null || prefix < 8 || prefix > 30) {
    return null
  }
  const maskInt = (prefix === 0 ? 0 : (0xffffffff << (32 - prefix))) >>> 0
  const wildcardInt = (~maskInt) >>> 0
  const networkInt = (ipInt & maskInt) >>> 0
  const broadcastInt = (networkInt | wildcardInt) >>> 0
  const totalHosts = Math.pow(2, 32 - prefix)
  const usableHosts = totalHosts >= 4 ? totalHosts - 2 : 0
  const firstUsable = totalHosts >= 4 ? intToIp((networkInt + 1) >>> 0) : intToIp(networkInt)
  const lastUsable = totalHosts >= 4 ? intToIp((broadcastInt - 1) >>> 0) : intToIp(broadcastInt)

  const octets = intToIp(ipInt).split('.').map(Number)
  let ipClass = 'Public'
  if (octets[0] === 10 || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) || (octets[0] === 192 && octets[1] === 168)) {
    ipClass = 'Private (RFC 1918)'
  } else if (octets[0] === 127) {
    ipClass = 'Loopback'
  } else if (octets[0] === 169 && octets[1] === 254) {
    ipClass = 'Link-Local'
  }

  return {
    ip: intToIp(ipInt),
    prefix,
    mask: intToIp(maskInt),
    wildcard: intToIp(wildcardInt),
    network: intToIp(networkInt),
    broadcast: intToIp(broadcastInt),
    firstUsable,
    lastUsable,
    totalHosts,
    usableHosts,
    binaryIp: intToBinary32(ipInt),
    binaryMask: intToBinary32(maskInt),
    ipClass,
  }
}

// Official CVSS v3.1 Base Score Formula
const CVSS_WEIGHTS = {
  AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
  AC: { L: 0.77, H: 0.44 },
  PR_U: { N: 0.85, L: 0.62, H: 0.27 },
  PR_C: { N: 0.85, L: 0.68, H: 0.5 },
  UI: { N: 0.85, R: 0.62 },
  CIA: { N: 0, L: 0.22, H: 0.56 },
}

function roundUp1(val) {
  const intVal = Math.round(val * 100000)
  if (intVal % 10000 === 0) return intVal / 100000
  return (Math.floor(intVal / 10000) + 1) / 10
}

export function calculateCvss(metrics) {
  const { AV, AC, PR, UI, S, C, I, A } = metrics
  const iss = 1 - (1 - CVSS_WEIGHTS.CIA[C]) * (1 - CVSS_WEIGHTS.CIA[I]) * (1 - CVSS_WEIGHTS.CIA[A])
  const impact = S === 'U' ? 6.42 * iss : 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15)
  const prWeight = S === 'U' ? CVSS_WEIGHTS.PR_U[PR] : CVSS_WEIGHTS.PR_C[PR]
  const exploitability = 8.22 * CVSS_WEIGHTS.AV[AV] * CVSS_WEIGHTS.AC[AC] * prWeight * CVSS_WEIGHTS.UI[UI]

  let score = 0
  if (impact > 0) {
    score = S === 'U' ? roundUp1(Math.min(impact + exploitability, 10)) : roundUp1(Math.min(1.08 * (impact + exploitability), 10))
  }

  let severity = 'None'
  if (score >= 9.0) severity = 'Critical'
  else if (score >= 7.0) severity = 'High'
  else if (score >= 4.0) severity = 'Medium'
  else if (score >= 0.1) severity = 'Low'

  return {
    score: Number(score.toFixed(1)),
    severity,
    vector: `CVSS:3.1/AV:${AV}/AC:${AC}/PR:${PR}/UI:${UI}/S:${S}/C:${C}/I:${I}/A:${A}`,
    impact: Number(Math.max(0, impact).toFixed(2)),
    exploitability: Number(exploitability.toFixed(2)),
  }
}

export function filterPackets(packets, rawFilter) {
  const filter = rawFilter.trim().toLowerCase()
  if (!filter) return packets

  return packets.filter((pkt) => {
    if (filter === 'tcp' || filter === 'udp' || filter === 'dns' || filter === 'http' || filter === 'arp' || filter === 'tls') {
      if (filter === 'tcp') return pkt.proto === 'TCP' || pkt.proto === 'HTTP' || pkt.proto === 'TLS'
      if (filter === 'udp') return pkt.proto === 'DNS'
      return pkt.proto.toLowerCase() === filter
    }
    if (filter.includes('tcp.flags.syn == 1 && tcp.flags.ack == 0')) {
      return pkt.flags === 'SYN'
    }
    if (filter.includes('tcp.flags.syn == 1')) {
      return pkt.flags.includes('SYN')
    }
    if (filter.includes('http.request.method == "post"') || filter.includes("http.request.method == 'post'")) {
      return pkt.method === 'POST'
    }
    const ipMatch = filter.match(/ip\.addr\s*==\s*([0-9.]+)/)
    if (ipMatch) {
      return pkt.src === ipMatch[1] || pkt.dst === ipMatch[1]
    }
    const portMatch = filter.match(/tcp\.port\s*==\s*(\d+)/)
    if (portMatch) {
      return String(pkt.port || '') === portMatch[1]
    }
    const containsMatch = filter.match(/contains\s+["']?([^"']+)["']?/)
    if (containsMatch) {
      const needle = containsMatch[1]
      return `${pkt.info} ${pkt.ascii} ${pkt.src} ${pkt.dst}`.toLowerCase().includes(needle)
    }
    // Fallback text search
    return `${pkt.proto} ${pkt.src} ${pkt.dst} ${pkt.info} ${pkt.ascii} ${pkt.note || ''}`.toLowerCase().includes(filter)
  })
}

export function simulateHttpRequest({ method, path, headers, body }) {
  const cleanPath = path.trim() || '/'
  const hasAuth = /authorization:\s*bearer\s+\S+/i.test(headers)

  if (cleanPath.startsWith('/api/v1/profile')) {
    if (!hasAuth) {
      return {
        status: 401,
        statusText: 'Unauthorized',
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        body: JSON.stringify({ error: 'Missing Bearer token' }, null, 2),
        finding: 'Authentication enforced properly — server returned 401 Unauthorized without a token.',
        severity: 'Safe',
      }
    }
    return {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': 'application/json',
        'X-Content-Type-Options': 'nosniff',
        'Strict-Transport-Security': 'max-age=31536000',
        'Cache-Control': 'no-store',
      },
      body: JSON.stringify({ id: 1041, user: 'analyst', role: 'viewer', team: 'Blue Team' }, null, 2),
      finding: 'Nominal hardened API response with nosniff, HSTS, and no-store caching.',
      severity: 'Safe',
    }
  }

  if (cleanPath.startsWith('/api/v1/invoices/1042')) {
    return {
      status: 200,
      statusText: 'OK',
      headers: { 'Content-Type': 'application/json', 'Server': 'lab-api/0.9' },
      body: JSON.stringify({ invoiceId: 1042, ownerId: 2099, customer: 'Northwind Corp', totalUsd: 18400 }, null, 2),
      finding: 'IDOR Detected (Broken Object Level Authorization): user_1041 read ownerId 2099 invoice! Fix by checking WHERE id = ? AND owner_id = current_user.id.',
      severity: 'High',
    }
  }

  if (cleanPath.startsWith('/api/v1/login') && method === 'POST') {
    const hasQuote = /'|"|--|or\s+1=1/i.test(body)
    if (hasQuote) {
      return {
        status: 500,
        statusText: 'Internal Server Error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          { error: 'sqlite3.OperationalError: near "1": syntax error', queryHint: "SELECT * FROM users WHERE username = '<raw_input>'" },
          null,
          2
        ),
        finding: 'SQL Injection & Stack Trace Leak: Input concatenated directly into SQL and raw DB error exposed. Fix with parameterized queries and generic error responses.',
        severity: 'Critical',
      }
    }
    return {
      status: 401,
      statusText: 'Unauthorized',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid credentials' }, null, 2),
      finding: 'Rejected safely with generic message — avoids username enumeration.',
      severity: 'Safe',
    }
  }

  if (cleanPath.startsWith('/search')) {
    const queryPart = cleanPath.split('?q=')[1] || ''
    const decoded = (() => {
      try {
        return decodeURIComponent(queryPart)
      } catch {
        return queryPart
      }
    })()
    const hasScript = /<script|onerror=|onload=|javascript:/i.test(decoded)
    return {
      status: 200,
      statusText: 'OK',
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      body: `<html>\n  <body>\n    <h1>Search results for: ${decoded || '(empty)'}</h1>\n  </body>\n</html>`,
      finding: hasScript
        ? 'Reflected XSS Detected: Raw HTML/script tags echoed unescaped without Content-Security-Policy! Fix with contextual HTML encoding + strict CSP.'
        : 'Response renders query text inside HTML. Try testing an encoded script payload to observe missing output encoding.',
      severity: hasScript ? 'High' : 'Info',
    }
  }

  if (cleanPath.startsWith('/api/v1/admin')) {
    return {
      status: hasAuth ? 403 : 401,
      statusText: hasAuth ? 'Forbidden' : 'Unauthorized',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: hasAuth ? 'Insufficient role for admin audit endpoint' : 'Authentication required' }, null, 2),
      finding: hasAuth
        ? 'Access control enforced properly: authenticated non-admin received 403 Forbidden.'
        : 'Unauthenticated request blocked properly with 401 Unauthorized.',
      severity: 'Safe',
    }
  }

  return {
    status: 404,
    statusText: 'Not Found',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ error: `No simulated endpoint mapped for ${method} ${cleanPath}` }, null, 2),
    finding: 'Choose one of the preset endpoints or adjust path to test /api/v1/profile, /api/v1/invoices/1042, /api/v1/login, /search?q=..., or /api/v1/admin/audit.',
    severity: 'Info',
  }
}

export function evaluateSimpleYara(ruleText, corpus) {
  const stringRegex = /\$([a-zA-Z0-9_]+)\s*=\s*"([^"]+)"/g
  const defined = []
  let match
  while ((match = stringRegex.exec(ruleText)) !== null) {
    defined.push({ id: '$' + match[1], value: match[2] })
  }
  if (defined.length === 0) {
    return { error: 'Add at least one ASCII string pattern such as: $p1 = "/tmp/.svc_cache"', results: [] }
  }

  const condMatch = ruleText.match(/condition\s*:\s*([\s\S]+?)(?:\}|$)/i)
  const condition = (condMatch ? condMatch[1] : 'any of them').trim().toLowerCase()

  const results = corpus.map((sample) => {
    const matchedIds = defined.filter((s) => sample.content.toLowerCase().includes(s.value.toLowerCase())).map((s) => s.id)
    let hit = false
    if (condition.includes('all of them')) {
      hit = matchedIds.length === defined.length
    } else if (/\b(\d+)\s+of\s+them/.test(condition)) {
      const needed = Number(condition.match(/\b(\d+)\s+of\s+them/)[1])
      hit = matchedIds.length >= needed
    } else if (condition.includes('any of them')) {
      hit = matchedIds.length >= 1
    } else {
      hit = matchedIds.length >= Math.min(2, defined.length)
    }
    return {
      ...sample,
      matched: hit,
      matchedIds,
    }
  })

  return { error: null, results, definedCount: defined.length }
}
