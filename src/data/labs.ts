import { CliScenario, LabTopologyPreset, TroubleshootTicket } from '../types';

export const CLI_SCENARIOS: CliScenario[] = [
  {
    id: 'cli-basic-router',
    cert: 'CCNA',
    title: 'Konfigurasi Dasar Router & Interface LAN',
    difficulty: 'Beginner',
    initialHostname: 'Router',
    description:
      'Konfigurasikan hostname menjadi R1, aktifkan interface GigabitEthernet0/0 dengan alamat IP 192.168.10.1 255.255.255.0, aktifkan interface (no shutdown), dan verifikasi dengan show ip interface brief.',
    goals: [
      'Masuk ke Privileged EXEC (enable) dan Global Config (configure terminal)',
      'Ubah hostname menjadi R1',
      'Konfigurasikan IP 192.168.10.1 255.255.255.0 pada GigabitEthernet0/0',
      'Aktifkan interface dengan perintah no shutdown',
      'Jalankan verifikasi show ip interface brief',
    ],
    expectedChecks: [
      { id: 'host', label: 'Hostname diubah ke R1', matchType: 'config', pattern: 'hostname R1', hint: 'Di global config, ketik: hostname R1' },
      { id: 'intf', label: 'Masuk interface GigabitEthernet0/0', matchType: 'config', pattern: 'interface GigabitEthernet0/0', hint: 'Ketik: interface GigabitEthernet0/0' },
      { id: 'ip', label: 'Set IP 192.168.10.1/24', matchType: 'config', pattern: 'ip address 192.168.10.1 255.255.255.0', hint: 'Ketik: ip address 192.168.10.1 255.255.255.0' },
      { id: 'noshut', label: 'Interface diaktifkan (no shutdown)', matchType: 'config', pattern: 'no shutdown', hint: 'Di mode config-if, ketik: no shutdown' },
      { id: 'verify', label: 'Verifikasi show ip interface brief', matchType: 'command', pattern: 'show ip interface brief', hint: 'Keluar ke privileged EXEC (end) lalu ketik: show ip interface brief' },
    ],
    solution: [
      'enable',
      'configure terminal',
      'hostname R1',
      'interface GigabitEthernet0/0',
      'ip address 192.168.10.1 255.255.255.0',
      'no shutdown',
      'end',
      'show ip interface brief',
    ],
  },
  {
    id: 'cli-vlan-trunk',
    cert: 'CCNA',
    title: 'VLAN, Access Port & 802.1Q Trunk',
    difficulty: 'Intermediate',
    initialHostname: 'Switch',
    description:
      'Buat VLAN 10 bernama SALES, tetapkan port FastEthernet0/1 sebagai access port VLAN 10, atur GigabitEthernet0/1 menjadi mode trunk dengan native VLAN 999, lalu verifikasi dengan show vlan brief.',
    goals: [
      'Ubah hostname menjadi SW1',
      'Buat VLAN 10 dengan nama SALES',
      'Atur interface Fa0/1 sebagai access VLAN 10',
      'Atur interface Gi0/1 sebagai trunk dengan native VLAN 999',
      'Verifikasi dengan show vlan brief',
    ],
    expectedChecks: [
      { id: 'host', label: 'Hostname SW1', matchType: 'config', pattern: 'hostname SW1', hint: 'Ketik: hostname SW1' },
      { id: 'vlan', label: 'Membuat VLAN 10', matchType: 'config', pattern: 'vlan 10', hint: 'Ketik: vlan 10' },
      { id: 'vname', label: 'Memberi nama VLAN SALES', matchType: 'config', pattern: 'name SALES', hint: 'Di config-vlan, ketik: name SALES' },
      { id: 'trunk', label: 'Set Gi0/1 switchport mode trunk', matchType: 'config', pattern: 'switchport mode trunk', hint: 'Di interface GigabitEthernet0/1, ketik: switchport mode trunk' },
      { id: 'native', label: 'Set native VLAN 999', matchType: 'config', pattern: 'switchport trunk native vlan 999', hint: 'Ketik: switchport trunk native vlan 999' },
      { id: 'verify', label: 'Verifikasi show vlan brief', matchType: 'command', pattern: 'show vlan brief', hint: 'Jalankan: show vlan brief' },
    ],
    solution: [
      'enable',
      'configure terminal',
      'hostname SW1',
      'vlan 10',
      'name SALES',
      'exit',
      'interface FastEthernet0/1',
      'switchport mode access',
      'switchport access vlan 10',
      'exit',
      'interface GigabitEthernet0/1',
      'switchport mode trunk',
      'switchport trunk native vlan 999',
      'end',
      'show vlan brief',
    ],
  },
  {
    id: 'cli-ospf-single',
    cert: 'CCNA',
    title: 'OSPFv2 Single-Area + Router ID',
    difficulty: 'Intermediate',
    initialHostname: 'R1',
    description:
      'Aktifkan proses OSPF 1 dengan Router ID 1.1.1.1, advertise jaringan 10.0.12.0/30 ke area 0, dan jadikan GigabitEthernet0/0 sebagai passive-interface. Verifikasi dengan show ip ospf neighbor.',
    goals: [
      'Masuk ke router ospf 1',
      'Tetapkan router-id 1.1.1.1',
      'Advertise 10.0.12.0 0.0.0.3 area 0',
      'Set passive-interface GigabitEthernet0/0',
      'Jalankan show ip ospf neighbor',
    ],
    expectedChecks: [
      { id: 'pid', label: 'Masuk ke router ospf 1', matchType: 'config', pattern: 'router ospf 1', hint: 'Ketik: router ospf 1' },
      { id: 'rid', label: 'Router ID 1.1.1.1', matchType: 'config', pattern: 'router-id 1.1.1.1', hint: 'Ketik: router-id 1.1.1.1' },
      { id: 'net', label: 'Network 10.0.12.0 0.0.0.3 area 0', matchType: 'config', pattern: 'network 10.0.12.0 0.0.0.3 area 0', hint: 'Ketik: network 10.0.12.0 0.0.0.3 area 0' },
      { id: 'passive', label: 'Passive interface Gi0/0', matchType: 'config', pattern: 'passive-interface GigabitEthernet0/0', hint: 'Ketik: passive-interface GigabitEthernet0/0' },
      { id: 'verify', label: 'Verifikasi show ip ospf neighbor', matchType: 'command', pattern: 'show ip ospf neighbor', hint: 'Keluar lalu ketik: show ip ospf neighbor' },
    ],
    solution: [
      'enable',
      'configure terminal',
      'router ospf 1',
      'router-id 1.1.1.1',
      'network 10.0.12.0 0.0.0.3 area 0',
      'passive-interface GigabitEthernet0/0',
      'end',
      'show ip ospf neighbor',
    ],
  },
];

