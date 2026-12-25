import { TRACKS_PART_ONE } from './CurriculumPartOne.js'
import { TRACKS_PART_TWO } from './CurriculumPartTwo.js'

export const TRACKS = [...TRACKS_PART_ONE, ...TRACKS_PART_TWO]

export const CATEGORIES = [
  'All',
  'Systems',
  'Automation',
  'Networking',
  'Reconnaissance',
  'Web Security',
  'Post-Exploitation & Hardening',
  'Detection',
  'Binary Analysis',
  'Operations',
  'Governance & Risk',
  'Defense',
]

export const FLASHCARDS = [
  { id: 'fc-1', trackId: 'linux-fundamentals', front: 'What does permission mode 4755 (SUID) do on a Linux binary?', back: 'Runs the executable with the effective UID of the file owner (often root) rather than the user launching it.' },
  { id: 'fc-2', trackId: 'linux-fundamentals', front: 'What command lists active listening TCP/UDP sockets with process names?', back: 'ss -tulnp (modern replacement for netstat -tulnp).' },
  { id: 'fc-3', trackId: 'linux-fundamentals', front: 'What does 2>/dev/null do in a shell pipeline?', back: 'Redirects file descriptor 2 (stderr) to /dev/null so error messages are suppressed while stdout stays clean.' },
  { id: 'fc-4', trackId: 'scripting-security', front: 'Why start Bash scripts with set -euo pipefail?', back: 'Exits on command failure (-e), errors on unset variables (-u), and propagates pipeline failures (-o pipefail).' },
  { id: 'fc-5', trackId: 'scripting-security', front: 'How do you prevent shell command injection in Python subprocess.run?', back: 'Pass command arguments as a list and keep shell=False so no shell interpreter parses metacharacters.' },
  { id: 'fc-6', trackId: 'networking-fundamentals', front: 'How many usable host IPv4 addresses are in a /26 subnet?', back: '62 usable hosts (64 total minus network and broadcast addresses).' },
  { id: 'fc-7', trackId: 'networking-fundamentals', front: 'What are the three packets of the TCP handshake?', back: '1. SYN  ->  2. SYN, ACK  ->  3. ACK.' },
  { id: 'fc-8', trackId: 'network-enumeration', front: 'Difference between closed and filtered ports in Nmap?', back: 'Closed returns an RST (reachable, no listener). Filtered yields no response or ICMP unreachable (blocked by firewall).' },
  { id: 'fc-9', trackId: 'network-enumeration', front: 'Which Nmap flags run version detection and default safe scripts?', back: '-sV -sC (or combined with -p to target specific open ports).' },
  { id: 'fc-10', trackId: 'web-requests', front: 'Difference between HTTP 401 and HTTP 403?', back: '401 means unauthenticated (missing/invalid credentials). 403 means authenticated but lacking authorization.' },
  { id: 'fc-11', trackId: 'web-requests', front: 'Which three cookie flags harden session tokens?', back: 'HttpOnly (blocks JS access), Secure (HTTPS only), and SameSite=Lax/Strict (mitigates CSRF).' },
  { id: 'fc-12', trackId: 'privilege-escalation', front: 'Why is an unquoted Windows service path with spaces risky?', back: 'If an attacker can write to an earlier directory (e.g., C:\\Program.exe), Windows may launch it as SYSTEM.' },
  { id: 'fc-13', trackId: 'privilege-escalation', front: 'How do you list POSIX file capabilities across a Linux filesystem?', back: 'getcap -r / 2>/dev/null' },
  { id: 'fc-14', trackId: 'network-traffic-analysis', front: 'Wireshark display filter for initial TCP SYN packets only?', back: 'tcp.flags.syn == 1 && tcp.flags.ack == 0' },
  { id: 'fc-15', trackId: 'network-traffic-analysis', front: 'What traffic pattern suggests DNS tunneling?', back: 'Frequent queries with long, high-entropy Base32/hex subdomains targeting an uncommon apex domain.' },
  { id: 'fc-16', trackId: 'reverse-engineering', front: 'First six integer argument registers in System V AMD64 (Linux)?', back: 'RDI, RSI, RDX, RCX, R8, R9 (return value in RAX).' },
  { id: 'fc-17', trackId: 'reverse-engineering', front: 'Which ELF section stores read-only literal strings and constants?', back: '.rodata (equivalent to .rdata in Windows PE files).' },
  { id: 'fc-18', trackId: 'malware-analysis', front: 'What does a Shannon entropy score near 7.8 / 8.0 indicate?', back: 'Data is likely compressed, packed, or encrypted rather than plain text or ordinary compiled code.' },
  { id: 'fc-19', trackId: 'incident-response', front: 'What are the six phases of PICERL?', back: 'Preparation, Identification, Containment, Eradication, Recovery, Lessons Learned.' },
  { id: 'fc-20', trackId: 'vulnerability-assessment', front: 'What does PR:N mean in a CVSS v3.1 vector?', back: 'Privileges Required: None — the attacker needs no account or credentials to exploit.' },
  { id: 'fc-21', trackId: 'cryptography-defense', front: 'Why use Argon2id instead of SHA-256 for password storage?', back: 'Argon2id is memory-hard and tunable to stay slow against parallel GPU cracking; SHA-256 is built for maximum speed.' },
]

