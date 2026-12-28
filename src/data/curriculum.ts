import { CurriculumModule } from '../types';

export const CERT_METADATA = {
  CCNA: {
    code: 'CCNA 200-301',
    name: 'Cisco Certified Network Associate',
    shortName: 'CCNA',
    level: 'Level 1 · Fundamental → Associate',
    blueprintRef: 'Referensi Blueprint Publik CCNA 200-301 v1.1',
    description:
      'Pondasi wajib rekayasa jaringan enterprise: OSI/TCP-IP, subnetting, VLAN/STP/EtherChannel, routing statis & OSPF single-area, layanan IP, keamanan L2/L3, dan otomasi dasar.',
  },
  CCNP_ENCOR: {
    code: 'ENCOR 350-401',
    name: 'CCNP Enterprise Core',
    shortName: 'ENCOR',
    level: 'Level 2 · Core Professional',
    blueprintRef: 'Referensi Blueprint Publik ENCOR 350-401 v1.1',
    description:
      'Arsitektur dual-stack enterprise, virtualisasi (VRF/LISP/VXLAN), infrastruktur L2/L3 lanjutan (OSPF/EIGRP/BGP), wireless, QoS, assurance, SD-WAN/SD-Access, serta NETCONF/RESTCONF/YANG.',
  },
  CCNP_ENARSI: {
    code: 'ENARSI 300-410',
    name: 'CCNP Enterprise Advanced Routing',
    shortName: 'ENARSI',
    level: 'Level 2 · Concentration Professional',
    blueprintRef: 'Referensi Blueprint Publik ENARSI 300-410 v1.1',
    description:
      'Fokus mendalam pada routing kompleks, redistribution, route filtering (prefix-list/route-map), PBR, BGP attributes & communities, VRF-Lite, MPLS fundamentals, DMVPN, dan troubleshooting.',
  },
  CCIE: {
    code: 'CCIE Enterprise Infrastructure',
    name: 'CCIE Enterprise Infrastructure',
    shortName: 'CCIE EI',
    level: 'Level 3 · Expert Architect',
    blueprintRef: 'Referensi Blueprint Publik CCIE EI v1.1',
    description:
      'Tingkat expert: desain jaringan enterprise berskala besar, BGP Route Reflector & Confederation, IS-IS, MPLS L3VPN, Multicast PIM-SM, High Availability, Infrastructure as Code, dan troubleshooting multi-perangkat.',
  },
} as const;

export const OFFICIAL_REFERENCES = [
  {
    title: 'Cisco Learning Network — Exam Topics',
    url: 'https://learningnetwork.cisco.com/s/certifications',
    version: 'Blueprint Publik Terkini (v1.1)',
    updatedAt: '2026',
    topics: 'CCNA 200-301, ENCOR 350-401, ENARSI 300-410, CCIE Enterprise Infrastructure',
  },
  {
    title: 'Cisco IOS XE Configuration Guides',
    url: 'https://www.cisco.com/c/en/us/support/ios-nx-os-software/ios-xe-17/products-installation-and-configuration-guides-list.html',
    version: 'IOS-XE 17.x',
    updatedAt: '2026',
    topics: 'Switching, OSPF, EIGRP, BGP, VRF, QoS, Security, Programmability',
  },
  {
    title: 'IETF RFC 2328 — OSPF Version 2',
    url: 'https://datatracker.ietf.org/doc/html/rfc2328',
    version: 'STD 54',
    updatedAt: 'Standard',
    topics: 'OSPFv2 adjacency states, LSA types, SPF calculation',
  },
  {
    title: 'IETF RFC 4271 — Border Gateway Protocol 4',
    url: 'https://datatracker.ietf.org/doc/html/rfc4271',
    version: 'RFC 4271',
    updatedAt: 'Standard',
    topics: 'BGP-4 FSM, path attributes, best-path selection',
  },
  {
    title: 'IETF RFC 7950 — YANG 1.1 Data Modeling Language',
    url: 'https://datatracker.ietf.org/doc/html/rfc7950',
    version: 'RFC 7950',
    updatedAt: 'Standard',
    topics: 'Model-driven telemetry, NETCONF/RESTCONF schemas',
  },
];