export const TROUBLESHOOT_TICKETS: TroubleshootTicket[] = [
  {
    id: 'tk-ospf-mtu',
    cert: 'CCNP_ENARSI',
    title: 'OSPF Neighbor Stuck pada State EXSTART',
    severity: 'Critical',
    domain: 'Routing',
    symptom:
      'Setelah penggantian modul SFP pada link uplink antar R1 dan R2, rute dinamis OSPF menuju cabang menghilang. Ping antar IP point-to-point 10.0.12.1 ↔ 10.0.12.2 masih berhasil.',
    topologySummary: 'R1 (Gi0/1, 10.0.12.1/30) ↔ R2 (Gi0/1, 10.0.12.2/30) · Area 0',
    nodes: [
      { id: 'r1', label: 'R1', type: 'router', x: 180, y: 110, sublabel: '10.0.12.1/30 · MTU 1500' },
      { id: 'r2', label: 'R2', type: 'router', x: 460, y: 110, sublabel: '10.0.12.2/30 · MTU 9000' },
    ],
    links: [{ from: 'r1', to: 'r2', label: 'OSPF EXSTART', highlight: true }],
    diagnosticCommands: [
      {
        cmd: 'show ip ospf neighbor',
        output: `Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   EXSTART/DR      00:00:35    10.0.12.2       GigabitEthernet0/1`,
        clue: 'Neighbor berhenti tepat pada EXSTART (saat pertukaran paket Database Description).',
      },
      {
        cmd: 'show interfaces GigabitEthernet0/1 | include MTU',
        output: `MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec`,
        clue: 'R1 memakai IP MTU 1500 byte.',
      },
      {
        cmd: 'show running-config interface GigabitEthernet0/1',
        output: `interface GigabitEthernet0/1
 ip address 10.0.12.1 255.255.255.252
 ip ospf network point-to-point
! Peer R2 dilaporkan memiliki jumbo mtu 9000`,
        clue: 'Terindikasi perbedaan MTU antara R1 (1500) dan R2 (9000).',
      },
      {
        cmd: 'ping 10.0.12.2 size 1500 df-bit',
        output: `Sending 5, 1500-byte ICMP Echos to 10.0.12.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5)`,
      },
    ],
    rootCauseOptions: [
      'Area ID pada R1 dan R2 berbeda sehingga Hello ditolak',
      'IP MTU mismatch antara R1 (1500) dan R2 (9000) menggagalkan fase pertukaran DBD OSPF',
      'Authentication password OSPF tidak cocok',
      'Link fisik GigabitEthernet0/1 dalam kondisi err-disabled',
    ],
    correctRootCauseIndex: 1,
    fixCommands: [
      'configure terminal',
      'interface GigabitEthernet0/1',
      'ip ospf mtu-ignore',
    ],
    fixValidator: ['ip ospf mtu-ignore', 'mtu 1500'],
    verificationOutput: `[Simulated Output]
%OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on GigabitEthernet0/1 from EXSTART to FULL, Neighbor Down: Dead timer expired -> Loading Done -> FULL
R1# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/  -        00:00:38    10.0.12.2       GigabitEthernet0/1`,
    explanation:
      'OSPF membandingkan nilai IP MTU dalam paket DBD saat state EXSTART. Menyelaraskan MTU pada kedua ujung (best practice, mis. `mtu 1500` atau `ip mtu 1500`) atau workaround sementara `ip ospf mtu-ignore` akan membawa adjacency ke state FULL.',
  },
  {
    id: 'tk-vlan-trunk',
    cert: 'CCNA',
    title: 'PC VLAN 20 Gagal Ping Default Gateway di ROAS',
    severity: 'High',
    domain: 'Switching',
    symptom:
      'Pengguna di departemen Engineering (VLAN 20) tidak dapat mengakses server maupun default gateway 192.168.20.1. Sementara pengguna Sales (VLAN 10) bekerja normal.',
    topologySummary: 'PC-Eng (VLAN 20) → SW1 Gi0/1 (Trunk) → R1 Gi0/0.20',
    nodes: [
      { id: 'pc', label: 'PC-Eng', type: 'pc', x: 110, y: 110, sublabel: '192.168.20.10/24' },
      { id: 'sw', label: 'SW1', type: 'l2switch', x: 320, y: 110, sublabel: 'Trunk Gi0/1' },
      { id: 'r1', label: 'R1', type: 'router', x: 530, y: 110, sublabel: 'Gi0/0.20 (.20.1)' },
    ],
    links: [
      { from: 'pc', to: 'sw', label: 'Access V20' },
      { from: 'sw', to: 'r1', label: 'Trunk Missing V20', highlight: true },
    ],
    diagnosticCommands: [
      {
        cmd: 'show vlan brief',
        output: `VLAN Name                             Status    Ports
10   SALES                            active    Fa0/1, Fa0/2
20   ENGINEERING                      active    Fa0/3, Fa0/4`,
      },
      {
        cmd: 'show interfaces trunk',
        output: `Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      999
Port        Vlans allowed on trunk
Gi0/1       10,999`,
        clue: 'VLAN 20 tidak tercantum pada daftar allowed VLAN di trunk Gi0/1!',
      },
      {
        cmd: 'show ip interface brief',
        output: `GigabitEthernet0/0.10   192.168.10.1   YES manual up    up
GigabitEthernet0/0.20   192.168.20.1   YES manual up    up`,
      },
    ],
    rootCauseOptions: [
      'Subinterface Gi0/0.20 belum dikonfigurasi alamat IP',
      'VLAN 20 belum dibuat di database VLAN switch SW1',
      'VLAN 20 belum diizinkan pada perintah switchport trunk allowed vlan di SW1 Gi0/1',
      'PortFast belum diaktifkan di uplink Gi0/1',
    ],
    correctRootCauseIndex: 2,
    fixCommands: ['interface GigabitEthernet0/1', 'switchport trunk allowed vlan add 20'],
    fixValidator: ['allowed vlan add 20', 'allowed vlan 10,20'],
    verificationOutput: `[Simulated Output]
SW1# show interfaces trunk
Port        Vlans allowed on trunk
Gi0/1       10,20,999
PC-Eng> ping 192.168.20.1
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms`,
    explanation:
      'Semua konfigurasi router dan VLAN database sudah benar, tetapi daftar manual allowed VLAN pada link trunk SW1 Gi0/1 menghapus VLAN 20 sehingga frame tidak diteruskan ke router.',
  },
  {
    id: 'tk-bgp-idle',
    cert: 'CCNP_ENCOR',
    title: 'Sesi eBGP Peer ISP Stuck pada State Idle/Active',
    severity: 'High',
    domain: 'Routing',
    symptom:
      'Sesi eBGP menuju ISP-2 (AS 65200) pada alamat Loopback 2.2.2.2 tidak pernah mencapai Established walaupun rute statis ke 2.2.2.2 ada dan ping berhasil.',
    topologySummary: 'R1 (AS 65001, Lo0 1.1.1.1) ↔ ISP-2 (AS 65200, Lo0 2.2.2.2)',
    nodes: [
      { id: 'r1', label: 'R1', type: 'router', x: 180, y: 110, sublabel: 'AS 65001 · Lo0 1.1.1.1' },
      { id: 'isp', label: 'ISP-2', type: 'cloud', x: 460, y: 110, sublabel: 'AS 65200 · Lo0 2.2.2.2' },
    ],
    links: [{ from: 'r1', to: 'isp', label: 'eBGP Loopback TTL=1', highlight: true }],
    diagnosticCommands: [
      {
        cmd: 'show ip bgp summary',
        output: `Neighbor        V    AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
2.2.2.2         4 65200       0       0        1    0    0 never    Idle`,
        clue: 'Sesi eBGP tidak pernah menerima/mengirim OPEN (State Idle).',
      },
      {
        cmd: 'show running-config | section router bgp',
        output: `router bgp 65001
 neighbor 2.2.2.2 remote-as 65200
 neighbor 2.2.2.2 update-source Loopback0`,
        clue: 'Peering menuju Loopback tetapi `ebgp-multihop` tidak ada.',
      },
      {
        cmd: 'ping 2.2.2.2 source Loopback0',
        output: `Success rate is 100 percent (5/5)`,
      },
    ],
    rootCauseOptions: [
      'TCP port 179 diblokir oleh Spanning Tree',
      'Peering eBGP antar Loopback tidak menggunakan perintah ebgp-multihop sehingga gagal cek TTL/connectedness',
      'Perintah network belum ditambahkan pada BGP',
      'Local Preference belum dikonfigurasi',
    ],
    correctRootCauseIndex: 1,
    fixCommands: ['router bgp 65001', 'neighbor 2.2.2.2 ebgp-multihop 2'],
    fixValidator: ['ebgp-multihop'],
    verificationOutput: `[Simulated Output]
%BGP-5-ADJCHANGE: neighbor 2.2.2.2 Up
R1# show ip bgp summary
Neighbor        V    AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
2.2.2.2         4 65200      12      14       15    0    0 00:02:11        8`,
    explanation:
      'eBGP mewajibkan peer berada pada subnet directly connected dengan TTL 1. Ketika menggunakan alamat Loopback, `neighbor <ip> ebgp-multihop 2` diperlukan agar sesi BGP dapat diinisiasi.',
  },
  {
    id: 'tk-redist-loop',
    cert: 'CCIE',
    title: 'Sub-Optimal Routing & Loop pada Mutual Redistribution',
    severity: 'Critical',
    domain: 'Troubleshooting',
    symptom:
      'Setelah menambahkan boundary router kedua (R2) dengan mutual redistribution OSPF ↔ EIGRP, latensi ke jaringan 10.50.0.0/24 melonjak drastis dan traceroute memantul bolak-balik antar R1 dan R2.',
    topologySummary: 'OSPF Domain (AD 110) ↔ R1 & R2 (Mutual Redistribute) ↔ EIGRP Domain (AD 90/170)',
    nodes: [
      { id: 'ospf', label: 'OSPF Core', type: 'router', x: 110, y: 115, sublabel: 'AD 110' },
      { id: 'r1', label: 'R1 (ASBR)', type: 'router', x: 310, y: 65, sublabel: 'Redistribute No Tag' },
      { id: 'r2', label: 'R2 (ASBR)', type: 'router', x: 310, y: 165, sublabel: 'Redistribute No Tag' },
      { id: 'eigrp', label: 'EIGRP DC', type: 'router', x: 520, y: 115, sublabel: 'AD 90 / Ext 170' },
    ],
    links: [
      { from: 'ospf', to: 'r1', label: 'OSPF' },
      { from: 'ospf', to: 'r2', label: 'OSPF' },
      { from: 'r1', to: 'eigrp', label: 'EIGRP Ext 170', highlight: true },
      { from: 'r2', to: 'eigrp', label: 'Loop Feedback', highlight: true },
    ],
    diagnosticCommands: [
      {
        cmd: 'show ip route 10.50.0.0',
        output: `Known via "ospf 1", distance 110, metric 20, type extern 2
  * 10.0.12.1, via GigabitEthernet0/0 (seharusnya via EIGRP DC!)`,
        clue: 'R2 mempelajari prefix EIGRP External 10.50.0.0/24 melalui OSPF (AD 110 < AD 170).',
      },
      {
        cmd: 'show running-config | section router ospf|eigrp',
        output: `router ospf 1
 redistribute eigrp 100 subnets
router eigrp 100
 redistribute ospf 1 metric 10000 100 255 1 1500`,
        clue: 'Tidak ada route-map atau route-tag untuk menyaring umpan balik rute!',
      },
    ],
    rootCauseOptions: [
      'Wildcard mask OSPF tidak sesuai dengan subnet mask',
      'AD OSPF (110) lebih rendah dari EIGRP External (170) tanpa route-tag/filtering sehingga memicu feedback routing loop',
      'Router tidak mendukung dua proses routing bersamaan',
      'Interface Gig0/0 mengalami duplex mismatch',
    ],
    correctRootCauseIndex: 1,
    fixCommands: ['route-map EIGRP_TO_OSPF deny 10', 'match tag 110', 'set tag 90'],
    fixValidator: ['match tag', 'route-map', 'distance'],
    verificationOutput: `[Simulated Output]
R2# show ip route 10.50.0.0
Known via "eigrp 100", distance 170, type external
Traceroute stabil (2 hop) — routing loop berhasil dieliminasi.`,
    explanation:
      'Tanpa route-tag filtering atau penyesuaian Administrative Distance, prefix eksternal yang masuk ke OSPF (AD 110) selalu mengalahkan EIGRP External (AD 170) di boundary router kedua dan memicu loop.',
  },
];