export const REFERENCE_SECTIONS = [
  {
    id: 'ref-linux',
    title: 'Linux Triage & Filesystem',
    category: 'Systems',
    items: [
      { cmd: 'ls -la /etc/cron.*', desc: 'Inspect scheduled system jobs and ownership permissions' },
      { cmd: 'find / -perm -4000 -type f 2>/dev/null', desc: 'Locate every SUID executable across the host' },
      { cmd: 'find / -perm -2000 -type f 2>/dev/null', desc: 'Locate SGID binaries across the host' },
      { cmd: 'getcap -r / 2>/dev/null', desc: 'List elevated POSIX file capabilities' },
      { cmd: 'ss -tulnp', desc: 'Display listening TCP/UDP ports with bound PID/process' },
      { cmd: 'ps auxf', desc: 'Inspect full running process tree' },
      { cmd: 'grep -rn "password\\|token" /var/www 2>/dev/null', desc: 'Audit web roots for accidentally hardcoded secrets' },
      { cmd: 'stat -c "%a %U:%G %n" /etc/shadow', desc: 'Show octal mode, owner, group, and path cleanly' },
    ],
  },
  {
    id: 'ref-nmap',
    title: 'Nmap & Network Enumeration',
    category: 'Reconnaissance',
    items: [
      { cmd: 'nmap -sn 10.10.20.0/24', desc: 'Host discovery ping sweep without port scanning' },
      { cmd: 'nmap -sS -T4 --top-ports 1000 <target>', desc: 'Stealth TCP SYN scan of common 1,000 ports' },
      { cmd: 'nmap -sV -sC -p 22,80,443,445 <target>', desc: 'Service version detection plus default safe NSE scripts' },
      { cmd: 'nmap -p- -T4 <target>', desc: 'Scan all 65,535 TCP ports thoroughly' },
      { cmd: 'sudo nmap -sU --top-ports 50 <target>', desc: 'UDP scan targeting DNS, NTP, SNMP, TFTP' },
      { cmd: 'dig @<ns> <domain> axfr', desc: 'Test whether a DNS server improperly allows zone transfers' },
      { cmd: 'curl -sI https://<target>', desc: 'Fetch HTTP response headers only for quick fingerprinting' },
    ],
  },
  {
    id: 'ref-wireshark',
    title: 'Wireshark Display Filters',
    category: 'Detection',
    items: [
      { cmd: 'ip.addr == 10.10.20.14', desc: 'Show packets where source or destination matches IP' },
      { cmd: 'tcp.flags.syn == 1 && tcp.flags.ack == 0', desc: 'Isolate initiating TCP SYN packets (scan detection)' },
      { cmd: 'http.request.method == "POST"', desc: 'Review form submissions, logins, and uploads' },
      { cmd: 'dns.qry.name contains "sync"', desc: 'Filter DNS questions matching suspicious substrings' },
      { cmd: 'arp.opcode == 2', desc: 'Show ARP replies (useful for catching spoofing)' },
      { cmd: 'tls.handshake.type == 1', desc: 'Inspect TLS ClientHello records and SNI hostnames' },
      { cmd: 'tcp.port == 4444', desc: 'Spot common non-standard reverse-shell ports' },
    ],
  },
  {
    id: 'ref-re',
    title: 'Reverse Engineering & Malware',
    category: 'Binary Analysis',
    items: [
      { cmd: 'file <sample>', desc: 'Identify architecture and binary type via magic bytes' },
      { cmd: 'sha256sum <sample>', desc: 'Generate immutable SHA-256 indicator hash' },
      { cmd: 'readelf -h -S <sample>', desc: 'View ELF entry point, ABI, and section headers' },
      { cmd: 'strings -n 6 <sample>', desc: 'Extract printable ASCII strings >= 6 characters' },
      { cmd: 'objdump -d -M intel <sample>', desc: 'Disassemble .text section using Intel syntax' },
      { cmd: 'RDI, RSI, RDX, RCX, R8, R9', desc: 'System V AMD64 Linux first six integer argument registers' },
      { cmd: 'RAX / EAX', desc: 'Return value register for integer and pointer returns' },
    ],
  },
  {
    id: 'ref-http',
    title: 'HTTP Status Codes & Hardening',
    category: 'Web Security',
    items: [
      { cmd: '200 / 201 / 204', desc: 'OK, Created, No Content — expected successful responses' },
      { cmd: '401 Unauthorized', desc: 'Missing, expired, or invalid authentication credentials' },
      { cmd: '403 Forbidden', desc: 'Authenticated caller lacks permission for the requested object' },
      { cmd: 'Strict-Transport-Security', desc: 'Forces browsers to connect strictly over HTTPS' },
      { cmd: 'Content-Security-Policy', desc: 'Restricts script/connect origins to mitigate XSS' },
      { cmd: 'X-Content-Type-Options: nosniff', desc: 'Stops browsers from guessing executable MIME types' },
      { cmd: 'Set-Cookie: HttpOnly; Secure; SameSite=Lax', desc: 'Baseline session cookie protection attributes' },
    ],
  },
  {
    id: 'ref-ir',
    title: 'Incident Response & CVSS Quick Guide',
    category: 'Operations',
    items: [
      { cmd: 'P · I · C · E · R · L', desc: 'Preparation, Identification, Containment, Eradication, Recovery, Lessons Learned' },
      { cmd: 'RAM -> Sockets -> /tmp -> Disk', desc: 'Standard order of volatility (RFC 3227)' },
      { cmd: 'CVSS 0.1-3.9 / 4.0-6.9', desc: 'Low / Medium technical severity bands' },
      { cmd: 'CVSS 7.0-8.9 / 9.0-10.0', desc: 'High / Critical technical severity bands' },
      { cmd: 'Argon2id / AES-256-GCM / Ed25519', desc: 'Recommended modern password hash, AEAD cipher, and signature scheme' },
    ],
  },
]