export const CURRICULUM_MODULES: CurriculumModule[] = [
  // ==================== CCNA 200-301 ====================
  {
    id: 'ccna-m1',
    cert: 'CCNA',
    code: '1.0',
    title: 'Network Fundamentals',
    weightPercent: '20%',
    description: 'Model OSI/TCP-IP, Ethernet, ARP, IPv4/IPv6, subnetting & VLSM, pengkabelan, dan topologi enterprise.',
    lessons: [
      {
        id: 'ccna-1-1',
        moduleId: 'ccna-m1',
        cert: 'CCNA',
        domain: 'Fundamentals',
        title: 'Arsitektur OSI, TCP/IP, dan Aliran Enkapsulasi Data',
        durationMin: 30,
        skillLevel: 'Beginner',
        platformNote: 'Berlaku universal pada seluruh perangkat jaringan IP & Ethernet.',
        objectives: [
          'Memetakan 7 lapisan OSI ke 4 lapisan model TCP/IP beserta fungsi PDU masing-masing.',
          'Menjelaskan proses enkapsulasi dan de-enkapsulasi dari Application Data hingga Frame Ethernet.',
          'Membedakan karakteristik TCP (connection-oriented) dan UDP (connectionless).',
        ],
        theory: [
          'Model OSI memecah komunikasi jaringan menjadi 7 lapisan: Physical, Data Link, Network, Transport, Session, Presentation, dan Application. Dalam praktik rekayasa modern, protokol beroperasi di atas model TCP/IP (Network Interface, Internet, Transport, Application).',
          'Setiap lapisan menambahkan header (dan trailer pada Data Link) saat paket turun menuju media transmisi — proses ini disebut enkapsulasi. PDU berturut-turut adalah Data → Segment (L4) → Packet (L3) → Frame (L2) → Bit (L1).',
          'Router melakukan lookup pada header Layer 3 (IPv4/IPv6 Destination Address) untuk menentukan next-hop, namun selalu menulis ulang header Layer 2 (Source/Destination MAC) pada setiap hop router!',
        ],
        technicalExplanation:
          'Saat Host A (192.168.10.10) mengirim paket ke Server (10.20.30.50) melewati router default gateway: Destination IP tetap 10.20.30.50 sepanjang perjalanan, tetapi Destination MAC pada frame Ethernet di segmen LAN adalah MAC milik interface default gateway (dicari lewat ARP).',
        diagram: {
          title: 'Aliran L2 vs L3 Hop-by-Hop',
          caption: 'IP tujuan tetap konstan end-to-end, sementara MAC sumber & tujuan berubah pada setiap router hop.',
          nodes: [
            { id: 'pc1', label: 'PC-A', type: 'pc', x: 70, y: 120, sublabel: '192.168.10.10/24' },
            { id: 'sw1', label: 'SW1', type: 'l2switch', x: 205, y: 120, sublabel: 'L2 Forwarding' },
            { id: 'r1', label: 'R1 (GW)', type: 'router', x: 350, y: 120, sublabel: '.10.1 / 172.16.0.1' },
            { id: 'r2', label: 'R2', type: 'router', x: 500, y: 120, sublabel: '172.16.0.2 / 10.20.30.1' },
            { id: 'srv', label: 'Server', type: 'server', x: 640, y: 120, sublabel: '10.20.30.50/24' },
          ],
          links: [
            { from: 'pc1', to: 'sw1', label: 'MAC GW' },
            { from: 'sw1', to: 'r1', label: 'Frame L2' },
            { from: 'r1', to: 'r2', label: 'New L2 Header', highlight: true },
            { from: 'r2', to: 'srv', label: 'MAC Server' },
          ],
        },
        configuration: {
          label: 'Verifikasi ARP & Interface L2/L3',
          platform: 'Cisco IOS / IOS-XE 17.x',
          code: `R1# show ip arp
R1# show interfaces GigabitEthernet0/0
R1# show mac address-table dynamic`,
        },
        simulatedOutput: {
          command: 'R1# show ip arp',
          output: `Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  192.168.10.1            -   0050.7966.6801  ARPA   GigabitEthernet0/0
Internet  192.168.10.10           4   aabb.cc00.1100  ARPA   GigabitEthernet0/0`,
          note: '[Simulated Output] Age "-" menandakan alamat IP lokal milik router itu sendiri.',
        },
        verificationCommands: ['show ip arp', 'show interfaces status', 'show ip interface brief', 'show tcp brief'],
        troubleshootingTips: [
          'Jika PC dapat ping default gateway tetapi gagal mencapai subnet jauh, periksa routing table pada router dan default gateway pada tujuan.',
          'Output CRC error atau late collision pada show interfaces mengindikasikan masalah Layer 1 (kabel) atau duplex mismatch.',
        ],
        practicalTask: 'Buka menu CLI Trainer, periksa output `show ip interface brief` dan verifikasi status UP/UP pada interface Gi0/0.',
        quiz: [
          {
            question: 'Field header manakah yang ditulis ulang oleh router saat meneruskan paket IPv4 ke segmen jaringan berikutnya?',
            options: ['Source & Destination IP', 'Source & Destination MAC (L2 Header)', 'TCP Destination Port', 'Payload Application Data'],
            correctIndex: 1,
            explanation: 'Router selalu melakukan de-enkapsulasi Frame L2 lama dan membentuk Frame L2 baru dengan MAC sumber interface keluar dan MAC tujuan next-hop. IP tujuan tetap sama (kecuali ada NAT).',
          },
        ],
        references: [
          {
            title: 'Cisco Learning Network — CCNA 200-301 Domain 1.0',
            url: 'https://learningnetwork.cisco.com/s/ccna-exam-topics',
            version: 'v1.1',
            updatedAt: '2026',
            topics: 'Network Fundamentals, TCP/UDP, OSI/TCP-IP',
          },
        ],
      },
      {
        id: 'ccna-1-2',
        moduleId: 'ccna-m1',
        cert: 'CCNA',
        domain: 'Fundamentals',
        title: 'IPv4 Subnetting, VLSM, dan Dasar IPv6',
        durationMin: 40,
        skillLevel: 'Beginner',
        platformNote: 'IOS & IOS-XE mendukung penuh dual-stack IPv4 dan IPv6.',
        objectives: [
          'Menghitung Network ID, Broadcast, First/Last Usable Host, dan Wildcard Mask secara cepat.',
          'Merancang alokasi alamat Variable Length Subnet Mask (VLSM) dari kebutuhan terbesar ke terkecil.',
          'Mengidentifikasi format alamat IPv6 Global Unicast (2000::/3), Link-Local (FE80::/10), dan kompresi nol.',
        ],
        theory: [
          'Alamat IPv4 terdiri dari 32 bit yang dibagi menjadi 4 oktet. Notasi CIDR `/n` menentukan jumlah bit network. Sisa bit `h = 32 - n` menentukan total alamat `2^h` dan host usable `2^h - 2` (kecuali `/31` point-to-point RFC 3021 dan `/32` host route).',
          'VLSM meminimalkan pemborosan IP dengan mengalokasikan blok subnet terbesar lebih dahulu (mis. LAN 100 host → `/25`, LAN 25 host → `/27`, link WAN point-to-point → `/30` atau `/31`).',
          'IPv6 menggunakan 128 bit heksadesimal. Aturan kompresi: hilangkan leading zero pada tiap hextet, dan ganti satu rangkaian blok nol terpanjang dengan `::` (hanya boleh sekali).',
        ],
        technicalExplanation:
          'Wildcard mask adalah kebalikan bit dari subnet mask (255.255.255.255 - subnet mask). Digunakan secara luas pada ACL, OSPF network statement, dan EIGRP. Contoh: /26 = 255.255.255.192 → Wildcard 0.0.0.63.',
        configuration: {
          label: 'Konfigurasi Dual-Stack IPv4 + IPv6 pada IOS-XE',
          platform: 'Cisco IOS-XE 17.x',
          code: `R1(config)# ipv6 unicast-routing
R1(config)# interface GigabitEthernet0/0
R1(config-if)# description LAN_USER_VLAN10
R1(config-if)# ip address 192.168.10.1 255.255.255.192
R1(config-if)# ipv6 address 2001:db8:acad:10::1/64
R1(config-if)# ipv6 address fe80::1 link-local
R1(config-if)# no shutdown`,
        },
        simulatedOutput: {
          command: 'R1# show ipv6 interface brief',
          output: `GigabitEthernet0/0     [up/up]
    FE80::1
    2001:DB8:ACAD:10::1
GigabitEthernet0/1     [administratively down/down]
    unassigned`,
          note: '[Simulated Output] Perintah `ipv6 unicast-routing` wajib diaktifkan agar router meneruskan paket IPv6.',
        },
        verificationCommands: ['show ip interface brief', 'show ipv6 interface brief', 'show ipv6 route'],
        troubleshootingTips: [
          'Pastikan tidak ada overlap subnet di antara dua interface router berbeda.',
          'Jika IPv6 SLAAC gagal pada klien, periksa apakah `ipv6 unicast-routing` sudah aktif sehingga router mengirim Router Advertisement (RA).',
        ],
        practicalTask: 'Gunakan fitur Subnetting Trainer untuk menyelesaikan minimal 5 soal mode CCNA Exam dan hitung kebutuhan VLSM 120, 50, dan 2 host.',
        quiz: [
          {
            question: 'Berapa jumlah usable host pada subnet 10.20.40.128/26 dan berapakah wildcard mask-nya?',
            options: ['62 host · wildcard 0.0.0.63', '64 host · wildcard 0.0.0.63', '30 host · wildcard 0.0.0.31', '126 host · wildcard 0.0.0.127'],
            correctIndex: 0,
            explanation: '/26 menyisakan 6 bit host: 2^6 - 2 = 62 usable host. Subnet mask adalah 255.255.255.192, sehingga wildcard = 255 - 192 = 63 (0.0.0.63).',
          },
        ],
        references: [
          {
            title: 'IETF RFC 3021 — Using 31-Bit Prefixes on IPv4 Point-to-Point Links',
            url: 'https://datatracker.ietf.org/doc/html/rfc3021',
            updatedAt: 'Standard',
            topics: 'IPv4 /31 point-to-point subnetting',
          },
        ],
      },
    ],
  },
  {
    id: 'ccna-m2',
    cert: 'CCNA',
    code: '2.0',
    title: 'Network Access',
    weightPercent: '20%',
    description: 'VLAN, Trunk 802.1Q, Native VLAN, Inter-VLAN ROAS, STP/RSTP, EtherChannel LACP, dan arsitektur Wireless.',
    prerequisiteModuleId: 'ccna-m1',
    lessons: [
      {
        id: 'ccna-2-1',
        moduleId: 'ccna-m2',
        cert: 'CCNA',
        domain: 'Switching',
        title: 'VLAN, Trunk 802.1Q, dan Router-on-a-Stick (ROAS)',
        durationMin: 35,
        skillLevel: 'Beginner',
        platformNote: 'Pada Catalyst 2960 (L2) vs Catalyst 9300 (IOS-XE L3), trunk encapsulation default modern adalah 802.1Q.',
        objectives: [
          'Membuat VLAN data/voice dan memetakan access port dengan benar.',
          'Mengonfigurasi trunk 802.1Q termasuk Native VLAN mismatch prevention.',
          'Menerapkan Inter-VLAN routing dengan subinterface Router-on-a-Stick.',
        ],
        theory: [
          'VLAN memecah satu switch fisik menjadi beberapa broadcast domain terpisah. Frame pada link trunk diberi tag IEEE 802.1Q sebesar 4 byte (TPID 0x8100, PCP, DEI, dan VLAN ID 12-bit).',
          'Native VLAN adalah satu-satunya VLAN yang frame-nya dikirim tanpa tag di link trunk. Kedua ujung trunk wajib memiliki Native VLAN yang identik; praktik terbaik keamanan adalah memindahkannya ke VLAN tidak terpakai (mis. VLAN 999) selain VLAN 1.',
          'Router-on-a-Stick menggunakan satu link trunk fisik dari switch ke router yang dibagi menjadi beberapa logical subinterface (`Gi0/0.10`, `Gi0/0.20`), masing-masing menggunakan `encapsulation dot1Q <vlan-id>`.',
        ],
        technicalExplanation:
          'Pada Catalyst lawas (mis. 3560/3750), jalankan `switchport trunk encapsulation dot1q` sebelum `switchport mode trunk`. Pada Catalyst IOS-XE modern (9200/9300) hanya mendukung 802.1Q sehingga perintah tersebut tidak diperlukan.',
        diagram: {
          title: 'Topologi Router-on-a-Stick (802.1Q Trunk)',
          caption: 'Satu interface fisik router melayani gateway VLAN 10 dan VLAN 20 melalui subinterface bertag.',
          nodes: [
            { id: 'r1', label: 'R1 (ROAS)', type: 'router', x: 355, y: 55, sublabel: 'Gi0/0.10 & .20' },
            { id: 'sw1', label: 'SW1', type: 'l2switch', x: 355, y: 155, sublabel: 'Gi0/1 Trunk 10,20' },
            { id: 'pc1', label: 'PC-Sales', type: 'pc', x: 185, y: 215, sublabel: 'VLAN 10 (.10.10)' },
            { id: 'pc2', label: 'PC-Eng', type: 'pc', x: 525, y: 215, sublabel: 'VLAN 20 (.20.10)' },
          ],
          links: [
            { from: 'r1', to: 'sw1', label: '802.1Q Trunk', highlight: true },
            { from: 'sw1', to: 'pc1', label: 'Access VLAN 10' },
            { from: 'sw1', to: 'pc2', label: 'Access VLAN 20' },
          ],
        },
        configuration: {
          label: 'Konfigurasi Switch Trunk & Subinterface Router',
          platform: 'Cisco IOS / IOS-XE',
          code: `! --- Pada Switch SW1 ---
SW1(config)# vlan 10
SW1(config-vlan)# name SALES
SW1(config)# vlan 20
SW1(config-vlan)# name ENGINEERING
SW1(config)# vlan 999
SW1(config-vlan)# name NATIVE_UNUSED
SW1(config)# interface range Fa0/1 - 10
SW1(config-if-range)# switchport mode access
SW1(config-if-range)# switchport access vlan 10
SW1(config-if-range)# spanning-tree portfast
SW1(config)# interface GigabitEthernet0/1
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk native vlan 999
SW1(config-if)# switchport trunk allowed vlan 10,20,999

! --- Pada Router R1 ---
R1(config)# interface GigabitEthernet0/0
R1(config-if)# no shutdown
R1(config)# interface GigabitEthernet0/0.10
R1(config-subif)# encapsulation dot1Q 10
R1(config-subif)# ip address 192.168.10.1 255.255.255.0
R1(config)# interface GigabitEthernet0/0.20
R1(config-subif)# encapsulation dot1Q 20
R1(config-subif)# ip address 192.168.20.1 255.255.255.0`,
        },
        simulatedOutput: {
          command: 'SW1# show interfaces trunk',
          output: `Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      999

Port        Vlans allowed on trunk
Gi0/1       10,20,999

Port        Vlans in spanning tree forwarding state and not pruned
Gi0/1       10,20,999`,
          note: '[Simulated Output] Pastikan VLAN tujuan tercantum di baris allowed AND forwarding state.',
        },
        verificationCommands: ['show vlan brief', 'show interfaces trunk', 'show interfaces switchport', 'show ip route'],
        troubleshootingTips: [
          'Lupa menjalankan `no shutdown` pada physical interface induk Gi0/0 membuat seluruh subinterface ikut down.',
          'Jika Native VLAN tidak cocok antar switch, CDP akan menampilkan peringatan `%CDP-4-NATIVE_VLAN_MISMATCH`.',
        ],
        practicalTask: 'Lakukan skenario CLI Trainer "VLAN & 802.1Q Trunk" hingga semua check verifikasi hijau.',
        quiz: [
          {
            question: 'Mengapa disarankan memindahkan Native VLAN dari VLAN 1 ke VLAN yang tidak digunakan?',
            options: [
              'Mengurangi konsumsi CPU STP secara drastis',
              'Memitigasi serangan VLAN hopping dan menjaga isolasi trafik kontrol untagged',
              'Memperbesar MTU frame dari 1500 ke 9000 byte',
              'Mengaktifkan EtherChannel otomatis',
            ],
            correctIndex: 1,
            explanation: 'Memindahkan Native VLAN dari VLAN default 1 mengurangi risiko serangan double-tagging VLAN hopping dan memisahkan trafik data user dari trafik untagged.',
          },
        ],
        references: [
          {
            title: 'Cisco IOS XE Switching Configuration Guide',
            url: 'https://www.cisco.com/c/en/us/support/ios-nx-os-software/ios-xe-17/products-installation-and-configuration-guides-list.html',
            version: '17.x',
            updatedAt: '2026',
            topics: 'VLAN, IEEE 802.1Q Trunk, Inter-VLAN',
          },
        ],
      },
      {
        id: 'ccna-2-2',
        moduleId: 'ccna-m2',
        cert: 'CCNA',
        domain: 'Switching',
        title: 'Spanning Tree Protocol (RSTP) & EtherChannel LACP',
        durationMin: 35,
        skillLevel: 'Intermediate',
        platformNote: 'Default Catalyst modern adalah Rapid-PVST+ (802.1w per-VLAN).',
        objectives: [
          'Memahami pemilihan Root Bridge (Bridge ID = Priority + Extended System ID + MAC).',
          'Mengaktifkan PortFast dan BPDU Guard pada access port edge.',
          'Menggabungkan beberapa link fisik menggunakan LACP (active/passive) dengan konsistensi parameter.',
        ],
        theory: [
          'STP mencegah Layer 2 broadcast storm dengan memblokir link redundan. Rapid-PVST+ (802.1w) mempercepat konvergensi dari 30–50 detik menjadi sub-detik melalui proposal/agreement handshake.',
          'Root Bridge dipilih berdasarkan Bridge ID terendah. Atur secara eksplisit dengan `spanning-tree vlan X root primary` (priority 24576 atau lebih rendah dari root aktif) dan `root secondary` (28672).',
          'EtherChannel (Port-Channel) menggabungkan hingga 8 link aktif menjadi satu logical link. Gunakan standar terbuka **LACP (IEEE 802.3ad)** dengan mode `active-active` atau `active-passive`. Syarat bundel: speed, duplex, mode access/trunk, allowed VLAN, dan native VLAN harus sama persis.',
        ],
        technicalExplanation:
          'BPDU Guard selalu dipasangkan dengan PortFast di access port yang terhubung ke PC. Jika switch liar dihubungkan dan mengirim BPDU, port langsung masuk status `err-disable`.',
        configuration: {
          label: 'Rapid-PVST+ Root Bridge & LACP Port-Channel',
          platform: 'Cisco Catalyst IOS / IOS-XE',
          code: `SW1(config)# spanning-tree mode rapid-pvst
SW1(config)# spanning-tree vlan 10,20 root primary
SW1(config)# interface range Gi0/1 - 2
SW1(config-if-range)# channel-group 1 mode active
SW1(config-if-range)# exit
SW1(config)# interface Port-channel1
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk allowed vlan 10,20
SW1(config)# interface Fa0/5
SW1(config-if)# switchport mode access
SW1(config-if)# spanning-tree portfast
SW1(config-if)# spanning-tree bpduguard enable`,
        },
        simulatedOutput: {
          command: 'SW1# show etherchannel summary',
          output: `Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi0/1(P)    Gi0/2(P)`,
          note: '[Simulated Output] Kode (SU) = Layer 2 In-use, (P) = Bundled. Jika muncul (I) atau (s), periksa mismatch mode/VLAN.',
        },
        verificationCommands: ['show spanning-tree summary', 'show spanning-tree root', 'show etherchannel summary'],
        troubleshootingTips: [
          'Dua sisi dengan mode `passive` sama-sama menunggu dan tidak akan pernah membentuk EtherChannel LACP.',
          'Jika port masuk `err-disable`, cek penyebab dengan `show interfaces status err-disabled`.',
        ],
        practicalTask: 'Selesaikan tiket troubleshooting EtherChannel dan Root Bridge STP pada menu Troubleshooting.',
        quiz: [
          {
            question: 'Kombinasi mode LACP manakah yang GAGAL membentuk Port-Channel?',
            options: ['active ↔ active', 'active ↔ passive', 'passive ↔ passive', 'active ↔ active dengan native VLAN sama'],
            correctIndex: 2,
            explanation: 'Pada LACP, kedua sisi mode passive tidak mengirim paket LACPDU inisiasi, sehingga negosiasi tidak pernah terjadi.',
          },
        ],
        references: [
          {
            title: 'Cisco Validated Design — Campus LAN and Wireless',
            url: 'https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-campus-lan-wlan-design-guide.html',
            updatedAt: '2026',
            topics: 'STP, RSTP, LACP, Campus Redundancy',
          },
        ],
      },
    ],
  },
  {
    id: 'ccna-m3',
    cert: 'CCNA',
    code: '3.0',
    title: 'IP Connectivity',
    weightPercent: '25%',
    description: 'Routing table lookup, AD vs Metric, Longest Prefix Match, Static/Floating Static, dan OSPFv2 Single-Area.',
    prerequisiteModuleId: 'ccna-m2',
    lessons: [
      {
        id: 'ccna-3-1',
        moduleId: 'ccna-m3',
        cert: 'CCNA',
        domain: 'Routing',
        title: 'Longest Prefix Match, Administrative Distance, dan OSPF Single-Area',
        durationMin: 40,
        skillLevel: 'Intermediate',
        platformNote: 'IOS-XE mengaktifkan OSPF melalui network statement atau per-interface (`ip ospf <pid> area <id>`).',
        objectives: [
          'Menentukan rute terpilih menggunakan aturan Longest Prefix Match (LPM) sebelum AD.',
          'Memahami tabel default Administrative Distance (Connected=0, Static=1, eBGP=20, EIGRP=90, OSPF=110, IS-IS=115, iBGP=200).',
          'Mengonfigurasi dan memverifikasi neighbor OSPFv2, Router ID, dan DR/BDR election.',
        ],
        theory: [
          'Saat router mencari tujuan di routing table, **Longest Prefix Match (LPM)** selalu menang terlebih dahulu (mis. `/28` mengalahkan `/24` walaupun `/24` berasal dari protokol ber-AD lebih rendah). Administrative Distance hanya digunakan saat dua protokol berbeda menawarkan **prefix yang persis sama**.',
          'OSPF (Open Shortest Path First) adalah protokol link-state menggunakan algoritma Dijkstra SPF. Neighbor harus cocok dalam: Area ID, Hello/Dead Timer, Subnet Mask, Authentication, Stub Flag, dan MTU (saat pertukaran DBD).',
          'Pada jaringan Broadcast Multi-Access (Ethernet), OSPF memilih DR (Designated Router) dan BDR (Backup DR) berdasarkan Priority tertinggi (0 = tidak ikut pemilihan), lalu Router ID tertinggi.',
        ],
        technicalExplanation:
          'Floating static route adalah static route backup dengan AD lebih besar dari rute dinamis (mis. `ip route 0.0.0.0 0.0.0.0 203.0.113.2 130` sebagai cadangan OSPF AD 110).',
        configuration: {
          label: 'Konfigurasi OSPFv2 Single-Area + Passive Interface',
          platform: 'Cisco IOS / IOS-XE',
          code: `R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config-router)# passive-interface GigabitEthernet0/0
R1(config-router)# network 192.168.10.0 0.0.0.255 area 0
R1(config-router)# network 10.0.12.0 0.0.0.3 area 0
R1(config-router)# default-information originate`,
        },
        simulatedOutput: {
          command: 'R1# show ip ospf neighbor',
          output: `Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:34    10.0.12.2       GigabitEthernet0/1`,
          note: '[Simulated Output] State FULL/DR menandakan adjacency penuh pada link broadcast.',
        },
        verificationCommands: ['show ip route', 'show ip ospf neighbor', 'show ip ospf interface brief', 'show ip protocols'],
        troubleshootingTips: [
          'Stuck di `EXSTART/EXCHANGE` hampir selalu menandakan IP MTU mismatch antara kedua neighbor.',
          'Stuck di `INIT` berarti satu sisi menerima Hello tetapi router-id-nya tidak terlihat kembali (ACL/firewall/unidirectional link).',
        ],
        practicalTask: 'Ubah cost dan area OSPF di modul Routing Trainer untuk melihat konvergensi rute.',
        quiz: [
          {
            question: 'Router memiliki rute OSPF ke 10.1.2.0/24 (AD 110) dan Static route ke 10.1.0.0/16 (AD 1). Paket menuju 10.1.2.55 akan memilih rute mana?',
            options: [
              'Static 10.1.0.0/16 karena AD 1 lebih kecil',
              'OSPF 10.1.2.0/24 karena Longest Prefix Match (/24 > /16)',
              'Load-balance kedua rute',
              'Paket di-drop',
            ],
            correctIndex: 1,
            explanation: 'Dalam IP forwarding, Longest Prefix Match (/24 lebih spesifik daripada /16) selalu dievaluasi sebelum Administrative Distance.',
          },
        ],
        references: [
          {
            title: 'IETF RFC 2328 — OSPF Version 2',
            url: 'https://datatracker.ietf.org/doc/html/rfc2328',
            updatedAt: 'Standard',
            topics: 'Neighbor states, SPF, DR/BDR, LSA',
          },
        ],
      },
    ],
  },
  {
    id: 'ccna-m4',
    cert: 'CCNA',
    code: '4.0',
    title: 'IP Services',
    weightPercent: '10%',
    description: 'NAT/PAT, DHCP Server/Relay, NTP, SNMPv3, Syslog, SSH, dan konsep dasar QoS.',
    prerequisiteModuleId: 'ccna-m3',
    lessons: [
      {
        id: 'ccna-4-1',
        moduleId: 'ccna-m4',
        cert: 'CCNA',
        domain: 'Services',
        title: 'NAT/PAT (Overload), DHCP, NTP, dan Syslog',
        durationMin: 30,
        skillLevel: 'Beginner',
        platformNote: 'IOS-XE modern mendukung NAT, NTPv4, dan SNMPv3 AES-128.',
        objectives: [
          'Mengonfigurasi Port Address Translation (PAT / NAT Overload) untuk akses internet LAN.',
          'Mengonfigurasi DHCP server atau DHCP relay (`ip helper-address`).',
          'Menyiapkan sinkronisasi waktu NTP dan pengiriman log terpusat Syslog.',
        ],
        theory: [
          'PAT (NAT Overload) memetakan banyak alamat IP privat (RFC 1918) ke satu alamat IP publik menggunakan kombinasi nomor port TCP/UDP unik sehingga menghemat ruang IPv4 publik.',
          'Pesan broadcast DHCP Discover tidak melewati router. Pada router gateway VLAN klien, pasang `ip helper-address <IP-DHCP-Server>` untuk meneruskan broadcast sebagai unicast UDP port 67.',
          'NTP memastikan timestamp konsisten di seluruh perangkat untuk korelasi log Syslog (Severity 0 Emergencies hingga 7 Debugging).',
        ],
        technicalExplanation:
          'Urutan pengecekan NAT: selalu pastikan `ip nat inside` pada interface LAN, `ip nat outside` pada interface WAN, serta ACL sumber mengizinkan subnet internal.',
        configuration: {
          label: 'PAT Overload + NTP + Syslog pada Edge Router',
          platform: 'Cisco IOS / IOS-XE',
          code: `R1(config)# access-list 10 permit 192.168.10.0 0.0.0.255
R1(config)# interface GigabitEthernet0/0
R1(config-if)# ip nat inside
R1(config)# interface GigabitEthernet0/1
R1(config-if)# ip nat outside
R1(config)# ip nat inside source list 10 interface GigabitEthernet0/1 overload
R1(config)# ntp server 10.100.1.10
R1(config)# logging host 10.100.1.20
R1(config)# logging trap informational`,
        },
        simulatedOutput: {
          command: 'R1# show ip nat translations',
          output: `Pro Inside global      Inside local       Outside local      Outside global
tcp 203.0.113.2:1024   192.168.10.10:5142 198.51.100.5:443   198.51.100.5:443`,
          note: '[Simulated Output] Inside local = IP privat klien; Inside global = IP publik hasil translasi.',
        },
        verificationCommands: ['show ip nat translations', 'show ip nat statistics', 'show ntp associations', 'show logging'],
        troubleshootingTips: [
          'Jika `show ip nat translations` kosong, periksa apakah `ip nat inside/outside` terpasang dan trafik cocok dengan ACL NAT.',
          'Gunakan `service timestamps log datetime msec` agar timestamp Syslog akurat hingga milidetik.',
        ],
        practicalTask: 'Verifikasi hasil translasi PAT di CLI Trainer dan identifikasi mana Inside Global vs Inside Local.',
        quiz: [
          {
            question: 'Level severity Syslog berapakah yang memiliki prioritas paling tinggi (paling kritis)?',
            options: ['7 (Debugging)', '6 (Informational)', '3 (Errors)', '0 (Emergencies)'],
            correctIndex: 3,
            explanation: 'Pada skala Syslog RFC 5424, angka semakin kecil berarti semakin kritis: 0 = Emergencies, 1 = Alerts, 2 = Critical, ..., 7 = Debugging.',
          },
        ],
        references: [
          {
            title: 'IETF RFC 5424 — The Syslog Protocol',
            url: 'https://datatracker.ietf.org/doc/html/rfc5424',
            updatedAt: 'Standard',
            topics: 'Syslog severity levels & formatting',
          },
        ],
      },
    ],
  },
  {
    id: 'ccna-m5',
    cert: 'CCNA',
    code: '5.0',
    title: 'Security Fundamentals',
    weightPercent: '15%',
    description: 'ACL Standard/Extended, Port Security, DHCP Snooping, Dynamic ARP Inspection (DAI), AAA, dan Hardening.',
    prerequisiteModuleId: 'ccna-m4',
    lessons: [
      {
        id: 'ccna-5-1',
        moduleId: 'ccna-m5',
        cert: 'CCNA',
        domain: 'Security',
        title: 'Extended ACL, Port Security, DHCP Snooping, dan DAI',
        durationMin: 35,
        skillLevel: 'Intermediate',
        platformNote: 'Catalyst L2/L3 mendukung DHCP Snooping + DAI untuk mencegah rogue DHCP & ARP spoofing.',
        objectives: [
          'Menempatkan Standard ACL sedekat mungkin dengan tujuan dan Extended ACL sedekat mungkin dengan sumber.',
          'Mengamankan port akses dengan Port Security, DHCP Snooping (trust/untrust), dan Dynamic ARP Inspection.',
        ],
        theory: [
          'Access Control List (ACL) dievaluasi top-down dan berakhir dengan **implicit deny any** yang tidak terlihat di konfigurasi. Extended ACL memeriksa source IP, destination IP, protokol (TCP/UDP/ICMP), dan port.',
          'DHCP Snooping membagi port switch menjadi Trusted (uplink menuju DHCP server sah) dan Untrusted (access port user), sekaligus membangun **DHCP Snooping Binding Table**.',
          'Dynamic ARP Inspection (DAI) menggunakan Binding Table tersebut untuk memvalidasi setiap paket ARP masuk di port untrusted sehingga memblokir serangan ARP poisoning/Man-in-the-Middle.',
        ],
        technicalExplanation:
          'Jangan lupa mengaktifkan `ip dhcp snooping` dan `ip dhcp snooping vlan <id>` serta menandai uplink sebagai `ip dhcp snooping trust` sebelum mengaktifkan DAI agar trafik sah tidak terblokir.',
        configuration: {
          label: 'Extended ACL & Layer 2 Security Hardening',
          platform: 'Cisco IOS / IOS-XE',
          code: `R1(config)# ip access-list extended BLOCK_TELNET
R1(config-ext-nacl)# deny tcp 192.168.10.0 0.0.0.255 any eq 23 log
R1(config-ext-nacl)# permit ip any any
R1(config)# interface GigabitEthernet0/0
R1(config-if)# ip access-group BLOCK_TELNET in

! --- Switch L2 Hardening ---
SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 10
SW1(config)# ip arp inspection vlan 10
SW1(config)# interface GigabitEthernet0/1
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# ip arp inspection trust
SW1(config)# interface Fa0/2
SW1(config-if)# switchport port-security
SW1(config-if)# switchport port-security maximum 2
SW1(config-if)# switchport port-security mac-address sticky
SW1(config-if)# switchport port-security violation restrict`,
        },
        simulatedOutput: {
          command: 'R1# show access-lists BLOCK_TELNET',
          output: `Extended IP access list BLOCK_TELNET
    10 deny tcp 192.168.10.0 0.0.0.255 any eq telnet log (14 matches)
    20 permit ip any any (1842 matches)`,
          note: '[Simulated Output] Hit counter matches sangat berguna untuk memverifikasi trafik mengenai ACE yang tepat.',
        },
        verificationCommands: ['show access-lists', 'show port-security interface Fa0/2', 'show ip dhcp snooping binding'],
        troubleshootingTips: [
          'Lupa menambahkan `permit ip any any` di akhir ACL menyebabkan seluruh trafik terblokir akibat implicit deny.',
          'Jika uplink DHCP belum di-trust, klien tidak akan mendapat alamat IP.',
        ],
        practicalTask: 'Analisis hit counter ACL pada skenario troubleshooting ACL blocking.',
        quiz: [
          {
            question: 'Fitur manakah yang membangun tabel binding IP-MAC-VLAN sebagai dasar kerja Dynamic ARP Inspection (DAI)?',
            options: ['Port Security', 'BPDU Guard', 'DHCP Snooping', 'Rapid-PVST+'],
            correctIndex: 2,
            explanation: 'DAI mencocokkan paket ARP terhadap DHCP Snooping Binding Table untuk memastikan pasangan IP-MAC valid pada port tersebut.',
          },
        ],
        references: [
          {
            title: 'Cisco Security Best Practices — Layer 2 Protection',
            url: 'https://www.cisco.com/c/en/us/support/ios-nx-os-software/ios-xe-17/products-installation-and-configuration-guides-list.html',
            updatedAt: '2026',
            topics: 'DHCP Snooping, DAI, Port Security, ACL',
          },
        ],
      },
    ],
  },
  {
    id: 'ccna-m6',
    cert: 'CCNA',
    code: '6.0',
    title: 'Automation and Programmability',
    weightPercent: '10%',
    description: 'SDN, Cisco Catalyst Center, REST API, JSON/YAML, Python dasar, dan Ansible fundamentals.',
    prerequisiteModuleId: 'ccna-m5',
    lessons: [
      {
        id: 'ccna-6-1',
        moduleId: 'ccna-m6',
        cert: 'CCNA',
        domain: 'Automation',
        title: 'Controller-Based Networking, REST API, JSON, dan Ansible',
        durationMin: 25,
        skillLevel: 'Beginner',
        platformNote: 'Catalyst Center (dulu DNA Center) menyediakan northbound REST API berbasis JSON.',
        objectives: [
          'Membedakan traditional CLI-based vs controller-based networking (Underlay, Overlay, Fabric).',
          'Memahami operasi CRUD HTTP (GET, POST, PUT, PATCH, DELETE) dan kode status HTTP.',
          'Membaca struktur data JSON dan YAML serta konsep idempotency pada Ansible.',
        ],
        theory: [
          'Dalam arsitektur SDN/Controller-based, Control Plane dipusatkan pada controller (mis. Cisco Catalyst Center) yang berkomunikasi ke perangkat melalui Southbound Interface (NETCONF/CLI/SSH) dan ke aplikasi otomasi melalui Northbound REST API.',
          'REST API memanfaatkan HTTP/HTTPS dengan format payload JSON (key-value pair, array, object). Idempotency berarti menjalankan playbook Ansible berulang kali menghasilkan konfigurasi akhir identik tanpa perubahan duplikat.',
        ],
        technicalExplanation:
          'Format data YAML menggunakan indentasi spasi (tidak boleh TAB) dan umum digunakan di Ansible Playbook, sedangkan JSON menggunakan kurung kurawal `{}` dan kurung siku `[]` untuk payload API.',
        configuration: {
          label: 'Contoh Payload JSON & Struktur Ansible Playbook (Konseptual)',
          platform: 'REST API / Ansible ios_config',
          code: `# --- contoh JSON response RESTCONF ---
{
  "Cisco-IOS-XE-native:interface": {
    "GigabitEthernet": [
      {
        "name": "0/0",
        "description": "UPLINK_TO_CORE",
        "ip": {
          "address": {
            "primary": { "address": "10.0.12.1", "mask": "255.255.255.252" }
          }
        }
      }
    ]
  }
}

# --- contoh playbook Ansible ---
- name: Configure NTP on IOS routers
  hosts: routers
  gather_facts: false
  tasks:
    - name: Set NTP server
      cisco.ios.ios_config:
        lines:
          - ntp server 10.100.1.10`,
        },
        verificationCommands: ['show platform software yang-management process', 'show netconf-yang sessions'],
        troubleshootingTips: [
          'Error HTTP 401 menandakan kegagalan autentikasi (token/kredensial); HTTP 404 menandakan URL endpoint salah.',
          'Pada YAML, selalu periksa konsistensi spasi indentasi karena tab menyebabkan syntax error.',
        ],
        practicalTask: 'Minta AI Network Tutor membuatkan skrip Python `requests` sederhana untuk membaca interface via RESTCONF.',
        quiz: [
          {
            question: 'HTTP method manakah yang digunakan pada REST API untuk memperbarui sebagian field pada resource yang sudah ada?',
            options: ['GET', 'DELETE', 'PATCH', 'HEAD'],
            correctIndex: 2,
            explanation: 'PATCH memperbarui sebagian atribut resource, sedangkan PUT mengganti keseluruhan resource, POST membuat resource baru, dan GET membaca data.',
          },
        ],
        references: [
          {
            title: 'Cisco DevNet — Programmability & RESTCONF Docs',
            url: 'https://developer.cisco.com/',
            updatedAt: '2026',
            topics: 'REST API, JSON, YAML, Ansible, Catalyst Center',
          },
        ],
      },
    ],
  },

  // ==================== CCNP ENCOR 350-401 ====================
  {
    id: 'encor-m1',
    cert: 'CCNP_ENCOR',
    code: '1.0–3.0',
    title: 'Architecture, Virtualization & Dual-Stack Infrastructure',
    weightPercent: '55%',
    description: 'Enterprise campus design, VRF-Lite, MSTP, FHRP (HSRP/VRRP/GLBP), OSPF/EIGRP lanjutan, dan eBGP dasar.',
    lessons: [
      {
        id: 'encor-1-1',
        moduleId: 'encor-m1',
        cert: 'CCNP_ENCOR',
        domain: 'Design',
        title: 'VRF-Lite, FHRP (HSRP), dan Dual-Stack Enterprise Design',
        durationMin: 45,
        skillLevel: 'Intermediate',
        platformNote: 'IOS-XE modern menggunakan perintah `vrf definition <name>` (bukan `ip vrf` legacy).',
        objectives: [
          'Memisahkan routing table beberapa tenant dalam satu router fisik menggunakan VRF-Lite.',
          'Mengonfigurasi HSRP dengan preemption, priority, dan IP SLA object tracking.',
          'Membandingkan desain Three-Tier vs Collapsed-Core dan underlay SD-Access.',
        ],
        theory: [
          'VRF-Lite (Virtual Routing and Forwarding) memungkinkan isolasi Control Plane & Data Plane antar departemen/tenant tanpa MPLS. Setiap VRF memiliki routing table dan CEF forwarding table terpisah sehingga alamat IP yang overlap dapat coexist dengan aman.',
          'FHRP (HSRP/VRRP) memberi redundansi default gateway dengan Virtual IP (VIP). Agar failover bekerja mulus saat link WAN putus (bukan hanya interface LAN down), pasangkan HSRP dengan **IP SLA + Track Object** untuk menurunkan priority router aktif.',
        ],
        technicalExplanation:
          'Pada IOS-XE, gunakan `vrf definition CUST_A` dengan `address-family ipv4`. Memasukkan interface ke VRF (`vrf forwarding CUST_A`) akan menghapus IP address yang sebelumnya terpasang sehingga IP wajib dikonfigurasi ulang setelahnya.',
        diagram: {
          title: 'HSRP Redundant Gateway + VRF Isolation',
          caption: 'D1 aktif melayani VIP 10.10.10.1 dengan IP SLA tracking ke uplink core.',
          nodes: [
            { id: 'core', label: 'Core R1', type: 'router', x: 355, y: 45, sublabel: '172.16.0.1' },
            { id: 'd1', label: 'DIST-1 (Active)', type: 'l3switch', x: 215, y: 125, sublabel: 'Pri 110 · Preempt' },
            { id: 'd2', label: 'DIST-2 (Standby)', type: 'l3switch', x: 495, y: 125, sublabel: 'Pri 100' },
            { id: 'acc', label: 'ACC-1', type: 'l2switch', x: 355, y: 205, sublabel: 'VLAN 10 · VIP .1' },
          ],
          links: [
            { from: 'core', to: 'd1', label: 'Track SLA', highlight: true },
            { from: 'core', to: 'd2', label: 'Backup' },
            { from: 'd1', to: 'acc', label: 'Trunk' },
            { from: 'd2', to: 'acc', label: 'Trunk', dashed: true },
          ],
        },
        configuration: {
          label: 'VRF-Lite & HSRP v2 + IP SLA Tracking',
          platform: 'Cisco IOS-XE 17.x',
          code: `vrf definition TENANT_CORP
 !
 address-family ipv4
 exit-address-family

interface GigabitEthernet0/0
 vrf forwarding TENANT_CORP
 ip address 10.10.10.2 255.255.255.0
 standby version 2
 standby 10 ip 10.10.10.1
 standby 10 priority 110
 standby 10 preempt
 standby 10 track 1 decrement 20

ip sla 1
 icmp-echo 172.16.0.1
 frequency 5
ip sla schedule 1 life forever start-time now
track 1 ip sla 1 reachability`,
        },
        simulatedOutput: {
          command: 'DIST-1# show standby brief',
          output: `Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0       10   110 P Active  local           10.10.10.3      10.10.10.1`,
          note: '[Simulated Output] Jika Track 1 menjadi Down, priority turun dari 110 ke 90 sehingga DIST-2 (100) mengambil alih.',
        },
        verificationCommands: ['show vrf detail', 'show ip route vrf TENANT_CORP', 'show standby brief', 'show track 1'],
        troubleshootingTips: [
          'HSRP v2 tidak kompatibel dengan HSRP v1 di segmen yang sama — pastikan versi identik.',
          'Jika router standby tidak pernah mengambil alih saat priority aktif turun, periksa apakah perintah `preempt` sudah terpasang.',
        ],
        practicalTask: 'Lakukan verifikasi VRF dan preemption HSRP pada lab Dual-Homed Enterprise di Network Lab.',
        quiz: [
          {
            question: 'Berapa decrement HSRP minimum agar DIST-1 (priority 110) melepas status Active ke DIST-2 (priority 100) saat track down?',
            options: ['Decrement 5', 'Decrement 10', 'Decrement 11 (menjadi 99 < 100)', 'Decrement 0'],
            correctIndex: 2,
            explanation: 'Priority baru harus lebih rendah dari standby (100). Decrement 10 menghasilkan tie (100 vs 100) yang ditentukan IP tertinggi; decrement 11 memastikan failover deterministik.',
          },
        ],
        references: [
          {
            title: 'Cisco ENCOR 350-401 Exam Topics',
            url: 'https://learningnetwork.cisco.com/s/encor-exam-topics',
            version: 'v1.1',
            updatedAt: '2026',
            topics: 'Architecture, VRF, FHRP, SD-Access, SD-WAN',
          },
        ],
      },
      {
        id: 'encor-1-2',
        moduleId: 'encor-m1',
        cert: 'CCNP_ENCOR',
        domain: 'Automation',
        title: 'Model-Driven Programmability: NETCONF, RESTCONF, YANG & Telemetry',
        durationMin: 40,
        skillLevel: 'Advanced',
        platformNote: 'IOS-XE 16.x/17.x mendukung penuh OpenConfig & Cisco-IOS-XE-native YANG models.',
        objectives: [
          'Membandingkan NETCONF (SSH port 830, XML) vs RESTCONF (HTTPS port 443, JSON/XML).',
          'Memahami model data YANG dan keunggulan Streaming Telemetry (gRPC/gNMI) dibanding SNMP polling.',
        ],
        theory: [
          'SNMP polling membebani CPU perangkat pada skala besar karena berbasis pull berkala. **Model-Driven Telemetry (MDT)** menggunakan pendekatan *push* (periodic atau on-change) langsung ke collector dengan payload terstruktur sesuai model YANG.',
          'NETCONF (port 830/TCP) menyediakan kandidat datastore (`candidate`, `running`, `startup`), transaksi atomic, dan rollback otomatis — ideal untuk perubahan jaringan skala besar yang aman.',
        ],
        technicalExplanation:
          'RESTCONF menggunakan HTTP verbs di atas HTTPS dan lebih ramah bagi integrasi web/Python, tetapi tidak memiliki fitur multi-datastore locking sekuat NETCONF.',
        configuration: {
          label: 'Mengaktifkan NETCONF-YANG & RESTCONF di IOS-XE',
          platform: 'Cisco IOS-XE 17.x',
          code: `R1(config)# aaa new-model
R1(config)# aaa authentication login default local
R1(config)# aaa authorization exec default local
R1(config)# username netadmin privilege 15 secret Str0ngP@ss!
R1(config)# ip http secure-server
R1(config)# netconf-yang
R1(config)# restconf`,
        },
        simulatedOutput: {
          command: 'R1# show platform software yang-management process',
          output: `confd            : Running
nesd             : Running
syncfd           : Running
ncsshd           : Running
dmiauthd         : Running
nginx            : Running
ndbmand          : Running`,
          note: '[Simulated Output] Proses `ncsshd` dan `nginx` wajib Running agar NETCONF dan RESTCONF melayani permintaan.',
        },
        verificationCommands: ['show platform software yang-management process', 'show netconf-yang sessions'],
        troubleshootingTips: [
          'Privilege level kurang dari 15 membuat sesi NETCONF/RESTCONF ditolak untuk mengubah konfigurasi.',
          'Pastikan `ip http secure-server` aktif untuk endpoint RESTCONF HTTPS.',
        ],
        practicalTask: 'Diskusikan perbedaan OpenConfig vs Cisco Native YANG dengan AI Network Tutor.',
        quiz: [
          {
            question: 'Port TCP default manakah yang digunakan protokol NETCONF di atas SSH?',
            options: ['22', '443', '830', '161'],
            correctIndex: 2,
            explanation: 'Sesuai RFC 6242, port default NETCONF over SSH adalah TCP 830.',
          },
        ],
        references: [
          {
            title: 'IETF RFC 7950 — YANG 1.1',
            url: 'https://datatracker.ietf.org/doc/html/rfc7950',
            updatedAt: 'Standard',
            topics: 'YANG schema, NETCONF, RESTCONF',
          },
        ],
      },
    ],
  },

  // ==================== CCNP ENARSI 300-410 ====================
  {
    id: 'enarsi-m1',
    cert: 'CCNP_ENARSI',
    code: '1.0',
    title: 'Layer 3 Technologies & Path Control',
    weightPercent: '35%',
    description: 'Redistribution mutual, route-map, prefix-list, PBR, EIGRP Named Mode, dan BGP Best-Path Manipulation.',
    lessons: [
      {
        id: 'enarsi-1-1',
        moduleId: 'enarsi-m1',
        cert: 'CCNP_ENARSI',
        domain: 'Routing',
        title: 'BGP Path Selection, Attributes, dan Route-Map Manipulation',
        durationMin: 45,
        skillLevel: 'Advanced',
        platformNote: 'Urutan BGP Best-Path pada IOS/IOS-XE adalah Weight → Local Pref → Locally Originated → AS-Path → Origin → MED → eBGP>iBGP.',
        objectives: [
          'Mengendalikan trafik **outbound** dengan Weight dan Local Preference.',
          'Memengaruhi trafik **inbound** dengan AS-Path Prepending dan MED.',
          'Menerapkan Prefix-List + Route-Map tanpa memblokir prefix sah akibat implicit deny.',
        ],
        theory: [
          'BGP adalah path-vector routing protocol (RFC 4271) yang menekankan kebijakan (policy) dibanding kecepatan link semata. Atribut BGP dikelompokkan menjadi Well-known Mandatory (AS_PATH, NEXT_HOP, ORIGIN), Well-known Discretionary (LOCAL_PREF, ATOMIC_AGGREGATE), Optional Transitive (COMMUNITY), dan Optional Non-Transitive (MED).',
          'Aturan emas kontrol trafik: **Weight** (lokal ke satu router, tertinggi menang) dan **Local Preference** (satu AS, default 100, tertinggi menang) digunakan untuk outbound. **AS-Path Prepend** (terpendek menang) dan **MED** (terendah menang antar AS tetangga yang sama) digunakan untuk memengaruhi inbound.',
        ],
        technicalExplanation:
          'Setiap route-map dievaluasi berdasarkan sequence number dari terkecil ke terbesar. Jangan lupa menambahkan sequence kosong permit (mis. `route-map SET_LP permit 20`) bila Anda hanya ingin mengubah atribut prefix tertentu dan tetap menerima prefix lain.',
        configuration: {
          label: 'Kontrol Outbound BGP dengan Prefix-List & Local Preference',
          platform: 'Cisco IOS-XE 17.x',
          code: `ip prefix-list CORP_EXIT seq 5 permit 198.51.100.0/24
!
route-map PREFER_ISP_A permit 10
 match ip address prefix-list CORP_EXIT
 set local-preference 200
route-map PREFER_ISP_A permit 20
!
router bgp 65001
 bgp log-neighbor-changes
 neighbor 192.0.2.1 remote-as 65100
 neighbor 192.0.2.1 route-map PREFER_ISP_A in
!
! Soft reset tanpa memutus sesi BGP:
! R1# clear ip bgp 192.0.2.1 soft in`,
        },
        simulatedOutput: {
          command: 'R1# show ip bgp 198.51.100.0/24',
          output: `BGP routing table entry for 198.51.100.0/24, version 12
Paths: (2 available, best #1, table default)
  65100
    192.0.2.1 from 192.0.2.1 (10.255.1.1)
      Origin IGP, metric 0, localpref 200, valid, external, best
  65200
    192.0.2.5 from 192.0.2.5 (10.255.2.2)
      Origin IGP, metric 0, localpref 100, valid, external`,
          note: '[Simulated Output] Path #1 terpilih karena Local Preference 200 > 100.',
        },
        verificationCommands: ['show ip bgp summary', 'show ip bgp', 'show route-map', 'show ip prefix-list'],
        troubleshootingTips: [
          'Setelah mengubah route-map BGP, perubahan tidak langsung berlaku pada rute lama sampai dilakukan `clear ip bgp <nbr> soft in/out`.',
          'Pastikan ada `permit 20` kosong pada route-map bila tidak ingin memblokir prefix lainnya.',
        ],
        practicalTask: 'Buka Routing Trainer tab BGP dan uji perubahan Weight, Local Pref, AS-Path, dan MED secara langsung.',
        quiz: [
          {
            question: 'Anda ingin seluruh router di dalam AS 65001 memilih keluar melalui ISP-A untuk prefix tertentu. Atribut BGP manakah yang paling tepat dimanipulasi?',
            options: ['Weight (inbound dari ISP-A)', 'Local Preference (inbound dari ISP-A)', 'MED (outbound ke ISP-A)', 'Origin Code'],
            correctIndex: 1,
            explanation: 'Local Preference bersifat well-known discretionary dan disebarkan ke seluruh neighbor iBGP di dalam AS, sedangkan Weight hanya berlaku lokal di satu router.',
          },
        ],
        references: [
          {
            title: 'IETF RFC 4271 — BGP-4',
            url: 'https://datatracker.ietf.org/doc/html/rfc4271',
            updatedAt: 'Standard',
            topics: 'BGP FSM, Attributes, Best-Path Selection',
          },
        ],
      },
      {
        id: 'enarsi-1-2',
        moduleId: 'enarsi-m1',
        cert: 'CCNP_ENARSI',
        domain: 'Troubleshooting',
        title: 'Mutual Route Redistribution & Pencegahan Routing Loop dengan Tagging',
        durationMin: 45,
        skillLevel: 'Expert',
        platformNote: 'Pada redistribute OSPF ke EIGRP wajib sertakan seed metric.',
        objectives: [
          'Mengidentifikasi bahaya domain loop dan sub-optimal routing pada 2-point mutual redistribution.',
          'Menerapkan Route Tagging + Route-Map deny untuk mencegah route feedback.',
        ],
        theory: [
          'Ketika dua boundary router melakukan mutual redistribution antara OSPF (AD 110) dan EIGRP (Internal 90, External 170), rute eksternal EIGRP yang masuk ke OSPF (AD 110) akan tampak lebih menarik dibanding EIGRP External asli (AD 170) di boundary router kedua — menyebabkan **sub-optimal routing dan loop permanen**.',
          'Solusi standar enterprise: tandai rute dengan **Route Tag** saat redistribusi satu arah, lalu tolak tag tersebut saat redistribusi balik, sekaligus sesuaikan AD (`distance eigrp 90 170` atau `distance ospf external 171`).',
        ],
        technicalExplanation:
          'Ingat: `redistribute` hanya mengambil rute yang **aktif terpasang di RIB (routing table)** milik protokol sumber ditambah connected interface yang di-cover oleh network statement protokol sumber.',
        configuration: {
          label: 'Mutual Redistribution dengan Route-Tagging Anti-Loop',
          platform: 'Cisco IOS / IOS-XE',
          code: `! Tandai EIGRP -> OSPF dengan Tag 90
route-map EIGRP_TO_OSPF deny 10
 match tag 110
route-map EIGRP_TO_OSPF permit 20
 set tag 90

! Tandai OSPF -> EIGRP dengan Tag 110
route-map OSPF_TO_EIGRP deny 10
 match tag 90
route-map OSPF_TO_EIGRP permit 20
 set tag 110

router ospf 1
 redistribute eigrp 100 subnets route-map EIGRP_TO_OSPF
!
router eigrp 100
 redistribute ospf 1 metric 10000 100 255 1 1500 route-map OSPF_TO_EIGRP`,
        },
        simulatedOutput: {
          command: 'R2# show ip route 10.50.0.0',
          output: `Routing entry for 10.50.0.0/24
  Known via "ospf 1", distance 110, metric 20
  Tag 90, type extern 2, forward metric 1`,
          note: '[Simulated Output] Tag 90 terlihat jelas di RIB sehingga boundary router lain dapat mencegahnya masuk kembali ke EIGRP.',
        },
        verificationCommands: ['show ip route', 'show route-map', 'traceroute <dst>'],
        troubleshootingTips: [
          'Lupa kata kunci `subnets` saat redistribusi ke OSPF hanya akan memasukkan classful network saja.',
          'Jika terjadi asymmetric routing dengan firewall stateful, pastikan kedua arah melewati boundary router yang sama.',
        ],
        practicalTask: 'Selesaikan tiket Troubleshooting "Redistribution Loop OSPF ↔ EIGRP".',
        quiz: [
          {
            question: 'Apa akibatnya jika keyword `subnets` dihilangkan pada perintah `redistribute eigrp 100` di dalam router OSPF?',
            options: [
              'OSPF menolak membentuk neighbor',
              'Hanya network classful yang di-redistribusikan ke OSPF, prefix VLSM diabaikan',
              'Seed metric otomatis menjadi 0',
              'Seluruh route internal berubah menjadi external type 1',
            ],
            correctIndex: 1,
            explanation: 'Default IOS untuk redistribusi ke OSPF adalah classful-only tanpa keyword `subnets`.',
          },
        ],
        references: [
          {
            title: 'Cisco ENARSI 300-410 Exam Topics',
            url: 'https://learningnetwork.cisco.com/s/enarsi-exam-topics',
            version: 'v1.1',
            updatedAt: '2026',
            topics: 'Redistribution, Route-Map, Prefix-List, VRF, MPLS',
          },
        ],
      },
    ],
  },

  // ==================== CCIE ENTERPRISE INFRASTRUCTURE ====================
  {
    id: 'ccie-m1',
    cert: 'CCIE',
    code: 'Core',
    title: 'Advanced BGP, MPLS L3VPN & Multicast',
    weightPercent: 'Lab & Core',
    description: 'BGP Route Reflector, Confederation, MPLS LDP/L3VPN (RD/RT), IS-IS multi-level, dan Multicast PIM-SM.',
    lessons: [
      {
        id: 'ccie-1-1',
        moduleId: 'ccie-m1',
        cert: 'CCIE',
        domain: 'Routing',
        title: 'BGP Route Reflector & MPLS L3VPN (RD, RT, MP-BGP)',
        durationMin: 60,
        skillLevel: 'Expert',
        platformNote: 'Digunakan luas pada arsitektur Service Provider dan Enterprise WAN Core (IOS-XE / IOS-XR konsep serupa).',
        objectives: [
          'Menghilangkan kebutuhan iBGP full-mesh dengan BGP Route Reflector dan memahami aturan ORIGINATOR_ID / CLUSTER_LIST.',
          'Membedakan peran Route Distinguisher (RD — keunikan prefix) dan Route Target (RT — kontrol import/export VPN) pada MPLS L3VPN.',
        ],
        theory: [
          'Aturan split-horizon iBGP melarang rute yang dipelajari dari satu peer iBGP diteruskan ke peer iBGP lain. Untuk skala besar, **Route Reflector (RR)** melonggarkan aturan ini: rute dari Client direfleksikan ke Client & Non-Client; rute dari Non-Client hanya ke Client. Loop dicegah menggunakan `ORIGINATOR_ID` dan `CLUSTER_LIST`.',
          'Pada MPLS L3VPN (RFC 4364): **Route Distinguisher (RD)** membuat prefix IPv4 overlap menjadi unik secara global (VPNv4 96-bit). **Route Target (RT)** adalah extended community BGP yang mengatur VRF mana yang meng-export dan meng-import rute tersebut.',
        ],
        technicalExplanation:
          'Dalam desain MPLS L3VPN, data plane menggunakan **dua label** (Label Stack): Transport Label (outer, LDP/RSVP/SR untuk menuju PE egress) dan VPN Service Label (inner, dialokasikan MP-BGP untuk memilih VRF di PE egress).',
        diagram: {
          title: 'Arsitektur MPLS L3VPN & MP-BGP Route Reflector',
          caption: 'P router hanya melakukan label switching; PE router menangani VRF, RD/RT, dan MP-BGP VPNv4.',
          nodes: [
            { id: 'ce1', label: 'CE-1', type: 'router', x: 75, y: 140, sublabel: 'Site A (10.1.0.0/16)' },
            { id: 'pe1', label: 'PE-1', type: 'router', x: 215, y: 140, sublabel: 'VRF · RD 100:1' },
            { id: 'rr', label: 'RR / P', type: 'router', x: 355, y: 65, sublabel: 'VPNv4 RR · LDP' },
            { id: 'pe2', label: 'PE-2', type: 'router', x: 495, y: 140, sublabel: 'VRF · RT 100:1' },
            { id: 'ce2', label: 'CE-2', type: 'router', x: 635, y: 140, sublabel: 'Site B (10.2.0.0/16)' },
          ],
          links: [
            { from: 'ce1', to: 'pe1', label: 'eBGP / OSPF' },
            { from: 'pe1', to: 'rr', label: 'MPLS + VPNv4', highlight: true },
            { from: 'rr', to: 'pe2', label: 'MPLS + VPNv4', highlight: true },
            { from: 'pe1', to: 'pe2', label: 'LSP Transport', dashed: true },
            { from: 'pe2', to: 'ce2', label: 'eBGP / OSPF' },
          ],
        },
        configuration: {
          label: 'Konfigurasi PE Router VRF RD/RT & MP-BGP VPNv4',
          platform: 'Cisco IOS-XE 17.x',
          code: `vrf definition CUST_A
 rd 65000:100
 route-target export 65000:100
 route-target import 65000:100
 address-family ipv4
 exit-address-family
!
router bgp 65000
 bgp log-neighbor-changes
 neighbor 10.255.0.10 remote-as 65000
 neighbor 10.255.0.10 update-source Loopback0
 !
 address-family vpnv4
  neighbor 10.255.0.10 activate
  neighbor 10.255.0.10 send-community both
 exit-address-family
 !
 address-family ipv4 vrf CUST_A
  neighbor 172.16.1.2 remote-as 65101
  neighbor 172.16.1.2 activate
 exit-address-family`,
        },
        simulatedOutput: {
          command: 'PE-1# show bgp vpnv4 unicast all summary',
          output: `Neighbor        V    AS MsgRcvd MsgSent   TblVer  InQ OutQ Up/Down  State/PfxRcd
10.255.0.10     4 65000     128     131       42    0    0 01:42:18        4`,
          note: '[Simulated Output] Sesi VPNv4 menuju RR Up dengan 4 prefix VPNv4 diterima.',
        },
        verificationCommands: [
          'show bgp vpnv4 unicast all summary',
          'show mpls ldp neighbor',
          'show mpls forwarding-table',
          'show ip cef vrf CUST_A',
        ],
        troubleshootingTips: [
          'Jika control plane VPNv4 normal tetapi ping gagal, periksa apakah ada blackhole LDP atau `send-community extended` hilang sehingga RT tidak ikut terkirim.',
          'Pastikan Loopback0 di-advertise sebagai `/32` di IGP karena LDP membutuhkan exact match antara IGP prefix dan BGP next-hop.',
        ],
        practicalTask: 'Rancang skenario hub-and-spoke VPNv4 dengan asymmetric import/export Route Target menggunakan AI Tutor.',
        quiz: [
          {
            question: 'Mengapa `send-community extended` (atau `both`) wajib pada peering MP-BGP VPNv4?',
            options: [
              'Agar MD5 authentication aktif otomatis',
              'Agar atribut Route Target (BGP Extended Community) ikut dikirim untuk import/export antar VRF',
              'Agar BGP mampu membawa IPv6',
              'Untuk memperkecil label stack MPLS menjadi 1 label',
            ],
            correctIndex: 1,
            explanation: 'Route Target dibawa sebagai BGP Extended Community; tanpa `send-community extended/both`, router peer tidak menerima RT sehingga gagal memasukkan rute ke VRF tujuan.',
          },
        ],
        references: [
          {
            title: 'IETF RFC 4364 — BGP/MPLS IP Virtual Private Networks',
            url: 'https://datatracker.ietf.org/doc/html/rfc4364',
            updatedAt: 'Standard',
            topics: 'MP-BGP, VPNv4, RD, RT, L3VPN',
          },
          {
            title: 'Cisco CCIE Enterprise Infrastructure Exam Topics',
            url: 'https://learningnetwork.cisco.com/s/ccie-enterprise-infrastructure-exam-topics',
            version: 'v1.1',
            updatedAt: '2026',
            topics: 'Advanced Routing, MPLS, Multicast, Design & Troubleshooting',
          },
        ],
      },
      {
        id: 'ccie-1-2',
        moduleId: 'ccie-m1',
        cert: 'CCIE',
        domain: 'Troubleshooting',
        title: 'Integrated Multi-Device Troubleshooting & Multicast PIM-SM',
        durationMin: 55,
        skillLevel: 'Expert',
        platformNote: 'CCIE Lab menguji diagnosis end-to-end (L2 → L3 → Overlay → Automation).',
        objectives: [
          'Menjalankan metodologi eliminasi akar masalah lintas perangkat (MTU, RPF check, Asymmetric Routing, BGP Next-Hop).',
          'Memahami alur kerja PIM Sparse Mode (Shared Tree *,G → Shortest Path Tree S,G) dan kegagalan RPF.',
        ],
        theory: [
          'Pada Multicast PIM-SM, receiver bergabung via IGMPv2/v3; Last-Hop Router (LHR) mengirim PIM `(*,G)` Join ke Rendezvous Point (RP). Source mendaftar ke RP melalui First-Hop Router (FHR) via PIM Register. Setelah menerima paket pertama, LHR dapat berpindah ke SPT `(S,G)`.',
          'Penyebab nomor satu kegagalan multicast adalah **RPF (Reverse Path Forwarding) failure**: alamat IP sumber multicast harus reachable melalui interface tempat paket multicast masuk menurut routing table unicast.',
        ],
        technicalExplanation:
          'Dalam ujian lab terpadu, selalu verifikasi secara berlapis: (1) Physical/L2 trunk & STP, (2) IGP reachability & MTU, (3) BGP peering & attributes, (4) Security/ACL/CoPP/QoS, (5) Services/Telemetry.',
        configuration: {
          label: 'PIM Sparse-Mode + Static RP & Verifikasi RPF',
          platform: 'Cisco IOS-XE 17.x',
          code: `R1(config)# ip multicast-routing
R1(config)# ip pim rp-address 10.255.0.1
R1(config)# interface GigabitEthernet0/0
R1(config-if)# ip pim sparse-mode
R1(config-if)# interface GigabitEthernet0/1
R1(config-if)# ip pim sparse-mode`,
        },
        simulatedOutput: {
          command: 'R1# show ip rpf 10.10.50.100',
          output: `RPF information for ? (10.10.50.100)
  RPF interface: GigabitEthernet0/1
  RPF neighbor: ? (10.0.12.2)
  RPF route/mask: 10.10.50.0/24
  RPF type: unicast (ospf 1)`,
          note: '[Simulated Output] Pastikan RPF interface sama persis dengan interface tempat trafik multicast datang.',
        },
        verificationCommands: ['show ip mroute', 'show ip pim neighbor', 'show ip pim rp mapping', 'show ip rpf <src-ip>'],
        troubleshootingTips: [
          'Gunakan `ip mroute` statis bila diperlukan untuk mengatasi RPF mismatch pada topologi asymmetric.',
          'Jika TTL video multicast habis (default 1 pada banyak sumber), paket di-drop oleh router pertama.',
        ],
        practicalTask: 'Jalankan simulasi skenario Troubleshooting tingkat CCIE dan selesaikan verifikasi root cause.',
        quiz: [
          {
            question: 'Penyebab paling umum paket multicast diterima pada interface tetapi di-drop oleh router PIM-SM adalah?',
            options: ['BGP Weight terlalu kecil', 'RPF (Reverse Path Forwarding) check failure', 'PortFast tidak aktif', 'NAT overload mati'],
            correctIndex: 1,
            explanation: 'Multicast melakukan RPF check terhadap unicast routing table. Jika trafik masuk dari interface yang bukan jalur terbaik kembali ke sumber, paket langsung di-drop.',
          },
        ],
        references: [
          {
            title: 'IETF RFC 7761 — Protocol Independent Multicast - Sparse Mode',
            url: 'https://datatracker.ietf.org/doc/html/rfc7761',
            updatedAt: 'Standard',
            topics: 'PIM-SM, RPF, RP, SPT switchover',
          },
        ],
      },
    ],
  },
];

export const ALL_LESSONS = CURRICULUM_MODULES.flatMap((m) => m.lessons);
