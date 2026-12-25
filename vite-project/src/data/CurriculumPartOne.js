export const TRACKS_PART_ONE = [
  {
    id: 'linux-fundamentals',
    number: '01',
    title: 'Linux Fundamentals',
    category: 'Systems',
    difficulty: 'Foundation',
    estimatedMinutes: 45,
    labId: 'terminal',
    imageKey: 'linux',
    summary:
      'Navigate the POSIX filesystem, control users and file permissions, chain commands with pipes, and inspect live processes and sockets.',
    objectives: [
      'Locate sensitive configs, logs, and binaries across standard Linux directories',
      'Read octal and symbolic permissions including SUID, SGID, and the sticky bit',
      'Use pipes, redirection, find, and grep to triage large system outputs quickly',
    ],
    lessons: [
      {
        id: 'linux-fhs',
        title: 'Filesystem Hierarchy & Essential Navigation',
        minutes: 15,
        overview:
          'Everything in Linux is represented as a file inside a single tree rooted at /. Knowing where credentials, service configs, logs, and temporary payloads live speeds up both administration and forensics.',
        sections: [
          {
            heading: 'High-value directories during audits and triage',
            body: 'Focus on directories that store authentication records, service definitions, scheduled tasks, and writable staging areas.',
            bullets: [
              '/etc — System configuration: /etc/passwd, /etc/shadow, /etc/ssh/sshd_config, /etc/crontab',
              '/var/log — Security and application logs: auth.log, syslog, nginx/access.log, journald',
              '/proc — Virtual runtime filesystem exposing active PIDs, command lines, and environment variables',
              '/tmp and /dev/shm — World-writable directories often abused for temporary tool staging',
              '/home and /root — User profiles, shell history (.bash_history), and SSH keys (.ssh/authorized_keys)',
            ],
          },
          {
            heading: 'Core navigation and inspection commands',
            code: `pwd                          # Print current working directory
ls -la /etc/ssh              # List all files including dotfiles and permissions
file /usr/local/bin/helper   # Identify file type by magic bytes, not extension
stat /etc/shadow             # Inspect inode, owner, mode, and MAC timestamps
cat /proc/net/tcp            # Raw kernel view of active TCP sockets (hex)`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Audit world-writable directories with mount flags like noexec, nosuid, and nodev in /etc/fstab so staged binaries cannot execute from /tmp or /dev/shm.',
        quiz: [
          {
            question: 'Which directory holds user-facing authentication logs on Debian and Ubuntu systems?',
            options: ['/etc/auth.log', '/var/log/auth.log', '/proc/auth.log', '/usr/share/auth.log'],
            answer: 1,
            explanation: 'Debian-based distributions write SSH, sudo, and PAM authentication events to /var/log/auth.log.',
          },
          {
            question: 'Why is the file command more reliable than trusting a filename extension?',
            options: [
              'It checks the file signature (magic bytes) inside the header',
              'It executes the file in a sandbox',
              'It compares the file against DNS records',
              'It only reads the file owner field',
            ],
            answer: 0,
            explanation: 'The file utility inspects leading magic bytes and structure, catching executables disguised with .txt or .jpg extensions.',
          },
        ],
      },
      {
        id: 'linux-perms',
        title: 'Users, Groups & Special Permissions',
        minutes: 15,
        overview:
          'Linux access control relies on numeric UID/GID ownership and a 12-bit permission mode. Misconfigured special bits (SUID/SGID) are among the most common local privilege escalation paths.',
        sections: [
          {
            heading: 'Reading mode bits accurately',
            body: 'Each triad (owner, group, other) combines read (4), write (2), and execute (1). A leading fourth digit activates special execution flags.',
            bullets: [
              '4000 (SUID / rws) — Executes with the file owner privileges (often root)',
              '2000 (SGID / r-s) — Runs with the group privileges; on directories, new files inherit the group',
              '1000 (Sticky / rwt) — Restricts deletion inside shared directories like /tmp to file owners',
              '640 (rw-r-----) — Typical hardened permission for sensitive config files such as shadow backups',
            ],
          },
          {
            heading: 'Auditing permissions and privilege boundaries',
            code: `id                                       # Current UID, GID, and supplementary groups
find / -perm -4000 -type f 2>/dev/null   # Locate all SUID binaries on the host
find /var/www -writable -type d 2>/dev/null
chmod 0600 ~/.ssh/id_ed25519             # Restrict private key access (required by OpenSSH)
chown root:shadow /etc/shadow            # Restore canonical owner and group`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Replace unnecessary SUID binaries with tightly scoped POSIX capabilities (setcap) or explicit sudoers entries without shell escape vectors.',
        quiz: [
          {
            question: 'What does a permission string of -rwsr-xr-x owned by root indicate?',
            options: [
              'Only root can read the file',
              'Any user can execute it and it runs with root effective UID',
              'The file is immutable and cannot be moved',
              'It inherits permissions from /tmp',
            ],
            answer: 1,
            explanation: 'The lowercase s in the owner execute slot denotes SUID, meaning execution adopts the file owner UID (root).',
          },
          {
            question: 'Which chmod value strictly allows only the owner to read and write a private SSH key?',
            options: ['0644', '0755', '0600', '0777'],
            answer: 2,
            explanation: '0600 grants read (4) and write (2) to the owner only, and zero permissions to group or other.',
          },
        ],
      },
      {
        id: 'linux-pipes',
        title: 'Streams, Pipes, Grep & Process Inspection',
        minutes: 15,
        overview:
          'Small single-purpose utilities become a fast investigation toolkit when chained through stdout, stderr, and pipes.',
        sections: [
          {
            heading: 'Standard file descriptors',
            bullets: [
              '0 (stdin) — Standard input stream',
              '1 (stdout) — Normal command output',
              '2 (stderr) — Error messages (redirect to /dev/null to suppress permission warnings during find)',
            ],
          },
          {
            heading: 'Practical log triage pipeline',
            code: `# Top 10 source IPs with failed SSH logins
grep "Failed password" /var/log/auth.log \\
  | awk '{print $(NF-3)}' \\
  | sort | uniq -c | sort -nr | head -n 10

# Inspect active processes and listening sockets
ps auxf | grep -i python
ss -tulnp                                # Faster modern replacement for netstat`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Prefer ss -tulnp and journalctl -u ssh over legacy wrappers when capturing baseline host inventories.',
        quiz: [
          {
            question: 'What does appending 2>/dev/null to a find command accomplish?',
            options: [
              'Saves matching filenames to /dev/null',
              'Discards error output (stderr) such as Permission denied messages',
              'Runs the command as a background daemon',
              'Follows symbolic links recursively',
            ],
            answer: 1,
            explanation: 'File descriptor 2 is stderr; redirecting it to /dev/null keeps stdout clean for reading or piping.',
          },
        ],
      },
    ],
  },
  {
    id: 'scripting-security',
    number: '02',
    title: 'Scripting for Security',
    category: 'Automation',
    difficulty: 'Foundation',
    estimatedMinutes: 50,
    labId: 'terminal',
    imageKey: 'linux',
    summary:
      'Automate log parsing, host checks, and safe network utilities using defensive Bash and Python patterns.',
    objectives: [
      'Write defensive Bash scripts with strict error handling and proper quoting',
      'Use Python sockets, regex, and standard libraries to inspect services and logs',
      'Recognize command injection and unsafe deserialization pitfalls in automation scripts',
    ],
    lessons: [
      {
        id: 'bash-strict',
        title: 'Defensive Bash Automation',
        minutes: 15,
        overview:
          'Most fragile security scripts break because of unquoted variables, silent failures, or hidden word-splitting bugs.',
        sections: [
          {
            heading: 'Start scripts with strict mode',
            code: `#!/usr/bin/env bash
set -euo pipefail
IFS=$'\\n\\t'

target_log="\${1:-/var/log/auth.log}"
if [[ ! -r "$target_log" ]]; then
  echo "Error: cannot read $target_log" >&2
  exit 1
fi

grep -E "Invalid user|Failed password" "$target_log" | wc -l`,
            language: 'bash',
          },
          {
            heading: 'Why each strict flag matters',
            bullets: [
              '-e exits immediately if a command returns a non-zero status',
              '-u treats unset variables as errors instead of expanding to empty strings',
              '-o pipefail fails the whole pipeline if an earlier stage breaks',
              'Always double-quote "$var" to prevent path splitting and glob injection',
            ],
          },
        ],
        defenseTip:
          'Never pass untrusted input into eval or unquoted cron commands. Validate inputs against an explicit allowlist regex.',
        quiz: [
          {
            question: 'What does set -o pipefail prevent in a Bash script?',
            options: [
              'Printing stderr to the terminal',
              'Masking a failure in an earlier command inside a pipe when the final command succeeds',
              'Writing temporary files in /tmp',
              'Running the script without root privileges',
            ],
            answer: 1,
            explanation: 'Without pipefail, Bash only checks the exit code of the last command in a pipeline.',
          },
        ],
      },
      {
        id: 'python-triage',
        title: 'Python for Sockets, Regex & Log Parsing',
        minutes: 20,
        overview:
          'Python ships with everything needed for cross-platform security automation: socket, re, json, hashlib, csv, and ipaddress.',
        sections: [
          {
            heading: 'Extracting unique IPv4 addresses and computing file hashes',
            code: `import hashlib
import ipaddress
import re
from pathlib import Path

IPV4_RE = re.compile(r"\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b")

def extract_valid_ips(log_path: str) -> list[str]:
    text = Path(log_path).read_text(encoding="utf-8", errors="ignore")
    found = set()
    for candidate in IPV4_RE.findall(text):
        try:
            ip = ipaddress.IPv4Address(candidate)
            if not ip.is_private:
                found.add(str(ip))
        except ValueError:
            continue
    return sorted(found)

def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()`,
            language: 'python',
          },
          {
            heading: 'Safe subprocess execution',
            body: 'Pass command arguments as a list with shell=False rather than formatting a shell string. This eliminates shell command injection even when filenames contain metacharacters.',
            code: `import subprocess
result = subprocess.run(["file", "--", user_path], check=True, capture_output=True, text=True)`,
            language: 'python',
          },
        ],
        defenseTip:
          'Replace pickle.loads() and yaml.load() with json.loads() or yaml.safe_load() when ingesting external reports or IOC feeds.',
        quiz: [
          {
            question: 'Which subprocess.run configuration safely prevents shell command injection?',
            options: [
              'shell=True with f-string interpolation',
              'Passing an argument list with shell=False (the default)',
              'Using os.system() after stripping spaces',
              'Wrapping the string in single quotes only',
            ],
            answer: 1,
            explanation: 'Passing argv as a list directly to execve avoids invoking a shell interpreter completely.',
          },
        ],
      },
      {
        id: 'regex-ioc',
        title: 'Structured Regex for IOC Extraction',
        minutes: 15,
        overview:
          'Defenders routinely pull indicators of compromise—domains, hashes, URLs, and timestamps—from noisy email headers, logs, and sandboxes.',
        sections: [
          {
            heading: 'High-signal indicator patterns',
            bullets: [
              'MD5 (32 hex) / SHA-1 (40 hex) / SHA-256 (64 hex): \\b[A-Fa-f0-9]{64}\\b',
              'Defanged URLs in threat advisories: hxxps://example[.]com -> normalize before lookup',
              'ISO-8601 timestamps for timeline sorting: \\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z?',
              'Avoid catastrophic backtracking (ReDoS): stay away from nested quantifiers like (a+)+$',
            ],
          },
        ],
        defenseTip:
          'Defang malicious URLs and IPs in incident tickets (hxxp://, 198.51.100[.]25) so analysts never accidentally click live links.',
        quiz: [
          {
            question: 'How many hexadecimal characters are in a standard SHA-256 hash?',
            options: ['32', '40', '64', '128'],
            answer: 2,
            explanation: 'SHA-256 outputs 256 bits, which equals 32 bytes or 64 hexadecimal characters.',
          },
        ],
      },
    ],
  },
  {
    id: 'networking-fundamentals',
    number: '03',
    title: 'Networking Fundamentals',
    category: 'Networking',
    difficulty: 'Foundation',
    estimatedMinutes: 50,
    labId: 'cidr',
    imageKey: 'linux',
    summary:
      'Master OSI & TCP/IP encapsulation, IPv4 CIDR subnetting, TCP handshakes, ARP, DNS, routing, and NAT boundaries.',
    objectives: [
      'Map security protocols and attacks to their OSI and TCP/IP layers',
      'Calculate network addresses, broadcast addresses, and usable host ranges from CIDR notation',
      'Differentiate TCP stateful handshakes from UDP datagrams and ICMP control messages',
    ],
    lessons: [
      {
        id: 'osi-tcpip',
        title: 'Encapsulation, OSI & Core Protocols',
        minutes: 15,
        overview:
          'Packets are wrapped in nested headers as they descend the stack. Knowing which layer owns a field tells you where spoofing, sniffing, or filtering occurs.',
        sections: [
          {
            heading: 'Security mapping across layers',
            bullets: [
              'Layer 2 (Data Link) — Ethernet frames, MAC addresses, VLAN tags (802.1Q), ARP spoofing',
              'Layer 3 (Network) — IPv4/IPv6 headers, TTL, routing, ICMP, IPsec, ACL filtering',
              'Layer 4 (Transport) — TCP/UDP ports, sequence numbers, SYN floods, stateful firewalls',
              'Layer 7 (Application) — HTTP, DNS, TLS, SSH, SMB; inspected by WAFs and reverse proxies',
            ],
          },
        ],
        defenseTip:
          'Enable Dynamic ARP Inspection (DAI) and DHCP Snooping on managed switches to block Layer 2 interception inside office LANs.',
        quiz: [
          {
            question: 'At which OSI layer does ARP operate to resolve IPv4 addresses into MAC addresses?',
            options: ['Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 4 (Transport)', 'Layer 7 (Application)'],
            answer: 1,
            explanation: 'ARP resolves IPv4 addresses to Ethernet MAC addresses strictly within the local Layer 2 broadcast domain.',
          },
        ],
      },
      {
        id: 'cidr-subnetting',
        title: 'IPv4 CIDR Subnetting & Segmentation',
        minutes: 20,
        overview:
          'Network segmentation limits blast radius. Being fluent in CIDR math lets you verify firewall rules, VPC ranges, and scan scopes without guessing.',
        sections: [
          {
            heading: 'Key formulas for IPv4 prefixes',
            bullets: [
              'Host bits = 32 - prefix length',
              'Total addresses = 2^(32 - prefix)',
              'Usable host addresses = 2^(32 - prefix) - 2 (excluding network and broadcast for /30 and larger)',
              'RFC 1918 private spaces: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16',
            ],
          },
          {
            heading: 'Common enterprise subnet sizes',
            code: `/24 -> 255.255.255.0   -> 256 total / 254 usable hosts (standard VLAN)
/25 -> 255.255.255.128 -> 128 total / 126 usable hosts
/26 -> 255.255.255.192 -> 64 total  / 62 usable hosts
/28 -> 255.255.255.240 -> 16 total  / 14 usable hosts (DMZ segment)
/30 -> 255.255.255.252 -> 4 total   / 2 usable hosts  (point-to-point link)`,
            language: 'text',
          },
        ],
        defenseTip:
          'Isolate databases, domain controllers, and management interfaces into separate VLANs with explicit deny-by-default egress rules.',
        quiz: [
          {
            question: 'How many usable host IPv4 addresses are available inside a /26 subnet?',
            options: ['30', '62', '64', '126'],
            answer: 1,
            explanation: '32 - 26 = 6 host bits, giving 2^6 = 64 total addresses minus network and broadcast = 62 usable hosts.',
          },
        ],
      },
      {
        id: 'tcp-handshake',
        title: 'TCP Handshake, Flags & Common Ports',
        minutes: 15,
        overview:
          'TCP creates reliable ordered streams using control flags (SYN, ACK, FIN, RST, PSH, URG) and 32-bit sequence/acknowledgment counters.',
        sections: [
          {
            heading: 'Three-way handshake & graceful teardown',
            code: `Client -> Server: SYN (seq=x)
Server -> Client: SYN, ACK (seq=y, ack=x+1)
Client -> Server: ACK (seq=x+1, ack=y+1)   # Session ESTABLISHED

Teardown: FIN -> ACK -> FIN -> ACK (or abrupt RST on closed/reset ports)`,
            language: 'text',
          },
          {
            heading: 'Essential service ports to recognize instantly',
            bullets: [
              '22/tcp SSH · 53/udp+tcp DNS · 80/tcp HTTP · 443/tcp HTTPS',
              '25/tcp SMTP · 123/udp NTP · 161/udp SNMP · 389/tcp LDAP',
              '445/tcp SMB · 1433/tcp MSSQL · 3306/tcp MySQL · 3389/tcp RDP · 5432/tcp PostgreSQL',
            ],
          },
        ],
        defenseTip:
          'Expose administrative ports (22, 3389, 5432) only behind a VPN, bastion host, or zero-trust identity proxy—never directly to the internet.',
        quiz: [
          {
            question: 'What response does a host typically send when a TCP SYN packet hits a closed, unfiltered port?',
            options: ['SYN-ACK', 'RST-ACK', 'ICMP Time Exceeded', 'FIN'],
            answer: 1,
            explanation: 'A closed TCP port replies with RST (usually RST-ACK) to indicate no process is listening.',
          },
        ],
      },
    ],
  },
  {
    id: 'network-enumeration',
    number: '04',
    title: 'Network Enumeration',
    category: 'Reconnaissance',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    labId: 'terminal',
    imageKey: 'linux',
    summary:
      'Discover live assets, map open TCP/UDP services, fingerprint versions with Nmap, and enumerate SMB, DNS, and HTTP banners.',
    objectives: [
      'Distinguish open, closed, and filtered port states accurately',
      'Select appropriate Nmap scan types (-sS, -sT, -sU, -sV, -sC) for authorized assessments',
      'Document exposed services systematically to prioritize manual review',
    ],
    lessons: [
      {
        id: 'nmap-states',
        title: 'Port States & Nmap Scan Mechanics',
        minutes: 15,
        overview:
          'Always verify written authorization and exact IP scope before scanning. Enumeration turns raw subnets into an accurate service inventory.',
        sections: [
          {
            heading: 'Understanding Nmap port states',
            bullets: [
              'open — An application actively accepts connections (SYN-ACK received)',
              'closed — Host is reachable, no listener bound (RST received)',
              'filtered — Firewall/ACL dropped probes or sent ICMP unreachable errors',
              'open|filtered — Common in UDP scans when no response arrives',
            ],
          },
          {
            heading: 'Standard authorized enumeration workflow',
            code: `# 1. Fast TCP discovery across top ports
nmap -sS -Pn -T4 --top-ports 1000 10.10.20.0/24 -oA scans/discovery

# 2. Targeted service version and default safe script scan
nmap -sV -sC -p 22,80,443,445,8080 10.10.20.14 -oN scans/host14.txt

# 3. High-value UDP services (DNS, SNMP, NTP)
sudo nmap -sU --top-ports 50 10.10.20.14`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Compare external Nmap inventories monthly against approved change tickets to catch shadow services and forgotten staging servers.',
        quiz: [
          {
            question: 'Which Nmap flag performs service and version detection against open ports?',
            options: ['-sn', '-sV', '-O', '-n'],
            answer: 1,
            explanation: '-sV sends protocol probes to open ports to identify software names and versions.',
          },
          {
            question: 'What does a filtered port state mean during a TCP SYN scan?',
            options: [
              'The service is running in debug mode',
              'A packet filter or firewall prevented Nmap from determining if the port is open',
              'The target OS is Windows Server',
              'TLS encryption is mandatory',
            ],
            answer: 1,
            explanation: 'Filtered means probes were silently dropped or blocked by ICMP administrative errors.',
          },
        ],
      },
      {
        id: 'service-enum',
        title: 'Banner Grabbing, DNS & SMB Enumeration',
        minutes: 15,
        overview:
          'Port numbers are conventions, not guarantees. Validate every open port by grabbing banners and querying native protocols.',
        sections: [
          {
            heading: 'Lightweight verification commands',
            code: `curl -sI http://10.10.20.14:8080           # Inspect HTTP Server and security headers
dig @10.10.20.5 corp.local ANY +noall +answer
dig @10.10.20.5 axfr corp.local           # Test DNS zone transfer (should be refused)
smbclient -L //10.10.20.14 -N             # Check anonymous SMB share listing
nc -nv 10.10.20.14 22                     # Read SSH protocol banner`,
            language: 'bash',
          },
        ],
        defenseTip:
          'Restrict DNS zone transfers (AXFR) strictly to authorized secondary nameservers and disable SMB anonymous/null sessions.',
        quiz: [
          {
            question: 'Which DNS query type tests whether a misconfigured nameserver exposes all zone records?',
            options: ['MX', 'PTR', 'AXFR', 'TXT'],
            answer: 2,
            explanation: 'AXFR requests a full zone transfer; if open to untrusted clients, it reveals internal hostnames and IP mappings.',
          },
        ],
      },
    ],
  },
  {
    id: 'web-requests',
    number: '05',
    title: 'Web Requests & HTTP Security',
    category: 'Web Security',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    labId: 'http',
    imageKey: 'incident',
    summary:
      'Inspect raw HTTP requests, headers, cookies, and API responses, then analyze IDOR, XSS, SQL injection, and missing security controls.',
    objectives: [
      'Read and craft HTTP requests using verbs, query strings, headers, and JSON payloads',
      'Spot authentication, CORS, cookie flag, and security header misconfigurations',
      'Identify injection and broken access control flaws alongside exact remediation code',
    ],
    lessons: [
      {
        id: 'http-anatomy',
        title: 'Anatomy of HTTP Requests & Responses',
        minutes: 15,
        overview:
          'Every browser click and API call boils down to plain-text request headers, an optional body, and a server response carrying a status code.',
        sections: [
          {
            heading: 'Raw HTTP/1.1 exchange',
            code: `GET /api/v1/profile?id=42 HTTP/1.1
Host: lab.local
Authorization: Bearer <token>
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000; includeSubDomains`,
            language: 'http',
          },
          {
            heading: 'Status code families',
            bullets: [
              '2xx Success — 200 OK, 201 Created, 204 No Content',
              '3xx Redirect — 301 Permanent, 302 Temporary, 304 Not Modified',
              '4xx Client Error — 400 Bad Request, 401 Unauthenticated, 403 Forbidden, 404 Not Found',
              '5xx Server Error — 500 Internal Error (watch for leaked stack traces)',
            ],
          },
        ],
        defenseTip:
          'Set session cookies with HttpOnly, Secure, and SameSite=Lax (or Strict) to neutralize script-based theft and cross-site request forgery.',
        quiz: [
          {
            question: 'Which HTTP status code properly indicates the client is authenticated but lacks permission to access a resource?',
            options: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '502 Bad Gateway'],
            answer: 1,
            explanation: '401 means authentication is missing or invalid; 403 means identity is known but authorization is denied.',
          },
        ],
      },
      {
        id: 'owasp-requests',
        title: 'IDOR, SQL Injection & Reflected XSS',
        minutes: 25,
        overview:
          'Most critical web vulnerabilities arise from trusting client-controlled parameters in identifiers, database queries, or HTML rendering.',
        sections: [
          {
            heading: 'Three high-impact flaws to spot in requests',
            bullets: [
              'IDOR (Broken Object Level Authorization) — Changing /invoices/1041 to /invoices/1042 returns another user record when the server skips ownership checks.',
              'SQL Injection — Concatenating input into SQL strings lets quotes alter query logic. Always bind parameters separately.',
              'Reflected XSS — Echoing raw query parameters into HTML allows arbitrary script execution. Contextually encode output and enforce a strict CSP.',
            ],
          },
          {
            heading: 'Safe parameterized SQL query (Python / DB-API)',
            code: `# Vulnerable: string interpolation
# cursor.execute(f"SELECT id, email FROM users WHERE username = '{user}'")

# Safe: parameterized query separates SQL code from user data
cursor.execute(
    "SELECT id, email FROM users WHERE username = ?",
    (user,),
)`,
            language: 'python',
          },
        ],
        defenseTip:
          'Verify object ownership on every read, update, and delete endpoint server-side—never rely on hidden fields or unguessable UI links.',
        quiz: [
          {
            question: 'What is the primary defense against SQL injection?',
            options: [
              'Filtering the word SELECT on the client side',
              'Parameterized queries (prepared statements)',
              'Base64-encoding query parameters',
              'Hiding database errors from the browser only',
            ],
            answer: 1,
            explanation: 'Prepared statements compile SQL structure separately from user-supplied values so input can never be executed as SQL.',
          },
        ],
      },
      {
        id: 'security-headers',
        title: 'CORS, CSRF & Hardening Headers',
        minutes: 15,
        overview:
          'Browser security headers provide strong defense-in-depth when properly scoped.',
        sections: [
          {
            heading: 'Core defensive headers',
            bullets: [
              'Content-Security-Policy — Restricts allowed script, style, and connect origins',
              'Access-Control-Allow-Origin — Never reflect arbitrary Origin headers alongside Allow-Credentials: true',
              'X-Content-Type-Options: nosniff — Stops MIME-type confusion attacks',
              'Referrer-Policy: strict-origin-when-cross-origin — Prevents leaking query tokens to third-party sites',
            ],
          },
        ],
        defenseTip:
          'Use automated header checks in CI/CD pipelines so new reverse proxy routes never ship without baseline protections.',
        quiz: [
          {
            question: 'Which cookie attribute prevents JavaScript via document.cookie from reading a session token?',
            options: ['Path=/', 'Max-Age', 'HttpOnly', 'Domain'],
            answer: 2,
            explanation: 'HttpOnly hides the cookie from client-side scripting APIs while still sending it automatically on matching HTTP requests.',
          },
        ],
      },
    ],
  },
  {
    id: 'privilege-escalation',
    number: '06',
    title: 'Privilege Escalation',
    category: 'Post-Exploitation & Hardening',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    labId: 'terminal',
    imageKey: 'binary',
    summary:
      'Audit Linux and Windows trust boundaries including sudo misconfigurations, SUID binaries, cron jobs, capabilities, and service paths.',
    objectives: [
      'Systematically enumerate local privilege escalation vectors on Linux hosts',
      'Spot unsafe sudoers entries, writable cron scripts, and POSIX capabilities',
      'Understand core Windows privesc concepts: unquoted service paths, tokens, and registry flags',
    ],
    lessons: [
      {
        id: 'linux-privesc',
        title: 'Linux Local Escalation Checklist',
        minutes: 25,
        overview:
          'Privilege escalation rarely relies on exotic kernel bugs. Most findings stem from routine administrative shortcuts left behind during deployment.',
        sections: [
          {
            heading: 'High-yield defensive audit commands',
            code: `sudo -l                                   # Check delegated sudo commands
find / -perm -4000 -type f 2>/dev/null    # SUID binaries
getcap -r / 2>/dev/null                   # Linux capabilities (e.g., cap_setuid+ep)
cat /etc/crontab; ls -la /etc/cron.*      # Scheduled root jobs & script perms
env                                       # Inspect PATH and LD_PRELOAD exposure
uname -r                                  # Check kernel version against patch level`,
            language: 'bash',
          },
          {
            heading: 'Common misconfigurations & fixes',
            bullets: [
              'NOPASSWD on editors/interpreters (vim, less, python, find) grants immediate root shells',
              'Relative commands in root cron scripts allow PATH hijacking if a writable directory precedes /usr/bin',
              'Writable service unit files or backup scripts run automatically by root allow code substitution',
              'Docker group membership is effectively root-equivalent due to host filesystem bind mounts',
            ],
          },
        ],
        defenseTip:
          'Use absolute paths in every cron job and systemd unit, enforce root ownership on executed scripts, and treat docker/lxd group access as privileged.',
        quiz: [
          {
            question: 'Why is granting a standard user membership in the local docker group considered equivalent to root access?',
            options: [
              'Docker runs an open SSH server on port 22',
              'The user can mount the host root filesystem into a privileged container and modify /etc/shadow',
              'Docker disables SELinux globally',
              'Docker shares kernel passwords in /tmp',
            ],
            answer: 1,
            explanation: 'Because the Docker daemon executes as root, any user who can launch containers can bind-mount / and edit system files.',
          },
        ],
      },
      {
        id: 'windows-privesc',
        title: 'Windows Escalation Concepts & Hardening',
        minutes: 25,
        overview:
          'Even when working primarily on Linux, defenders should understand Windows service permissions, access tokens, and installer policies.',
        sections: [
          {
            heading: 'Core Windows vectors to audit',
            bullets: [
              'Unquoted Service Paths — Spaces inside C:\\Program Files\\My App\\svc.exe let Windows probe C:\\Program.exe first if writable.',
              'SeImpersonatePrivilege — Service accounts holding this token privilege can sometimes impersonate higher tokens.',
              'AlwaysInstallElevated — When both HKLM and HKCU policies equal 1, any user can install MSI packages as SYSTEM.',
              'Weak Service ACLs — Allowing non-admin users to reconfigure service binary paths or restart services.',
            ],
          },
        ],
        defenseTip:
          'Quote every Windows service binary path, disable AlwaysInstallElevated via Group Policy, and run services under dedicated low-privilege gMSA accounts.',
        quiz: [
          {
            question: 'What mitigates an unquoted Windows service path vulnerability?',
            options: [
              'Disabling Windows Defender',
              'Enclosing the full executable path in double quotes and enforcing strict folder ACLs',
              'Moving the binary to C:\\Temp',
              'Enabling AlwaysInstallElevated',
            ],
            answer: 1,
            explanation: 'Quoting the ImagePath prevents ambiguous space-delimited executable resolution, and proper ACLs block unauthorized writes.',
          },
        ],
      },
    ],
  },
];
