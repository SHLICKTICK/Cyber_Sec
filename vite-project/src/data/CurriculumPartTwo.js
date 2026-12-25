export const TRACKS_PART_TWO = [
  {
    id: 'network-traffic-analysis',
    number: '07',
    title: 'Network Traffic Analysis',
    category: 'Detection',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    labId: 'pcap',
    imageKey: 'incident',
    summary:
      'Read packet captures with Wireshark display filters, dissect layered headers, and spot SYN scans, DNS tunneling, ARP spoofing, and plaintext leaks.',
    objectives: [
      'Write precise display filters to isolate suspicious conversations in large captures',
      'Identify reconnaissance, lateral movement, and data exfiltration indicators on the wire',
      'Extract actionable IOCs from DNS queries, HTTP bodies, and TLS SNI metadata',
    ],
    lessons: [
      {
        id: 'wireshark-filters',
        title: 'High-Signal Wireshark Display Filters',
        minutes: 20,
        overview:
          'Capture filters limit what gets recorded; display filters slice through captured traffic instantaneously during triage.',
        sections: [
          {
            heading: 'Filters every analyst memorizes',
            code: `ip.addr == 10.10.20.45                   # Traffic to or from a host
tcp.flags.syn == 1 && tcp.flags.ack == 0 # Outbound SYN probes (scan/init)
http.request.method == "POST"            # Form submissions / potential uploads
dns.qry.name contains "exfil"            # Subdomain inspection
arp.duplicate-address-detected           # Possible ARP spoofing / IP conflict
tcp.port == 4444 || tcp.port == 8443     # Non-standard C2 or alt-HTTPS ports`,
            language: 'text',
          },
        ],
        defenseTip:
          'Baseline normal internal DNS query lengths and beacon intervals so anomalies like 55-character Base32 subdomains stand out quickly.',
        quiz: [
          {
            question: 'Which Wireshark display filter isolates initial TCP connection attempts (excluding replies)?',
            options: [
              'tcp.flags.fin == 1',
              'tcp.flags.syn == 1 && tcp.flags.ack == 0',
              'tcp.flags.rst == 1',
              'ip.proto == 17',
            ],
            answer: 1,
            explanation: 'Only the initiating SYN packet sets SYN=1 with ACK=0; responses include ACK=1.',
          },
        ],
      },
      {
        id: 'wire-anomalies',
        title: 'Spotting Scans, Exfiltration & Plaintext Credentials',
        minutes: 30,
        overview:
          'Packet headers still tell a detailed story even when payloads are encrypted with TLS.',
        sections: [
          {
            heading: 'Four classic traffic signatures',
            bullets: [
              'Port Scanning — Dozens of sequential SYN packets from one source IP to distinct destination ports within milliseconds.',
              'DNS Tunneling — Long high-entropy hex/Base32 subdomains hitting a single uncommon apex domain with TXT or A queries.',
              'ARP Spoofing — Gratuitous ARP replies rewriting the default gateway IP to an unfamiliar workstation MAC address.',
              'C2 Beaconing — Highly regular periodic HTTPS connections (low jitter) to newly registered domains carrying consistent byte counts.',
            ],
          },
        ],
        defenseTip:
          'Enforce TLS 1.3 internally where feasible, route outbound DNS through audited resolvers, and flag high-entropy DNS labels.',
        quiz: [
          {
            question: 'Which pattern strongly indicates possible DNS tunneling or data exfiltration?',
            options: [
              'Short A queries for internal printers every hour',
              'Hundreds of queries with long encoded subdomains like 4a6f686e2e70617373.sync-cdn.test',
              'A single MX lookup for a corporate domain',
              'PTR lookups for localhost',
            ],
            answer: 1,
            explanation: 'Attackers encode stolen chunks into unique subdomain labels so recursive resolvers carry them out to an attacker-controlled authoritative server.',
          },
        ],
      },
    ],
  },
  {
    id: 'reverse-engineering',
    number: '08',
    title: 'Reverse Engineering',
    category: 'Binary Analysis',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    labId: 'binary',
    imageKey: 'binary',
    summary:
      'Analyze compiled binaries safely by reading ELF/PE headers, x86-64 registers, stack frames, calling conventions, and disassembled control flow.',
    objectives: [
      'Map ELF/PE sections (.text, .rodata, .data, .bss) to their runtime roles',
      'Read System V AMD64 calling conventions and simple assembly comparison loops',
      'Combine static triage tools (file, strings, readelf, objdump, Ghidra) methodically',
    ],
    lessons: [
      {
        id: 'elf-anatomy',
        title: 'Binary Formats & Key Sections',
        minutes: 20,
        overview:
          'Compiled executables bundle machine code, constants, imports, and metadata in structured headers—ELF on Linux, PE on Windows, Mach-O on macOS.',
        sections: [
          {
            heading: 'Standard executable sections',
            bullets: [
              '.text — Executable machine instructions (normally read + execute only)',
              '.rodata / .rdata — Read-only constants such as format strings, URLs, and keys',
              '.data — Initialized global/static mutable variables',
              '.bss — Uninitialized variables allocated as zeros at load time',
              'PLT/GOT (ELF) or IAT (PE) — Tables tracking imported shared library functions',
            ],
          },
          {
            heading: 'Non-executing static triage sequence',
            code: `file sample.bin                        # Confirm architecture & stripped status
sha256sum sample.bin                   # Record immutable sample hash
readelf -h -S sample.bin               # Inspect entry point and section flags
strings -n 6 sample.bin | head -n 40   # Pull ASCII printable strings
objdump -d -M intel sample.bin         # Disassemble .text in Intel syntax`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Always verify binaries are analyzed without executing them first; use isolated VMs with no shared folders or bridged network access for dynamic work.',
        quiz: [
          {
            question: 'Which executable section typically holds hard-coded literal strings and constants?',
            options: ['.bss', '.rodata', '.symtab', '.stack'],
            answer: 1,
            explanation: '.rodata (ELF) and .rdata (PE) store read-only constant data including string literals.',
          },
        ],
      },
      {
        id: 'x86-64-basics',
        title: 'x86-64 Registers & Calling Conventions',
        minutes: 40,
        overview:
          'You do not need to memorize every opcode to reverse engineer real software. Knowing function prologues, argument registers, and branch tests covers 80% of triage.',
        sections: [
          {
            heading: 'System V AMD64 (Linux) argument order',
            bullets: [
              '1st–6th integer/pointer arguments: RDI, RSI, RDX, RCX, R8, R9',
              'Return value: RAX (lower 32 bits: EAX)',
              'Stack pointer: RSP · Base/frame pointer: RBP · Instruction pointer: RIP',
              'Common branch check: cmp/test sets CPU flags, followed by je/jne/jg/jl',
            ],
          },
          {
            heading: 'Reading a simple license-check disassembly',
            code: `check_key:
  push   rbp
  mov    rbp, rsp
  lea    rsi, [rip+0x120]   ; arg2 = expected string pointer in .rodata
  call   strcmp             ; arg1 (rdi) is user input
  test   eax, eax           ; returns 0 when equal
  jne    .invalid           ; jump if non-zero (mismatch)
  mov    eax, 1             ; return 1 (accepted)
  pop    rbp
  ret
.invalid:
  xor    eax, eax           ; return 0 (rejected)
  pop    rbp
  ret`,
            language: 'nasm',
          },
        ],
        defenseTip:
          'Never store authorization checks or secrets exclusively inside client-side binaries; validate entitlements server-side.',
        quiz: [
          {
            question: 'In Linux x86-64 (System V AMD64) calling convention, which register holds the first argument to a function?',
            options: ['RAX', 'RDI', 'RSP', 'R15'],
            answer: 1,
            explanation: 'Arguments are passed in order via RDI, RSI, RDX, RCX, R8, and R9, while RAX holds the return value.',
          },
        ],
      },
    ],
  },
  {
    id: 'malware-analysis',
    number: '09',
    title: 'Malware Analysis',
    category: 'Binary Analysis',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    labId: 'binary',
    imageKey: 'binary',
    summary:
      'Safely triage suspicious files using hashing, entropy inspection, import analysis, behavioral IOCs, and YARA detection rules.',
    objectives: [
      'Differentiate packed/encrypted samples from standard binaries using Shannon entropy',
      'Correlate suspicious imported APIs with likely capabilities (injection, persistence, C2)',
      'Author precise, low-false-positive YARA rules from verified static artifacts',
    ],
    lessons: [
      {
        id: 'static-triage',
        title: 'Safe Lab Setup, Entropy & Suspicious Imports',
        minutes: 25,
        overview:
          'Static triage extracts maximum intelligence with zero execution risk. High entropy paired with tiny import tables strongly suggests packing or encryption.',
        sections: [
          {
            heading: 'Interpreting Shannon entropy (0.0 to 8.0 bits/byte)',
            bullets: [
              '0.0 – 4.5 — Plaintext, zero-padded blocks, or sparse tables',
              '4.5 – 6.8 — Normal compiled machine code and typical application resources',
              '7.2 – 8.0 — Compressed archives, embedded payloads, encrypted configs, or packers (e.g., UPX)',
            ],
          },
          {
            heading: 'Notable import clusters by capability',
            bullets: [
              'Process Injection: VirtualAllocEx, WriteProcessMemory, CreateRemoteThread',
              'Persistence: RegSetValueExW (Run keys), CreateServiceW, crontab modifications',
              'Defense Evasion: IsDebuggerPresent, NtQueryInformationProcess, sleep loops',
              'Networking/C2: InternetOpenUrl, WinHttpSendRequest, socket/connect',
            ],
          },
        ],
        defenseTip:
          'Snapshot clean analysis VMs before every detonation, keep them on host-only networking, and disable clipboard/shared folder integration.',
        quiz: [
          {
            question: 'A binary section reports a Shannon entropy of 7.82 out of 8.0. What does that most strongly suggest?',
            options: [
              'The section contains only empty null bytes',
              'The content is likely compressed, packed, or encrypted',
              'The file is a plain ASCII configuration file',
              'The compiler enabled debug symbols',
            ],
            answer: 1,
            explanation: 'Entropy approaching 8.0 bits/byte means byte values are nearly uniformly distributed—characteristic of compression or encryption.',
          },
        ],
      },
      {
        id: 'yara-rules',
        title: 'Writing Precise YARA Detection Rules',
        minutes: 30,
        overview:
          'YARA turns analyst findings into reusable signatures that sweep endpoints, mail gateways, and forensic disk images.',
        sections: [
          {
            heading: 'Anatomy of a well-scoped YARA rule',
            code: `rule Suspicious_ELF_Beacon_Dropper {
  meta:
    author = "FieldSec Training"
    description = "Detects beacon config strings paired with /tmp staging"
    severity = "high"

  strings:
    $magic = { 7F 45 4C 46 }
    $path1 = "/tmp/.svc_cache" ascii
    $api1  = "curl -fsSL" ascii
    $ua    = "Mozilla/5.0 (compatible; SyncAgent)" ascii

  condition:
    $magic at 0 and uint32(0) == 0x464c457f and filesize < 2MB and (2 of ($path1, $api1, $ua))
}`,
            language: 'yara',
          },
        ],
        defenseTip:
          'Test every new YARA rule against a large corpus of known-clean OS binaries before deploying organization-wide to prevent alert fatigue.',
        quiz: [
          {
            question: 'Why do YARA authors include filesize bounds and magic-byte anchors like $magic at 0?',
            options: [
              'To encrypt the rule file',
              'To speed up scanning and reduce false positives across unrelated files',
              'To bypass antivirus engines',
              'To automatically delete matching files',
            ],
            answer: 1,
            explanation: 'Checking file headers and size first short-circuits expensive string scans on irrelevant files.',
          },
        ],
      },
    ],
  },
  {
    id: 'incident-response',
    number: '10',
    title: 'Incident Response',
    category: 'Operations',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    labId: 'pcap',
    imageKey: 'incident',
    summary:
      'Execute the PICERL response lifecycle, preserve volatile evidence in order of volatility, reconstruct timelines, and contain active intrusions.',
    objectives: [
      'Sequence response actions cleanly from Preparation through Lessons Learned',
      'Collect volatile evidence before power-off or aggressive host remediation',
      'Choose containment strategies that stop damage without destroying forensic proof',
    ],
    lessons: [
      {
        id: 'picerl-lifecycle',
        title: 'The PICERL Incident Response Lifecycle',
        minutes: 20,
        overview:
          'Calm, repeatable playbooks prevent panic mistakes—such as wiping a compromised host before capturing attacker credentials, scope, or dwell time.',
        sections: [
          {
            heading: 'Six phases in operational order',
            bullets: [
              '1. Preparation — Tested backups, centralized logging, contact trees, isolated jump boxes',
              '2. Identification — Validate alerts, determine patient zero, scope affected accounts/hosts',
              '3. Containment — Isolate endpoints from network (preserve power/RAM), revoke compromised tokens',
              '4. Eradication — Remove persistence, close root-cause vulnerability, reset secrets',
              '5. Recovery — Rebuild from known-good images, restore verified backups, monitor closely',
              '6. Lessons Learned — Blameless post-incident review updating detections and controls',
            ],
          },
        ],
        defenseTip:
          'Isolate hosts via EDR network quarantine or switch VLAN drop rather than pulling the power cord whenever live memory capture is feasible.',
        quiz: [
          {
            question: 'Why should responders avoid immediately rebooting an actively compromised server during triage?',
            options: [
              'Rebooting resets firewall rules permanently',
              'Rebooting destroys volatile evidence such as RAM, active sockets, and decrypted in-memory payloads',
              'Rebooting deletes /var/log automatically',
              'Rebooting violates POSIX permissions',
            ],
            answer: 1,
            explanation: 'Volatile artifacts like running processes, network tables, and injected memory vanish when power is cycled.',
          },
        ],
      },
      {
        id: 'order-of-volatility',
        title: 'Order of Volatility & Evidence Integrity',
        minutes: 25,
        overview:
          'Collect the most ephemeral data first and hash every artifact immediately to maintain a defensible chain of custody.',
        sections: [
          {
            heading: 'Canonical collection priority (RFC 3227)',
            bullets: [
              'CPU registers & cache -> Routing table, ARP cache, process table, RAM',
              'Temporary filesystems (/tmp, /dev/shm) and active network captures',
              'Disk images, persistent logs, browser history, scheduled tasks',
              'Remote logs, backups, and archival records',
            ],
          },
          {
            heading: 'Recording evidence hash and UTC timeline',
            code: `date -u                                   # Record exact UTC time
sha256sum evidence_mem.lime > manifest.sha256
ls -la --full-time /var/log/auth.log >> collection_notes.txt`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Normalize all host and cloud log timestamps to UTC during timeline reconstruction to avoid daylight-saving and timezone confusion.',
        quiz: [
          {
            question: 'Which artifact has the highest volatility and should be prioritized ahead of disk logs?',
            options: ['Offsite tape backups', 'Printed network diagrams', 'Active memory (RAM) and open network connections', 'Archived PDF policies'],
            answer: 2,
            explanation: 'RAM contents and live socket states disappear rapidly or upon shutdown, making them the top collection priority.',
          },
        ],
      },
    ],
  },
  {
    id: 'vulnerability-assessment',
    number: '11',
    title: 'Vulnerability Assessment',
    category: 'Governance & Risk',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    labId: 'cvss',
    imageKey: 'hero',
    summary:
      'Prioritize findings accurately with CVSS v3.1 base scoring, validate scanner output against false positives, and write remediation plans teams actually ship.',
    objectives: [
      'Score vulnerabilities using CVSS v3.1 Attack Vector, Complexity, Privileges, Scope, and CIA impact',
      'Distinguish theoretical severity from true environmental business risk',
      'Deliver clear, reproducible remediation tickets with verification steps',
    ],
    lessons: [
      {
        id: 'cvss-scoring',
        title: 'CVSS v3.1 Metrics & Real-World Context',
        minutes: 25,
        overview:
          'A CVSS score measures technical severity, not standalone priority. Combining CVSS with internet exposure, asset criticality, and active exploitation prevents alert paralysis.',
        sections: [
          {
            heading: 'Severity bands',
            bullets: [
              '0.0 — None · 0.1–3.9 — Low · 4.0–6.9 — Medium',
              '7.0–8.9 — High · 9.0–10.0 — Critical',
              'Vector example: CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H (Score 9.8 Critical)',
              'Pair CVSS with KEV (Known Exploited Vulnerabilities) and asset criticality before setting SLAs',
            ],
          },
        ],
        defenseTip:
          'An authenticated Medium flaw on a public payment gateway can carry higher real business risk than a Critical flaw on an air-gapped lab box.',
        quiz: [
          {
            question: 'What does PR:N signify in a CVSS v3.1 vector string?',
            options: [
              'Patch Released: None',
              'Privileges Required: None (no authentication needed)',
              'Proxy Required: Network',
              'Protocol: NAT',
            ],
            answer: 1,
            explanation: 'PR:N means an attacker needs no prior account or privileges to exploit the vulnerability.',
          },
        ],
      },
      {
        id: 'va-reporting',
        title: 'Validation, False Positives & Remediation',
        minutes: 20,
        overview:
          'Automated scanners match version banners and frequently trigger false positives on backported Linux security patches.',
        sections: [
          {
            heading: 'Strong finding structure',
            bullets: [
              'Title + Affected Asset(s) + CVE / CWE identifier',
              'Evidence — Exact sanitized request, version check, or package changelog proving vulnerability',
              'Business Impact — Concise plain-English explanation of what an attacker gains',
              'Remediation + Retest Step — Exact upgrade version, config line, and verification command',
            ],
          },
        ],
        defenseTip:
          'Prefer authenticated credentialed scans over black-box banner scans to verify installed OS package versions accurately.',
        quiz: [
          {
            question: 'Why do unauthenticated scanners often report false positives on enterprise Linux servers?',
            options: [
              'Linux distributions backport security fixes without always incrementing the upstream banner version',
              'Linux servers ignore TCP packets',
              'SSH disables version strings completely',
              'Automated scanners cannot read JSON',
            ],
            answer: 0,
            explanation: 'Distros like Debian, Ubuntu, and RHEL backport CVE patches to stable package branches while keeping the base upstream version string.',
          },
        ],
      },
    ],
  },
  {
    id: 'cryptography-defense',
    number: '12',
    title: 'Cryptography & Hardening',
    category: 'Defense',
    difficulty: 'Foundation',
    estimatedMinutes: 40,
    labId: 'http',
    imageKey: 'hero',
    summary:
      'Apply modern cryptography correctly—hashing vs. encryption, symmetric/asymmetric roles, password storage, TLS, and baseline system hardening.',
    objectives: [
      'Choose appropriate primitives: Argon2id for passwords, AES-GCM for data, Ed25519/ECDSA for signatures',
      'Spot obsolete algorithms (MD5, SHA-1, ECB mode, TLS 1.0/1.1) in audits',
      'Verify TLS certificate chains and pin least-privilege baselines',
    ],
    lessons: [
      {
        id: 'crypto-roles',
        title: 'Hashing, Encoding & Modern Encryption',
        minutes: 20,
        overview:
          'Base64 is encoding, not security. Hashing is one-way integrity. Encryption provides reversible confidentiality—and modern systems always pair it with authentication (AEAD).',
        sections: [
          {
            heading: 'Choosing the right primitive',
            bullets: [
              'Passwords -> Argon2id, scrypt, or bcrypt with unique per-user salts (never plain SHA-256 or MD5)',
              'Bulk data encryption -> AES-256-GCM or ChaCha20-Poly1305 (never ECB mode)',
              'Integrity / file verification -> SHA-256 or SHA-512',
              'Digital signatures -> Ed25519 or ECDSA P-256',
            ],
          },
        ],
        defenseTip:
          'Never invent custom encryption schemes and never commit private keys or API secrets to Git repositories; rotate immediately if exposed.',
        quiz: [
          {
            question: 'Which option is appropriate for storing user passwords inside a database?',
            options: [
              'Base64 encoding',
              'Unsalted SHA-256 hash',
              'Argon2id with a unique per-user salt',
              'AES-128 in ECB mode',
            ],
            answer: 2,
            explanation: 'Argon2id is memory-hard and deliberately slow, resisting GPU brute-force attacks far better than fast hashes like SHA-256.',
          },
        ],
      },
      {
        id: 'tls-hardening',
        title: 'PKI, TLS Inspection & Hardening Checklist',
        minutes: 20,
        overview:
          'TLS combines asymmetric handshakes (for identity and key exchange) with fast symmetric AEAD ciphers (for session traffic).',
        sections: [
          {
            heading: 'Inspecting certificates offline/CLI',
            code: `openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Disable TLS 1.0 and 1.1, enforce HSTS, automate short-lived certificate renewal, and monitor expiry alerts.',
        quiz: [
          {
            question: 'Which TLS role is performed by asymmetric cryptography during connection setup?',
            options: [
              'Compressing HTML responses',
              'Authenticating the server identity and establishing shared session keys',
              'Encrypting every bulk payload byte forever',
              'Replacing DNS lookup queries',
            ],
            answer: 1,
            explanation: 'Asymmetric cryptography verifies the certificate and securely negotiates fast symmetric session keys used for the rest of the transfer.',
          },
        ],
      },
    ],
  },
];