export const LAB_TOPOLOGY_PRESETS: LabTopologyPreset[] = [
  {
    id: 'preset-basic-lan',
    name: '1. Basic LAN',
    cert: 'CCNA',
    category: 'Switching',
    description: 'LAN sederhana satu switch L2 menghubungkan PC, Server, dan Gateway Router.',
    nodes: [
      { id: 'r1', name: 'R1-GW', type: 'router', x: 350, y: 70, ip: '192.168.1.1', mask: '255.255.255.0', routingProtocol: 'Static', interfaceUp: true },
      { id: 'sw1', name: 'SW1-ACC', type: 'l2switch', x: 350, y: 185, ip: '192.168.1.2', mask: '255.255.255.0', vlan: 1, interfaceUp: true },
      { id: 'pc1', name: 'PC-1', type: 'pc', x: 180, y: 295, ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1', vlan: 1, interfaceUp: true },
      { id: 'srv1', name: 'SRV-1', type: 'server', x: 520, y: 295, ip: '192.168.1.50', mask: '255.255.255.0', gateway: '192.168.1.1', vlan: 1, interfaceUp: true },
    ],
    links: [
      { id: 'l1', from: 'r1', to: 'sw1', fromIntf: 'Gi0/0', toIntf: 'Gi0/1', up: true },
      { id: 'l2', from: 'sw1', to: 'pc1', fromIntf: 'Fa0/1', toIntf: 'Eth0', up: true },
      { id: 'l3', from: 'sw1', to: 'srv1', fromIntf: 'Fa0/2', toIntf: 'Eth0', up: true },
    ],
  },
  {
    id: 'preset-vlan-roas',
    name: '2. Inter-VLAN ROAS & Trunking',
    cert: 'CCNA',
    category: 'Switching',
    description: 'Segmentasi VLAN 10 (Sales) & VLAN 20 (Engineering) dengan trunk 802.1Q ke Router-on-a-Stick.',
    nodes: [
      { id: 'r1', name: 'R1-ROAS', type: 'router', x: 360, y: 65, ip: '192.168.10.1', mask: '255.255.255.0', routingProtocol: 'Static', interfaceUp: true },
      { id: 'sw1', name: 'SW1-DIST', type: 'l2switch', x: 360, y: 180, ip: '192.168.99.2', mask: '255.255.255.0', vlan: 99, interfaceUp: true },
      { id: 'pc1', name: 'PC-Sales', type: 'pc', x: 160, y: 295, ip: '192.168.10.10', mask: '255.255.255.0', gateway: '192.168.10.1', vlan: 10, interfaceUp: true },
      { id: 'pc2', name: 'PC-Eng', type: 'pc', x: 360, y: 295, ip: '192.168.20.10', mask: '255.255.255.0', gateway: '192.168.20.1', vlan: 20, interfaceUp: true },
      { id: 'ap1', name: 'AP-WLAN', type: 'ap', x: 560, y: 295, ip: '192.168.30.5', mask: '255.255.255.0', gateway: '192.168.30.1', vlan: 30, interfaceUp: true },
    ],
    links: [
      { id: 'l1', from: 'r1', to: 'sw1', fromIntf: 'Gi0/0', toIntf: 'Gi0/1', trunk: true, allowedVlans: '10,20,30,99', up: true },
      { id: 'l2', from: 'sw1', to: 'pc1', fromIntf: 'Fa0/1', toIntf: 'Eth0', up: true },
      { id: 'l3', from: 'sw1', to: 'pc2', fromIntf: 'Fa0/2', toIntf: 'Eth0', up: true },
      { id: 'l4', from: 'sw1', to: 'ap1', fromIntf: 'Fa0/3', toIntf: 'Gi0', trunk: true, allowedVlans: '30,99', up: true },
    ],
  },
  {
    id: 'preset-ospf-multi',
    name: '3. Multi-Area OSPF Enterprise',
    cert: 'CCNP_ENCOR',
    category: 'Routing',
    description: 'Backbone Area 0 menghubungkan ABR menuju Area 10 (Branch) dan Area 20 (Data Center).',
    nodes: [
      { id: 'r1', name: 'R1-ABR1', type: 'router', x: 220, y: 120, ip: '10.0.12.1', mask: '255.255.255.252', routingProtocol: 'OSPF', ospfArea: '0 / 10', interfaceUp: true },
      { id: 'r2', name: 'R2-CORE', type: 'router', x: 380, y: 80, ip: '10.0.12.2', mask: '255.255.255.252', routingProtocol: 'OSPF', ospfArea: '0', interfaceUp: true },
      { id: 'r3', name: 'R3-ABR2', type: 'router', x: 540, y: 120, ip: '10.0.23.2', mask: '255.255.255.252', routingProtocol: 'OSPF', ospfArea: '0 / 20', interfaceUp: true },
      { id: 'pc1', name: 'Branch-LAN', type: 'pc', x: 140, y: 265, ip: '10.10.1.10', mask: '255.255.255.0', gateway: '10.10.1.1', interfaceUp: true },
      { id: 'srv1', name: 'DC-App', type: 'server', x: 600, y: 265, ip: '10.20.1.50', mask: '255.255.255.0', gateway: '10.20.1.1', interfaceUp: true },
    ],
    links: [
      { id: 'l1', from: 'r1', to: 'r2', fromIntf: 'Gi0/0', toIntf: 'Gi0/0', up: true },
      { id: 'l2', from: 'r2', to: 'r3', fromIntf: 'Gi0/1', toIntf: 'Gi0/0', up: true },
      { id: 'l3', from: 'r1', to: 'pc1', fromIntf: 'Gi0/1', toIntf: 'Eth0', up: true },
      { id: 'l4', from: 'r3', to: 'srv1', fromIntf: 'Gi0/1', toIntf: 'Eth0', up: true },
    ],
  },
  {
    id: 'preset-bgp-dual-homed',
    name: '4. Dual-Homed Enterprise BGP WAN',
    cert: 'CCNP_ENARSI',
    category: 'WAN / BGP',
    description: 'Edge firewall & dual edge router terkoneksi ke dua ISP berbeda (AS 65100 & AS 65200) dengan BGP path control.',
    nodes: [
      { id: 'isp1', name: 'ISP-A (65100)', type: 'cloud', x: 200, y: 65, ip: '192.0.2.1', mask: '255.255.255.252', routingProtocol: 'BGP', asNumber: '65100', interfaceUp: true },
      { id: 'isp2', name: 'ISP-B (65200)', type: 'cloud', x: 520, y: 65, ip: '192.0.2.5', mask: '255.255.255.252', routingProtocol: 'BGP', asNumber: '65200', interfaceUp: true },
      { id: 'e1', name: 'EDGE-1', type: 'router', x: 200, y: 175, ip: '192.0.2.2', mask: '255.255.255.252', routingProtocol: 'BGP', asNumber: '65001', interfaceUp: true },
      { id: 'e2', name: 'EDGE-2', type: 'router', x: 520, y: 175, ip: '192.0.2.6', mask: '255.255.255.252', routingProtocol: 'BGP', asNumber: '65001', interfaceUp: true },
      { id: 'fw', name: 'NGFW-HA', type: 'firewall', x: 360, y: 270, ip: '10.0.0.1', mask: '255.255.255.0', routingProtocol: 'OSPF', interfaceUp: true },
    ],
    links: [
      { id: 'l1', from: 'isp1', to: 'e1', fromIntf: 'Gi0/0', toIntf: 'Gi0/0', up: true },
      { id: 'l2', from: 'isp2', to: 'e2', fromIntf: 'Gi0/0', toIntf: 'Gi0/0', up: true },
      { id: 'l3', from: 'e1', to: 'e2', fromIntf: 'Gi0/1', toIntf: 'Gi0/1', up: true },
      { id: 'l4', from: 'e1', to: 'fw', fromIntf: 'Gi0/2', toIntf: 'Eth1', up: true },
      { id: 'l5', from: 'e2', to: 'fw', fromIntf: 'Gi0/2', toIntf: 'Eth2', up: true },
    ],
  },
  {
    id: 'preset-campus-core',
    name: '5. Enterprise Campus Collapsed Core & VRF',
    cert: 'CCIE',
    category: 'Enterprise Design',
    description: 'High Availability Dual L3 Core Switch dengan EtherChannel LACP, HSRP, VRF isolasi, dan access layer redundan.',
    nodes: [
      { id: 'fw', name: 'Edge-FW', type: 'firewall', x: 360, y: 55, ip: '172.16.0.1', mask: '255.255.255.252', routingProtocol: 'OSPF', interfaceUp: true },
      { id: 'c1', name: 'CORE-1 (Act)', type: 'l3switch', x: 220, y: 165, ip: '10.10.10.2', mask: '255.255.255.0', routingProtocol: 'OSPF', ospfArea: '0', interfaceUp: true },
      { id: 'c2', name: 'CORE-2 (Stb)', type: 'l3switch', x: 500, y: 165, ip: '10.10.10.3', mask: '255.255.255.0', routingProtocol: 'OSPF', ospfArea: '0', interfaceUp: true },
      { id: 'a1', name: 'ACC-FL1', type: 'l2switch', x: 180, y: 295, ip: '10.10.99.11', mask: '255.255.255.0', vlan: 10, interfaceUp: true },
      { id: 'a2', name: 'ACC-FL2', type: 'l2switch', x: 540, y: 295, ip: '10.10.99.12', mask: '255.255.255.0', vlan: 20, interfaceUp: true },
    ],
    links: [
      { id: 'l1', from: 'fw', to: 'c1', fromIntf: 'Eth1', toIntf: 'Gi1/0/1', up: true },
      { id: 'l2', from: 'fw', to: 'c2', fromIntf: 'Eth2', toIntf: 'Gi1/0/1', up: true },
      { id: 'l3', from: 'c1', to: 'c2', fromIntf: 'Po1', toIntf: 'Po1', trunk: true, allowedVlans: '10,20,99', up: true },
      { id: 'l4', from: 'c1', to: 'a1', fromIntf: 'Gi1/0/2', toIntf: 'Gi0/1', trunk: true, allowedVlans: '10,99', up: true },
      { id: 'l5', from: 'c2', to: 'a1', fromIntf: 'Gi1/0/2', toIntf: 'Gi0/2', trunk: true, allowedVlans: '10,99', up: true },
      { id: 'l6', from: 'c1', to: 'a2', fromIntf: 'Gi1/0/3', toIntf: 'Gi0/1', trunk: true, allowedVlans: '20,99', up: true },
      { id: 'l7', from: 'c2', to: 'a2', fromIntf: 'Gi1/0/3', toIntf: 'Gi0/2', trunk: true, allowedVlans: '20,99', up: true },
    ],
  },
];

export const EXTERNAL_LAB_PLATFORMS = [
  {
    name: 'Cisco Packet Tracer',
    level: 'CCNA',
    notes: 'Simulator visual resmi Cisco untuk latihan CCNA, VLAN, STP, OSPF dasar, ACL, NAT, dan wireless.',
    exportHint: 'Cocok untuk verifikasi topologi Basic LAN & Inter-VLAN ROAS.',
  },
  {
    name: 'GNS3',
    level: 'CCNP / CCIE',
    notes: 'Platform emulasi lokal/server untuk mengintegrasikan image legal IOSv, IOSvL2, CSR1000v, dan Docker.',
    exportHint: 'Gunakan konfigurasi CLI dari aplikasi ini langsung pada node IOSv/CSR1000v Anda.',
  },
  {
    name: 'EVE-NG',
    level: 'CCNP / CCIE',
    notes: 'Emulator lab berbasis web multi-vendor populer untuk persiapan lab ENARSI & CCIE Enterprise.',
    exportHint: 'Ideal untuk skenario BGP Route Reflector, MPLS L3VPN, dan DMVPN.',
  },
  {
    name: 'Cisco Modeling Labs (CML)',
    level: 'CCNA → CCIE',
    notes: 'Platform emulasi berlisensi resmi Cisco dengan image reference IOSv, Catalyst 8000v, NX-OSv, dan ASAv.',
    exportHint: 'Paling akurat untuk sintaks IOS-XE 17.x dan NETCONF/RESTCONF/YANG.',
  },
  {
    name: 'Containerlab',
    level: 'Automation / DevNet',
    notes: 'Framework deklaratif YAML untuk lab jaringan berbasis container (routing stack, Ansible, gNMI, telemetry).',
    exportHint: 'Terbaik untuk menguji pipeline CI/CD dan Infrastructure as Code.',
  },
];
