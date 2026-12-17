<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { itemsApi } from '../../api/items.js';
import { ticketsApi } from '../../api/tickets.js';

const categories = [
  'Thin Client / OS Image',
  'Display / Monitor',
  'Network / Patch Drop',
  'Peripherals / Headset',
  'Power / UPS',
  'Other'
];
const zones = [
  { value: 'all', label: 'All Floor Zones' },
  { value: 'production', label: 'Production / Work Areas' },
  { value: 'retail', label: 'Retail Tenant Areas' },
  { value: 'meeting', label: 'Meeting & Training' },
  { value: 'support', label: 'Admin & Support' },
  { value: 'restroom', label: 'Restrooms' },
  { value: 'core', label: 'Core, Stairs & MDF' }
];
const technicians = ['Unassigned', 'Deskside Support', 'Network Support', 'Facilities'];
const groupedRoomIds = ['1015', '1016', '1017', '1018', '1019', '1020'];
const roomsWithoutHighlight = new Set([
  '1021', '1024', '1011', '1010', '1012', '1025', '1026', '1027', '1032', '1002', 'MDF-1', 'MDF-2', 'LVSG/TX'
]);
const zoneColors = {
  production: '#0c2742',
  retail: '#182235',
  meeting: '#0b291e',
  support: '#21153b',
  restroom: '#33111d',
  core: '#162033'
};
const heatmapColors = [
  { label: '0–1 · Healthy', min: 0, color: '#064e3b', stroke: '#10b981' },
  { label: '2–3 · Moderate', min: 2, color: '#78350f', stroke: '#f59e0b' },
  { label: '4–5 · Frequent', min: 4, color: '#7c2d12', stroke: '#f97316' },
  { label: '6+ · Hotspot', min: 6, color: '#7f1d1d', stroke: '#ef4444' }
];

const roomData = [
  { id: 'RETAIL-3', name: 'RETAIL-3', x: 135, y: 203, w: 230, h: 174, zone: 'retail' },
  { id: 'RETAIL-4', name: 'RETAIL-4', x: 365, y: 203, w: 196, h: 174, zone: 'retail' },
  { id: 'RETAIL-5', name: 'RETAIL-5', x: 561, y: 203, w: 191, h: 174, zone: 'retail' },
  { id: 'RETAIL-6', name: 'RETAIL-6', x: 752, y: 203, w: 202, h: 174, zone: 'retail' },
  { id: '1014', name: '1014', x: 954, y: 179, w: 186, h: 211, zone: 'production' },
  { id: 'SECURITY', name: 'SECURITY', x: 1140, y: 179, w: 61, h: 75, zone: 'support' },
  { id: 'RT-FEMALE', name: 'RETAIL FEMALE TOILET', mapLabel: 'FEMALE WC', x: 1201, y: 179, w: 105, h: 75, zone: 'restroom' },
  { id: 'RT-MALE', name: 'RETAIL MALE TOILET', mapLabel: 'MALE WC', x: 1306, y: 179, w: 79, h: 75, zone: 'restroom' },
  { id: 'LVSG/TX', name: 'LVSG / TX ROOM', mapLabel: 'LVSG/TX', x: 1140, y: 254, w: 245, h: 136, zone: 'core' },
  { id: 'MDF-1', name: 'MDF-1', x: 1307, y: 390, w: 78, h: 110, zone: 'core' },
  { id: 'MDF-2', name: 'MDF-2', x: 1307, y: 500, w: 78, h: 79, zone: 'core' },
  { id: 'RETAIL-2', name: 'RETAIL-2', x: 135, y: 377, w: 326, h: 165, zone: 'retail' },
  { id: 'RETAIL-1', name: 'RETAIL-1', x: 135, y: 542, w: 326, h: 167, zone: 'retail' },
  { id: '1031', name: '1031', x: 461, y: 412, w: 236, h: 130, zone: 'production' },
  { id: '1032', name: '1032', x: 697, y: 412, w: 55, h: 113, zone: 'support' },
  { id: '1022', name: '1022', x: 752, y: 412, w: 202, h: 68, zone: 'meeting' },
  { id: '1015', name: '1015', x: 954, y: 390, w: 62, h: 110, zone: 'meeting' },
  { id: '1016', name: '1016', x: 1016, y: 390, w: 62, h: 110, zone: 'meeting' },
  { id: '1017', name: '1017', x: 1078, y: 390, w: 62, h: 110, zone: 'meeting' },
  { id: '1013', name: '1013', x: 1140, y: 368, w: 222, h: 252, zone: 'production', path: 'M1140 368 H1285 V570 H1362 V620 H1140 Z' },
  { id: '1012', name: '1012', x: 1307, y: 579, w: 78, h: 99, zone: 'support' },
  { id: '1018', name: '1018', x: 954, y: 500, w: 62, h: 55, zone: 'meeting' },
  { id: '1019', name: '1019', x: 1016, y: 500, w: 62, h: 55, zone: 'meeting' },
  { id: '1020', name: '1020', x: 1078, y: 500, w: 62, h: 55, zone: 'meeting' },
  { id: '1023', name: '1023', x: 752, y: 480, w: 202, h: 143, zone: 'production' },
  { id: '1011', name: '1011', x: 1140, y: 579, w: 126, h: 130, zone: 'meeting' },
  { id: '1010', name: '1010', x: 1266, y: 579, w: 41, h: 130, zone: 'support' },
  { id: '1021', name: '1021', x: 954, y: 555, w: 186, h: 68, zone: 'support' },
  { id: '1027', name: '1027', x: 697, y: 623, w: 55, h: 56, zone: 'core' },
  { id: '1030', name: '1030', x: 461, y: 542, w: 236, h: 129, zone: 'production' },
  { id: '1029', name: '1029', x: 461, y: 671, w: 100, h: 84, zone: 'support' },
  { id: '1028', name: '1028', x: 561, y: 671, w: 136, h: 84, zone: 'support' },
  { id: '1026', name: '1026', x: 752, y: 623, w: 104, h: 56, zone: 'support' },
  { id: '1025', name: '1025', x: 856, y: 623, w: 98, h: 56, zone: 'support' },
  { id: '1024', name: '1024', x: 954, y: 623, w: 186, h: 56, zone: 'support' },
  { id: '1000', name: 'MAIN LOBBY 1000', x: 135, y: 709, w: 255, h: 119, zone: 'core' },
  { id: '1001', name: 'STAIR-2 1001', x: 390, y: 755, w: 154, h: 73, zone: 'core' },
  { id: '1002', name: 'LIFT LOBBY 1002', x: 544, y: 755, w: 153, h: 73, zone: 'core' },
  { id: '1003', name: 'EE ROOM-2 1003', mapLabel: '1003', x: 697, y: 709, w: 64, h: 40, zone: 'core' },
  { id: 'TTC-2', name: 'TTC AREA-2', mapLabel: 'TTC-2', x: 761, y: 709, w: 95, h: 40, zone: 'core' },
  { id: '1004', name: 'CORRIDOR 1004', x: 856, y: 679, w: 284, h: 70, zone: 'core' },
  { id: '1005', name: 'FEMALE TOILET 1005', x: 697, y: 749, w: 200, h: 83, zone: 'restroom' },
  { id: '1006', name: 'HANDICAP TOILET 1006', mapLabel: '1006 WC', x: 897, y: 749, w: 57, h: 83, zone: 'restroom' },
  { id: '1007', name: 'MALE TOILET 1007', x: 954, y: 749, w: 186, h: 83, zone: 'restroom' },
  { id: 'TTC-1', name: 'TTC AREA-1', mapLabel: 'TTC-1', x: 1266, y: 709, w: 41, h: 74, zone: 'core' },
  { id: '1008', name: 'EE ROOM-1 1008', mapLabel: '1008', x: 1307, y: 696, w: 36, h: 132, zone: 'core' },
  { id: '1009', name: 'STAIR-1 1009', mapLabel: '1009', x: 1343, y: 696, w: 42, h: 132, zone: 'core' }
];

const seatGroups = [
  { roomId: '1015', positions: [{ id: '1015', x: 961.7, y: 415.9 }] },
  { roomId: '1016', positions: [{ id: '1016', x: 1007.5, y: 415.9 }] },
  { roomId: '1017', positions: [{ id: '1017', x: 1052, y: 415.9 }] },
  { roomId: '1018', positions: [{ id: '1018', x: 961.7, y: 507.1 }] },
  { roomId: '1019', positions: [{ id: '1019', x: 1006.3, y: 507.1 }] },
  { roomId: '1020', positions: [{ id: '1020', x: 1051.4, y: 507.1 }] },
  { roomId: '1000', labels: ['1033', '1034'], x: 185, y: 760, columns: 2 },
  {
    roomId: '1029',
    positions: [
      { id: '1038', x: 473, y: 672.9 },
      { id: '1037', x: 500.3, y: 672.9 },
      { id: '1036', x: 473, y: 737.1 },
      { id: '1035', x: 499.6, y: 737.1 }
    ]
  },
  { roomId: '1028', positions: [{ id: '1039', x: 641.3, y: 738.8 }] },
  { roomId: '1026', positions: [{ id: '1040', x: 815.9, y: 677.4 }] },
  { roomId: '1022', positions: [{ id: '1022', x: 805.9, y: 438.8 }] },
  {
    roomId: '1031',
    width: 12,
    height: 12,
    positions: [
      { id: 'A', x: 636.7, y: 466.1 },
      { id: 'B', x: 620.2, y: 514 },
      { id: 'C', x: 600.5, y: 514 },
      { id: 'D', x: 585.9, y: 514 },
      { id: 'E', x: 564.3, y: 514 },
      { id: 'F', x: 533.2, y: 514 },
      { id: 'G', x: 518.5, y: 514 },
      { id: 'H', x: 498.2, y: 514 },
      { id: 'I', x: 484.9, y: 514 },
      { id: 'J', x: 464.6, y: 514 },
      { id: 'K', x: 481.7, y: 480.5 },
      { id: 'L', x: 481.7, y: 461.4 },
      { id: 'M', x: 463.9, y: 430.8 },
      { id: 'N', x: 484.9, y: 430.8 },
      { id: 'O', x: 498.2, y: 430.8 },
      { id: 'P', x: 518.5, y: 430.8 },
      { id: 'Q', x: 532.5, y: 430.8 },
      { id: 'R', x: 552.8, y: 430.8 },
      { id: 'S', x: 568.1, y: 430.8 },
      { id: 'T', x: 587.1, y: 430.8 },
      { id: 'U', x: 601.7, y: 430.8 },
      { id: 'V', x: 620.2, y: 430.8 },
      { id: 'W', x: 636.7, y: 430.8 }
    ]
  },
  {
    roomId: '1030',
    width: 12,
    height: 12,
    positions: [
      { id: '1030-A', label: 'A', x: 638.3, y: 601.4 },
      { id: '1030-B', label: 'B', x: 656.3, y: 642.5 },
      { id: '1030-C', label: 'C', x: 634.6, y: 642.5 },
      { id: '1030-D', label: 'D', x: 614.2, y: 642.5 },
      { id: '1030-E', label: 'E', x: 600, y: 642.5 },
      { id: '1030-F', label: 'F', x: 579.6, y: 642.5 },
      { id: '1030-G', label: 'G', x: 564.7, y: 642.5 },
      { id: '1030-H', label: 'H', x: 532.6, y: 642.5 },
      { id: '1030-I', label: 'I', x: 518.3, y: 642.5 },
      { id: '1030-J', label: 'J', x: 499.2, y: 642.5 },
      { id: '1030-K', label: 'K', x: 483.7, y: 642.5 },
      { id: '1030-L', label: 'L', x: 463.9, y: 642.5 },
      { id: '1030-M', label: 'M', x: 481.2, y: 610.4 },
      { id: '1030-N', label: 'N', x: 481.2, y: 592.4 },
      { id: '1030-O', label: 'O', x: 463.9, y: 561.4 },
      { id: '1030-P', label: 'P', x: 484.3, y: 561.4 },
      { id: '1030-Q', label: 'Q', x: 498.5, y: 561.4 },
      { id: '1030-R', label: 'R', x: 517.7, y: 561.4 },
      { id: '1030-S', label: 'S', x: 531.9, y: 561.4 },
      { id: '1030-T', label: 'T', x: 565.3, y: 561.4 },
      { id: '1030-U', label: 'U', x: 584.5, y: 561.4 },
      { id: '1030-V', label: 'V', x: 599.4, y: 561.4 },
      { id: '1030-W', label: 'W', x: 620.4, y: 561.4 }
    ]
  },
  {
    roomId: '1023',
    // Positions follow the printed number boxes, not the seat-group grid.
    positions: [
      { id: '1060', x: 748.6, y: 481.2 },
      { id: '1059', x: 775.4, y: 481.2 },
      { id: '1058', x: 802.2, y: 481.2 },
      { id: '1057', x: 829, y: 481.2 },
      { id: '1056', x: 855.8, y: 481.2 },
      { id: '1055', x: 774.5, y: 540.5 },
      { id: '1054', x: 802.2, y: 540.5 },
      { id: '1053', x: 829.9, y: 540.5 },
      { id: '1052', x: 857.6, y: 540.5 },
      { id: '1051', x: 747.7, y: 554.3 },
      { id: '1050', x: 774.5, y: 554.3 },
      { id: '1049', x: 802.2, y: 554.3 },
      { id: '1048', x: 829.9, y: 554.3 },
      { id: '1047', x: 857.6, y: 554.3 },
      { id: '1045', x: 746.8, y: 607.1 },
      { id: '1044', x: 774.5, y: 607.1 },
      { id: '1043', x: 802.2, y: 607.1 },
      { id: '1042', x: 829.9, y: 607.1 },
      { id: '1041', x: 857.6, y: 607.1 },
      { id: '1046', x: 923.5, y: 556.7 }
    ]
  },
  {
    roomId: '1024',
    positions: [
      { id: '1063', x: 1003.9, y: 688.3 },
      { id: '1062', x: 1068.6, y: 688.3 },
      { id: '1061', x: 1050.9, y: 728.8 }
    ]
  },
  {
    roomId: '1014',
    positions: [
      { id: 'TV', x: 974, y: 349.7 },
      { id: '1065', x: 1010.5, y: 349.7 },
      { id: '1064', x: 1047.1, y: 349.7 }
    ]
  },
  {
    roomId: '1014',
    width: 12,
    height: 12,
    fontSize: 5,
    positions: [
      { id: 'STATION-RECRUITMENT-1', label: 'SR1', x: 1126, y: 235 },
      { id: 'STATION-RECRUITMENT-2', label: 'SR2', x: 1126, y: 250 },
      { id: 'STATION-RECRUITMENT-3', label: 'SR3', x: 1126, y: 265 },
      { id: 'STATION-RECRUITMENT-4', label: 'SR4', x: 1126, y: 280 }
    ]
  },
  {
    roomId: '1013',
    // The source drawing uses staggered rows for these workstation labels.
    positions: [
      { id: '1067', x: 1145.9, y: 371.4 },
      { id: '1068', x: 1174.8, y: 371.4 },
      { id: '1069', x: 1203.8, y: 371.4 },
      { id: '1070', x: 1145.9, y: 426.4 },
      { id: '1071', x: 1174.8, y: 426.4 },
      { id: '1072', x: 1203.8, y: 426.4 },
      { id: '1073', x: 1145.9, y: 441.9 },
      { id: '1074', x: 1174.8, y: 441.9 },
      { id: '1075', x: 1203.8, y: 441.9 },
      { id: '1076', x: 1145.9, y: 504.6 },
      { id: '1077', x: 1174.8, y: 504.6 },
      { id: '1078', x: 1203.8, y: 504.6 },
      { id: '1079', x: 1145.9, y: 520.1 },
      { id: '1080', x: 1174.8, y: 520.1 },
      { id: '1081', x: 1203.8, y: 520.1 },
      { id: '1082', x: 1145.9, y: 578.2 },
      { id: '1083', x: 1174.8, y: 578.2 },
      { id: '1084', x: 1203.8, y: 578.2 },
      { id: '1085', x: 1326.3, y: 577.6 }
    ]
  },
  {
    roomId: '1010',
    positions: [
      { id: '1086', x: 1260.8, y: 673.6 },
      { id: '1087', x: 1260.8, y: 695.3 },
      { id: '1088', x: 1260.8, y: 717.8 }
    ]
  }
];

const stations = seatGroups.flatMap((group) => {
  const positions = group.positions || group.labels.map((id, index) => ({
    id,
    x: group.x + (index % group.columns) * 34,
    y: group.y + Math.floor(index / group.columns) * 25
  }));
  return positions.map(({ id, x, y, label }) => ({
    id,
    label: label || id,
    stationCode: `STN-${id}`,
    roomId: group.roomId,
    x,
    y,
    width: group.width || 28,
    height: group.height || 17,
    fontSize: group.fontSize || 7
  }));
});
const rooms = roomData.filter((room) => !room.hidden);
const search = ref('');
const zoneFilter = ref('all');
const layer = reactive({ floorplan: true, heatmap: true, labels: false, colors: true, stationIds: true });
const legendExpanded = ref(true);
const sidebarTab = ref('station');
const activeView = ref('map');
const selectedStationId = ref('');
const selectedRoomId = ref('');
const selectedRoomGroup = ref(false);
const items = ref([]);
const tickets = ref([]);
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref('');
const initialZoom = 1.25;
const initialPan = { x: 475 * (1 - initialZoom), y: 325 * (1 - initialZoom) };
const zoom = ref(initialZoom);
const pan = reactive({ ...initialPan });
const svgElement = ref(null);
const pointerStart = ref(null);
const tooltip = reactive({ visible: false, text: '', x: 0, y: 0 });
const showTicketModal = ref(false);
const showAssetModal = ref(false);
const showAllHistory = ref(false);
const assetEditingId = ref('');
const ticketForm = reactive({
  stationId: '',
  category: categories[0],
  status: 'Open',
  technician: '',
  assetId: '',
  symptom: '',
  resolution: ''
});
const assetForm = reactive({
  name: '',
  category: 'Endpoint',
  model: '',
  serial: '',
  assetTag: '',
  status: 'Active',
  wallPort: '',
  switchPort: '',
  vlan: '',
  description: ''
});
const roomSearch = ref('');
const toastMessage = ref('');
let toastTimer;

const now = Date.now();
const tickets90 = computed(() => tickets.value.filter((ticket) =>
  now - new Date(ticket.createdAt).getTime() <= 90 * 24 * 60 * 60 * 1000
));
const selectedStation = computed(() => stations.find((station) => station.id === selectedStationId.value) || null);
const selectedRoom = computed(() => rooms.find((room) => room.id === selectedRoomId.value) || null);
const groupedRoomStations = computed(() => stations.filter((station) => groupedRoomIds.includes(station.roomId)));
const groupedRoomAssetCount = computed(() => groupedRoomIds.reduce(
  (count, roomId) => count + stationAssetsForRoom(roomId).length,
  0
));
const selectedStationAssets = computed(() => items.value.filter((item) => item.stationId === selectedStationId.value));
const selectedStationTickets = computed(() => tickets.value
  .filter((ticket) => ticket.stationId === selectedStationId.value)
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
const ticketAssets = computed(() => items.value.filter((item) => item.stationId === ticketForm.stationId));
const countsByStation = computed(() => {
  const counts = new Map();
  for (const ticket of tickets90.value) {
    counts.set(ticket.stationId, (counts.get(ticket.stationId) || 0) + 1);
  }
  return counts;
});
const totalTickets = computed(() => tickets90.value.length);
const activeTickets = computed(() => tickets.value.filter((ticket) => ['Open', 'In Progress'].includes(ticket.status)).length);
const hotspotCount = computed(() => [...countsByStation.value.values()].filter((count) => count >= 5).length);
const topStations = computed(() => stations
  .map((station) => ({ ...station, ticketCount: countsByStation.value.get(station.id) || 0 }))
  .filter((station) => station.ticketCount > 0)
  .sort((a, b) => b.ticketCount - a.ticketCount)
  .slice(0, 10));
const categoryCounts = computed(() => {
  const counts = new Map();
  tickets90.value.forEach((ticket) => counts.set(ticket.category, (counts.get(ticket.category) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
});
const recentTickets = computed(() => [...tickets.value]
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  .slice(0, 8));
const latestTicket = computed(() => selectedStationTickets.value[0] || null);
const normalizedSearch = computed(() => search.value.trim().toLowerCase());
const matchedStationIds = computed(() => {
  const query = normalizedSearch.value;
  const matched = new Set();
  if (!query) return matched;
  stations.forEach((station) => {
    const stationItems = items.value.filter((item) => item.stationId === station.id);
    const stationTickets = tickets.value.filter((ticket) => ticket.stationId === station.id);
    const room = rooms.find((entry) => entry.id === station.roomId);
    const haystack = [
      station.id,
      station.stationCode,
      station.roomId,
      room?.name,
      ...stationItems.flatMap((item) => [
        item.name, item.model, item.serial, item.assetTag, item.code,
        item.wallPort, item.switchPort, item.vlan, item.description
      ]),
      ...stationTickets.flatMap((ticket) => [
        ticket.ticketId, ticket.category, ticket.status, ticket.symptom, ticket.resolution
      ])
    ].join(' ').toLowerCase();
    if (haystack.includes(query)) matched.add(station.id);
  });
  return matched;
});
const visibleRooms = computed(() => rooms.filter((room) =>
  (zoneFilter.value === 'all' || room.zone === zoneFilter.value) &&
  (!roomSearch.value || `${room.id} ${room.name}`.toLowerCase().includes(roomSearch.value.trim().toLowerCase()))
));
const outlineRemovalRooms = computed(() => rooms.filter(roomHighlightDisabled));
const activeZoneName = computed(() => zones.find((zone) => zone.value === zoneFilter.value)?.label || 'All Floor Zones');
const hottestStation = computed(() => topStations.value[0] || null);
const mapTransform = computed(() => `translate(${pan.x} ${pan.y}) scale(${zoom.value})`);
const ticketRoom = computed(() => rooms.find((room) => room.id === ticketForm.stationId) || null);

function zoneLabel(value) {
  return zones.find((zone) => zone.value === value)?.label || value;
}

function stationTicketCount(stationId) {
  return countsByStation.value.get(stationId) || 0;
}

function stationStatusColor(stationId) {
  const count = stationTicketCount(stationId);
  return [...heatmapColors].reverse().find((entry) => count >= entry.min) || heatmapColors[0];
}

function roomMatchesSearch(room) {
  const query = normalizedSearch.value;
  if (!query) return true;
  const roomText = `${room.id} ${room.name} ${zoneLabel(room.zone)}`.toLowerCase();
  if (roomText.includes(query)) return true;
  return stations.some((station) => station.roomId === room.id && matchedStationIds.value.has(station.id));
}

function roomIsDimmed(room) {
  return (zoneFilter.value !== 'all' && room.zone !== zoneFilter.value) || !roomMatchesSearch(room);
}

function roomHighlightDisabled(room) {
  return roomsWithoutHighlight.has(room.id) ||
    room.zone === 'retail' ||
    room.zone === 'restroom' ||
    /corridor|hallway/i.test(room.name);
}

function stationIsDimmed(station) {
  const room = rooms.find((entry) => entry.id === station.roomId);
  return (zoneFilter.value !== 'all' && room?.zone !== zoneFilter.value) ||
    (normalizedSearch.value && !matchedStationIds.value.has(station.id));
}

function roomFill(room) {
  return layer.colors ? zoneColors[room.zone] : '#111827';
}

async function loadData() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const [assetRecords, ticketRecords] = await Promise.all([
      itemsApi.list({ site: 'Site 1', floor: 'GR' }),
      ticketsApi.list({ site: 'Site 1', floor: 'GR' })
    ]);
    items.value = assetRecords;
    tickets.value = ticketRecords;
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    loading.value = false;
  }
}

function selectStation(station) {
  selectedStationId.value = station.id;
  selectedRoomId.value = '';
  selectedRoomGroup.value = false;
  sidebarTab.value = 'station';
  activeView.value = 'map';
  tooltip.visible = false;
}

function selectRoom(room) {
  selectedRoomId.value = room.id;
  selectedRoomGroup.value = false;
  selectedStationId.value = '';
  sidebarTab.value = 'rooms';
  activeView.value = 'map';
  tooltip.visible = false;
}

function selectRoomGroup() {
  selectedRoomId.value = '';
  selectedRoomGroup.value = true;
  selectedStationId.value = '';
  sidebarTab.value = 'rooms';
  activeView.value = 'map';
  tooltip.visible = false;
}

function focusStation(station) {
  selectStation(station);
  zoom.value = Math.max(zoom.value, 1.65);
  pan.x = 440 - (drawingX(station.x + station.width / 2) * zoom.value);
  pan.y = 310 - (drawingY(station.y + station.height / 2) * zoom.value);
}

function focusRoom(room) {
  selectRoom(room);
  zoom.value = Math.max(zoom.value, 1.35);
  pan.x = 440 - drawingX(room.x + room.w / 2) * zoom.value;
  pan.y = 310 - drawingY(room.y + room.h / 2) * zoom.value;
}

function drawingX(value) {
  return value * 0.63 + 66.65;
}

function drawingY(value) {
  return value * 0.692 + 31.5;
}

function openTicketModal(station = selectedStation.value) {
  ticketForm.stationId = station?.id || selectedStationId.value || stations[0]?.id || '';
  ticketForm.category = categories[0];
  ticketForm.status = 'Open';
  ticketForm.technician = '';
  ticketForm.assetId = '';
  ticketForm.symptom = '';
  ticketForm.resolution = '';
  errorMessage.value = '';
  showTicketModal.value = true;
}

function closeTicketModal() {
  if (!saving.value) showTicketModal.value = false;
}

async function submitTicket() {
  saving.value = true;
  errorMessage.value = '';
  const station = stations.find((entry) => entry.id === ticketForm.stationId);
  const asset = ticketAssets.value.find((entry) => entry._id === ticketForm.assetId);
  try {
    const ticket = await ticketsApi.create({
      site: 'Site 1',
      floor: 'GR',
      stationId: ticketForm.stationId,
      roomId: station?.roomId || '',
      category: ticketForm.category,
      status: ticketForm.status,
      technician: ticketForm.technician,
      assetId: asset?._id || '',
      assetSerial: asset?.serial || '',
      symptom: ticketForm.symptom.trim(),
      resolution: ticketForm.resolution.trim()
    });
    tickets.value.unshift(ticket);
    showTicketModal.value = false;
    selectStation(station);
    notify(`Logged ${ticket.ticketId} for ${station.stationCode}.`);
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    saving.value = false;
  }
}

function openAssetModal(asset = null) {
  assetEditingId.value = asset?._id || '';
  Object.assign(assetForm, {
    name: asset?.name || '',
    category: asset?.category || 'Endpoint',
    model: asset?.model || '',
    serial: asset?.serial || '',
    assetTag: asset?.assetTag || asset?.code || '',
    status: asset?.status || 'Active',
    wallPort: asset?.wallPort || '',
    switchPort: asset?.switchPort || '',
    vlan: asset?.vlan || '',
    description: asset?.description || ''
  });
  errorMessage.value = '';
  showAssetModal.value = true;
}

async function saveAsset() {
  if (!selectedStation.value) return;
  saving.value = true;
  errorMessage.value = '';
  const payload = {
    name: assetForm.name.trim() || `${assetForm.category} ${assetForm.serial}`.trim(),
    description: assetForm.description.trim(),
    code: assetForm.assetTag.trim(),
    assetTag: assetForm.assetTag.trim(),
    room: selectedStation.value.roomId,
    category: assetForm.category,
    status: assetForm.status,
    site: 'Site 1',
    floor: 'GR',
    stationId: selectedStation.value.id,
    model: assetForm.model.trim(),
    serial: assetForm.serial.trim(),
    wallPort: assetForm.wallPort.trim(),
    switchPort: assetForm.switchPort.trim(),
    vlan: assetForm.vlan.trim()
  };
  try {
    if (assetEditingId.value) {
      await itemsApi.update(assetEditingId.value, payload);
    } else {
      await itemsApi.create(payload);
    }
    await loadData();
    showAssetModal.value = false;
    notify(assetEditingId.value ? 'Asset updated.' : 'Asset registered.');
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    saving.value = false;
  }
}

async function deleteAsset(asset) {
  if (!window.confirm(`Delete asset "${asset.name}"?`)) return;
  try {
    await itemsApi.remove(asset._id);
    items.value = items.value.filter((entry) => entry._id !== asset._id);
    notify('Asset deleted.');
  } catch (error) {
    errorMessage.value = error.message;
  }
}

async function updateTicket(ticket, status) {
  try {
    const updated = await ticketsApi.update(ticket._id, {
      status,
      technician: ticket.technician,
      resolution: ticket.resolution
    });
    tickets.value = tickets.value.map((entry) => entry._id === updated._id ? updated : entry);
    notify(`${updated.ticketId} updated.`);
  } catch (error) {
    errorMessage.value = error.message;
  }
}

async function copyText(value, label) {
  try {
    await navigator.clipboard.writeText(value);
    notify(`${label} copied.`);
  } catch (error) {
    errorMessage.value = `Unable to copy ${label.toLowerCase()}: ${error.message}`;
  }
}

function notify(message) {
  toastMessage.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastMessage.value = ''; }, 2500);
}

function openSidebar(tab) {
  sidebarTab.value = tab;
  activeView.value = tab === 'analytics' ? 'analytics' : 'map';
}

function showStationTooltip(event, station) {
  const bounds = event.currentTarget.ownerSVGElement.getBoundingClientRect();
  tooltip.text = `${station.stationCode} · ${station.roomId} · ${stationTicketCount(station.id)} tickets (90d)`;
  tooltip.x = Math.min(event.clientX - bounds.left + 12, bounds.width - 250);
  tooltip.y = Math.max(event.clientY - bounds.top - 38, 8);
  tooltip.visible = true;
}

function startPan(event) {
  if (event.button !== 0 || event.target.closest?.('[data-map-hit]')) return;
  const bounds = svgElement.value.getBoundingClientRect();
  pointerStart.value = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    unitX: 950 / bounds.width,
    unitY: 650 / bounds.height
  };
  svgElement.value.setPointerCapture(event.pointerId);
}

function movePan(event) {
  if (!pointerStart.value || pointerStart.value.id !== event.pointerId) return;
  const dx = event.clientX - pointerStart.value.x;
  const dy = event.clientY - pointerStart.value.y;
  pan.x += dx * pointerStart.value.unitX;
  pan.y += dy * pointerStart.value.unitY;
  pointerStart.value.x = event.clientX;
  pointerStart.value.y = event.clientY;
}

function endPan() {
  pointerStart.value = null;
}

function zoomAt(event, factor) {
  const bounds = svgElement.value.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 950;
  const y = ((event.clientY - bounds.top) / bounds.height) * 650;
  const nextZoom = Math.min(4, Math.max(.65, zoom.value * factor));
  const worldX = (x - pan.x) / zoom.value;
  const worldY = (y - pan.y) / zoom.value;
  pan.x = x - worldX * nextZoom;
  pan.y = y - worldY * nextZoom;
  zoom.value = nextZoom;
}

function zoomCenter(factor) {
  const nextZoom = Math.min(4, Math.max(.65, zoom.value * factor));
  const ratio = nextZoom / zoom.value;
  pan.x = 475 - (475 - pan.x) * ratio;
  pan.y = 325 - (325 - pan.y) * ratio;
  zoom.value = nextZoom;
}

function resetView() {
  zoom.value = 1;
  pan.x = 0;
  pan.y = 0;
}

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function roomStationCount(roomId) {
  return stations.filter((station) => station.roomId === roomId).length;
}

function stationAssetsForRoom(roomId) {
  return items.value.filter((item) => item.room === roomId);
}

onMounted(() => {
  loadData();
});
</script>

<template>
  <section class="gf-dashboard">
    <header class="command-header">
      <div class="command-brand">
        <div class="sheet-badge">A1.7</div>
        <div>
          <div class="command-title-line">
            <h2>CONVERGYS BAGUIO — GROUND FLOOR IT ASSET &amp; TICKET PLAN</h2>
            <span class="live-pill"><i></i> CMDB LIVE</span>
          </div>
          <p>SITE 1 · GROUND FLOOR · VECTOR ROOM PLAN</p>
        </div>
      </div>

      <div class="command-actions">
        <label class="global-search">
          <span aria-hidden="true">⌕</span>
          <input v-model="search" type="search" placeholder="Search seat, serial, port, ticket..." />
          <button v-if="search" type="button" aria-label="Clear search" @click="search = ''">×</button>
        </label>
        <select v-model="zoneFilter" class="zone-select" aria-label="Filter by floor zone">
          <option v-for="zone in zones" :key="zone.value" :value="zone.value">{{ zone.label }}</option>
        </select>
        <div class="view-switch">
          <button :class="{ active: activeView === 'map' }" type="button" @click="openSidebar('station')">Map View</button>
          <button :class="{ active: activeView === 'analytics' }" type="button" @click="openSidebar('analytics')">
            Analytics <span class="ticket-count">{{ totalTickets }}</span>
          </button>
        </div>
        <button class="log-ticket-button" type="button" @click="openTicketModal()">＋ Log Ticket</button>
      </div>
    </header>

    <div class="gf-workspace">
      <main class="map-viewport">
        <div class="layer-toolbar">
          <span class="toolbar-caption">LAYERS</span>
          <label><input v-model="layer.heatmap" type="checkbox" /><span>Heatmap</span></label>
          <label><input v-model="layer.floorplan" type="checkbox" /><span>Vector Plan</span></label>
          <label><input v-model="layer.labels" type="checkbox" /><span>Room Labels</span></label>
          <label><input v-model="layer.colors" type="checkbox" /><span>Zone Colors</span></label>
          <label><input v-model="layer.stationIds" type="checkbox" /><span>Station IDs</span></label>
          <div class="map-kpis">
            <span>STATIONS <b>{{ stations.length }}</b></span>
            <span>90D TICKETS <b>{{ totalTickets }}</b></span>
            <span>HOTSPOT <b>{{ hottestStation?.stationCode || '—' }}</b></span>
          </div>
        </div>

        <svg
          ref="svgElement"
          class="ground-svg"
          viewBox="0 0 950 650"
          role="img"
          aria-label="Interactive Site 1 ground floor plan"
          @pointerdown="startPan"
          @pointermove="movePan"
          @pointerup="endPan"
          @pointercancel="endPan"
          @wheel.prevent="zoomAt($event, $event.deltaY < 0 ? 1.12 : 0.89)"
        >
          <rect width="950" height="650" fill="#f8faf8" />
          <g :transform="mapTransform">
            <image
              v-if="layer.floorplan"
              class="vector-floorplan"
              href="/floorplans/site1-ground-floor-vector.svg"
              x="0"
              y="0"
              width="950"
              height="650"
              aria-hidden="true"
            />
            <g transform="translate(66.65 31.5) scale(0.63 0.692)">
              <g aria-hidden="true">
                <rect
                  v-for="room in outlineRemovalRooms"
                  :key="`outline-erase-${room.id}`"
                  class="room-outline-eraser"
                  :x="room.x"
                  :y="room.y"
                  :width="room.w"
                  :height="room.h"
                />
              </g>
              <g
                v-for="room in rooms"
                :key="room.id"
                class="room-zone"
                :class="{ selected: selectedRoomId === room.id, dimmed: roomIsDimmed(room), highlighted: normalizedSearch && roomMatchesSearch(room), grouped: groupedRoomIds.includes(room.id), 'no-highlight': roomHighlightDisabled(room) }"
                :style="{ '--zone-fill': roomFill(room), '--zone-opacity': layer.colors ? 0.1 : 0.025 }"
                data-map-hit
                role="button"
                tabindex="0"
                @click.stop="groupedRoomIds.includes(room.id) ? selectRoomGroup() : selectRoom(room)"
                @keydown.enter.stop="groupedRoomIds.includes(room.id) ? selectRoomGroup() : selectRoom(room)"
              >
                <title>{{ room.name }} · {{ zoneLabel(room.zone) }}</title>
                <path
                  v-if="room.path"
                  :d="room.path"
                  :style="roomHighlightDisabled(room) ? { fill: 'transparent', fillOpacity: 0, stroke: 'none', pointerEvents: 'all' } : null"
                />
                <rect
                  v-else
                  :x="room.x"
                  :y="room.y"
                  :width="room.w"
                  :height="room.h"
                  :style="roomHighlightDisabled(room) ? { fill: 'transparent', fillOpacity: 0, stroke: 'none', pointerEvents: 'all' } : null"
                />
                <text v-if="layer.labels" :x="room.x + room.w / 2" :y="room.y + room.h / 2" text-anchor="middle">
                  {{ room.mapLabel || room.name }}
                </text>
              </g>
              <rect
                class="room-group-outline"
                :class="{ selected: selectedRoomGroup }"
                x="954"
                y="390"
                width="186"
                height="165"
                fill="transparent"
                pointer-events="all"
                data-map-hit
                role="button"
                tabindex="0"
                aria-label="Rooms 1015 through 1020"
                @click.stop="selectRoomGroup"
                @keydown.enter.stop="selectRoomGroup"
                @keydown.space.prevent.stop="selectRoomGroup"
              />

              <g
                v-for="station in stations"
                :key="station.id"
                class="station-unit"
                :class="{
                  selected: selectedStationId === station.id,
                  dimmed: stationIsDimmed(station),
                  'search-match': normalizedSearch && matchedStationIds.has(station.id),
                  chronic: layer.heatmap && stationTicketCount(station.id) >= 6
                }"
                :data-map-hit="true"
                role="button"
                tabindex="0"
                @click.stop="selectStation(station)"
                @keydown.enter.stop="selectStation(station)"
                @mouseenter="showStationTooltip($event, station)"
                @mousemove="showStationTooltip($event, station)"
                @mouseleave="tooltip.visible = false"
              >
                <title>{{ station.stationCode }} · {{ station.roomId }} · {{ stationTicketCount(station.id) }} tickets in 90 days</title>
                <rect
                  :x="station.x"
                  :y="station.y"
                  :width="station.width"
                  :height="station.height"
                  rx="2"
                  :style="layer.heatmap ? { fill: stationStatusColor(station.id).color, stroke: stationStatusColor(station.id).stroke } : {}"
                />
                <text v-if="layer.stationIds" :x="station.x + station.width / 2" :y="station.y + station.height * 0.68" text-anchor="middle" :style="{ fontSize: `${station.fontSize}px` }">{{ station.label }}</text>
                <circle v-if="stationTicketCount(station.id) > 0" :cx="station.x + station.width - 3" :cy="station.y + 2" r="3" class="ticket-dot" />
              </g>
            </g>
          </g>
        </svg>

        <div v-if="tooltip.visible" class="map-tooltip" :style="{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }">{{ tooltip.text }}</div>

        <div class="zoom-controls">
          <button type="button" title="Zoom in" @click="zoomCenter(1.2)">+</button>
          <span>{{ Math.round(zoom * 100) }}%</span>
          <button type="button" title="Zoom out" @click="zoomCenter(1 / 1.2)">−</button>
          <button type="button" class="fit-button" @click="resetView">Fit View</button>
        </div>

        <div class="map-legend">
          <button type="button" @click="legendExpanded = !legendExpanded">
            <span>Floorplan &amp; Ticket Heatmap</span><b>{{ legendExpanded ? '−' : '+' }}</b>
          </button>
          <div v-if="legendExpanded" class="legend-content">
            <p v-if="layer.heatmap">90-day ticket frequency</p>
            <div v-if="layer.heatmap" class="legend-items">
              <span v-for="entry in heatmapColors" :key="entry.min"><i :style="{ background: entry.color, borderColor: entry.stroke }"></i>{{ entry.label }}</span>
            </div>
            <p>Architectural zones</p>
            <div class="legend-items">
              <span v-for="zone in zones.slice(1)" :key="zone.value"><i :style="{ background: zoneColors[zone.value] }"></i>{{ zone.label }}</span>
            </div>
          </div>
        </div>
      </main>

      <aside class="inspector-panel">
        <nav class="inspector-tabs" aria-label="Floorplan panels">
          <button :class="{ active: sidebarTab === 'station' && activeView !== 'analytics' }" type="button" @click="openSidebar('station')">Station</button>
          <button :class="{ active: sidebarTab === 'analytics' || activeView === 'analytics' }" type="button" @click="openSidebar('analytics')">
            Analytics <span>{{ totalTickets }}</span>
          </button>
          <button :class="{ active: sidebarTab === 'rooms' && activeView !== 'analytics' }" type="button" @click="openSidebar('rooms')">Rooms {{ rooms.length }}</button>
        </nav>

        <div class="inspector-heading">
          <div>
            <span>{{ activeView === 'analytics' ? 'SITE 1 · GROUND FLOOR ANALYTICS' : sidebarTab === 'rooms' ? 'ROOM DIRECTORY & DETAILS' : 'IT ASSET & REPAIR INSPECTOR' }}</span>
            <h3 v-if="activeView === 'analytics'">Ticket Analytics (90d)</h3>
            <h3 v-else-if="sidebarTab === 'rooms'">{{ selectedRoomGroup ? 'Rooms 1015–1020' : selectedRoom?.name || 'Rooms & Zones' }}</h3>
            <h3 v-else>{{ selectedStation?.stationCode || 'Select a workstation or room' }}</h3>
          </div>
          <b class="inspector-badge">{{ activeView === 'analytics' ? `${totalTickets} TICKETS` : sidebarTab === 'rooms' ? (selectedRoomGroup ? zoneLabel('meeting') : selectedRoom?.zone ? zoneLabel(selectedRoom.zone) : `${rooms.length} ZONES`) : (selectedStation ? `SEAT ${selectedStation.id}` : `${stations.length} SEATS`) }}</b>
        </div>

        <div class="inspector-body">
          <p v-if="errorMessage" class="inline-error" role="alert">{{ errorMessage }}</p>
          <p v-if="loading" class="empty-note">Loading assets and tickets…</p>

          <template v-else-if="activeView === 'analytics'">
            <div class="metric-grid">
              <article><span>90D TICKETS</span><strong>{{ totalTickets }}</strong><small>Logged incidents</small></article>
              <article><span>OPEN / ACTIVE</span><strong>{{ activeTickets }}</strong><small>Needs follow-up</small></article>
              <article><span>HOTSPOT SEATS</span><strong>{{ hotspotCount }}</strong><small>5+ tickets in 90 days</small></article>
              <article><span>REGISTERED ASSETS</span><strong>{{ items.length }}</strong><small>On this site and floor</small></article>
            </div>
            <section class="inspector-card">
              <div class="card-title"><h4>Most Ticketed Stations</h4><span>Click to focus</span></div>
              <p v-if="topStations.length === 0" class="empty-note">No tickets have been logged for this floor yet.</p>
              <button v-for="(station, index) in topStations" :key="station.id" class="rank-row" type="button" @click="focusStation(station)">
                <span class="rank-index">{{ index + 1 }}</span><strong>{{ station.stationCode }}</strong>
                <span class="rank-bar"><i :style="{ width: `${(station.ticketCount / topStations[0].ticketCount) * 100}%` }"></i></span>
                <b>{{ station.ticketCount }}</b>
              </button>
            </section>
            <section class="inspector-card">
              <div class="card-title"><h4>Issue Category Breakdown</h4></div>
              <p v-if="categoryCounts.length === 0" class="empty-note">Category charts will appear after tickets are recorded.</p>
              <div v-for="[category, count] in categoryCounts" :key="category" class="category-row">
                <div><span>{{ category }}</span><b>{{ count }}</b></div>
                <i><em :style="{ width: `${(count / totalTickets) * 100}%` }"></em></i>
              </div>
            </section>
            <section class="inspector-card">
              <div class="card-title"><h4>Recent Repair Activity</h4></div>
              <p v-if="recentTickets.length === 0" class="empty-note">No repair activity recorded yet.</p>
              <button v-for="ticket in recentTickets" :key="ticket._id" class="recent-ticket" type="button" @click="focusStation(stations.find((station) => station.id === ticket.stationId))">
                <span><b>{{ ticket.ticketId }}</b><time>{{ formatDate(ticket.createdAt) }}</time></span>
                <strong>{{ ticket.stationId }} · {{ ticket.category }}</strong>
                <small>{{ ticket.symptom }}</small>
              </button>
            </section>
          </template>

          <template v-else-if="sidebarTab === 'rooms'">
            <label class="directory-search">
              <span>⌕</span><input v-model="roomSearch" type="search" placeholder="Search room number or name" />
            </label>
            <div v-if="selectedRoomGroup" class="inspector-card room-detail">
              <div class="detail-grid">
                <div><span>ROOM / ZONE CODE</span><b>1015–1020</b></div>
                <div><span>STRUCTURAL GRID</span><b>6–7 / A–E</b></div>
                <div><span>STATIONS</span><b>{{ groupedRoomStations.length }}</b></div>
                <div><span>REGISTERED ASSETS</span><b>{{ groupedRoomAssetCount }}</b></div>
              </div>
              <p>{{ zoneLabel('meeting') }} area from Site 1 ground-floor drawing A1.7.</p>
              <h4>Stations in this group</h4>
              <button v-for="station in groupedRoomStations" :key="station.id" class="directory-row" type="button" @click="selectStation(station)">
                <strong>{{ station.stationCode }} · Room {{ station.roomId }}</strong><span>{{ stationTicketCount(station.id) }} tickets</span>
              </button>
              <button class="secondary-button full-button" type="button" @click="selectedRoomGroup = false">← Back to room directory</button>
            </div>
            <div v-else-if="selectedRoom" class="inspector-card room-detail">
              <div class="detail-grid">
                <div><span>ROOM / ZONE CODE</span><b>{{ selectedRoom.id }}</b></div>
                <div><span>STRUCTURAL GRID</span><b>{{ selectedRoom.x < 510 ? '1–3' : selectedRoom.x < 1050 ? '3–6' : '6–7' }} / {{ selectedRoom.y < 410 ? 'A–B' : selectedRoom.y < 760 ? 'C–E' : 'F–G' }}</b></div>
                <div><span>STATIONS</span><b>{{ roomStationCount(selectedRoom.id) }}</b></div>
                <div><span>REGISTERED ASSETS</span><b>{{ stationAssetsForRoom(selectedRoom.id).length }}</b></div>
              </div>
              <p>{{ zoneLabel(selectedRoom.zone) }} area from Site 1 ground-floor drawing A1.7.</p>
              <h4>Stations in this room</h4>
              <button v-for="station in stations.filter((entry) => entry.roomId === selectedRoom.id)" :key="station.id" class="directory-row" type="button" @click="selectStation(station)">
                <strong>{{ station.stationCode }}</strong><span>{{ stationTicketCount(station.id) }} tickets</span>
              </button>
              <button class="secondary-button full-button" type="button" @click="selectedRoomId = ''">← Back to room directory</button>
            </div>
            <div v-else class="directory-list">
              <button v-for="room in visibleRooms" :key="room.id" class="directory-row" type="button" @click="focusRoom(room)">
                <span><strong>{{ room.name }}</strong><small>{{ zoneLabel(room.zone) }}</small></span>
                <b>{{ roomStationCount(room.id) }} seats →</b>
              </button>
              <p v-if="visibleRooms.length === 0" class="empty-note">No rooms match this filter.</p>
            </div>
          </template>

          <template v-else-if="selectedStation">
            <div class="station-summary">
              <div>
                <span>{{ selectedStation.roomId }} · SITE 1 / GR</span>
                <strong>{{ selectedStation.stationCode }}</strong>
              </div>
              <b :class="`status-${stationStatusColor(selectedStation.id).min}`">
                {{ stationTicketCount(selectedStation.id) }} tickets / 90d
              </b>
            </div>
            <section class="inspector-card">
              <div class="card-title"><h4>Network &amp; Structured Cabling</h4></div>
              <div v-if="selectedStationAssets.some((asset) => asset.wallPort || asset.switchPort || asset.vlan)" class="network-grid">
                <button v-for="asset in selectedStationAssets.filter((entry) => entry.wallPort || entry.switchPort || entry.vlan)" :key="asset._id" type="button" @click="copyText(asset.wallPort || asset.switchPort || asset.vlan, 'Port')">
                  <span>{{ asset.wallPort || 'Wall port' }}</span><strong>{{ asset.wallPort || '—' }}</strong>
                  <small>Switch: {{ asset.switchPort || '—' }} · {{ asset.vlan || 'VLAN not set' }}</small>
                </button>
              </div>
              <p v-else class="empty-note">No port mapping registered for this seat.</p>
            </section>
            <section class="inspector-card">
              <div class="card-title"><h4>Station Assets &amp; Serials</h4><button type="button" @click="openAssetModal()">＋ Add Asset</button></div>
              <p v-if="selectedStationAssets.length === 0" class="empty-note">No assets registered for this workstation yet.</p>
              <article v-for="asset in selectedStationAssets" :key="asset._id" class="asset-row">
                <div><span>{{ asset.category }}</span><strong>{{ asset.model || asset.name }}</strong><small>{{ asset.assetTag || asset.code || 'No asset tag' }}</small></div>
                <button type="button" title="Copy serial" @click="copyText(asset.serial || asset.code, 'Serial')">Copy</button>
                <button type="button" title="Edit asset" @click="openAssetModal(asset)">Edit</button>
                <button type="button" title="Delete asset" @click="deleteAsset(asset)">×</button>
              </article>
            </section>
            <section class="inspector-card">
              <div class="card-title"><h4>Repair Ticket History</h4><button type="button" @click="showAllHistory = !showAllHistory">{{ showAllHistory ? 'Recent only' : 'View all' }}</button></div>
              <p v-if="!latestTicket" class="empty-note">No tickets recorded for this seat.</p>
              <article v-for="ticket in (showAllHistory ? selectedStationTickets : selectedStationTickets.slice(0, 3))" :key="ticket._id" class="ticket-row">
                <div class="ticket-row-top"><strong>{{ ticket.ticketId }}</strong><span :class="`ticket-status status-${ticket.status.toLowerCase().replace(' ', '-')}`">{{ ticket.status }}</span></div>
                <small>{{ formatDate(ticket.createdAt) }} · {{ ticket.category }} · {{ ticket.technician || 'Unassigned' }}</small>
                <p>{{ ticket.symptom }}</p>
                <p v-if="ticket.resolution" class="resolution">{{ ticket.resolution }}</p>
                <label v-if="ticket.status !== 'Resolved' && ticket.status !== 'Closed'" class="status-editor">
                  Update status
                  <select :value="ticket.status" @change="updateTicket(ticket, $event.target.value)">
                    <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
                  </select>
                </label>
              </article>
            </section>
            <div class="station-actions">
              <button class="secondary-button" type="button" @click="focusStation(selectedStation)">⌖ Focus Seat</button>
              <button class="primary-button" type="button" @click="openTicketModal(selectedStation)">＋ Log Ticket</button>
            </div>
          </template>

          <template v-else>
            <section class="inspector-card welcome-card">
              <h4>Interactive Workstation &amp; Asset Lookup</h4>
              <p>Select any numbered workstation or room on the plan. Search matches seat numbers, registered serials, asset tags, ports, and ticket information.</p>
            </section>
            <section class="inspector-card">
              <div class="card-title"><h4>Top Ticket Hotspots</h4><button type="button" @click="openSidebar('analytics')">Full Analytics →</button></div>
              <p v-if="topStations.length === 0" class="empty-note">No tickets have been logged. Start by selecting a workstation.</p>
              <button v-for="station in topStations.slice(0, 5)" :key="station.id" class="hotspot-row" type="button" @click="focusStation(station)">
                <span><strong>{{ station.stationCode }}</strong><small>{{ station.roomId }} · {{ station.ticketCount }} tickets</small></span><b>Focus →</b>
              </button>
            </section>
            <section class="inspector-card">
              <div class="card-title"><h4>Floor Summary</h4></div>
              <div class="summary-pair"><span>Rooms &amp; zones</span><b>{{ rooms.length }}</b></div>
              <div class="summary-pair"><span>Numbered seats</span><b>{{ stations.length }}</b></div>
              <div class="summary-pair"><span>Registered assets</span><b>{{ items.length }}</b></div>
              <div class="summary-pair"><span>{{ activeZoneName }}</span><b>{{ visibleRooms.length }} rooms</b></div>
            </section>
          </template>
        </div>
        <footer class="inspector-footer"><span>SITE 1 · GROUND FLOOR (A1.7)</span><span>{{ loading ? 'SYNCING…' : 'CMDB SYNCED' }}</span></footer>
      </aside>
    </div>

    <div v-if="showTicketModal" class="modal-backdrop" @click.self="closeTicketModal">
      <form class="data-modal" @submit.prevent="submitTicket">
        <header><div><span>SITE 1 · GROUND FLOOR</span><h3>Log Repair Ticket</h3></div><button type="button" aria-label="Close" @click="closeTicketModal">×</button></header>
        <label>Target Workstation
          <select v-model="ticketForm.stationId" required>
            <option v-for="station in stations" :key="station.id" :value="station.id">{{ station.stationCode }} — {{ station.roomId }}</option>
          </select>
        </label>
        <label>Issue Category
          <select v-model="ticketForm.category" required>
            <option v-for="category in categories" :key="category">{{ category }}</option>
          </select>
        </label>
        <div class="modal-grid">
          <label>Ticket Status
            <select v-model="ticketForm.status"><option>Open</option><option>In Progress</option><option>Resolved</option></select>
          </label>
          <label>Assigned Technician
            <input v-model="ticketForm.technician" list="tech-options" maxlength="100" placeholder="Optional" />
            <datalist id="tech-options"><option v-for="tech in technicians" :key="tech" :value="tech" /></datalist>
          </label>
        </div>
        <label>Affected Asset / Serial
          <select v-model="ticketForm.assetId">
            <option value="">Not specified</option>
            <option v-for="asset in ticketAssets" :key="asset._id" :value="asset._id">{{ asset.name }} · {{ asset.serial || asset.assetTag || asset.code }}</option>
          </select>
        </label>
        <label>Symptom &amp; Resolution Notes
          <textarea v-model="ticketForm.symptom" required maxlength="2000" rows="3" placeholder="Describe the reported fault and troubleshooting performed." />
        </label>
        <label>Resolution (optional)
          <textarea v-model="ticketForm.resolution" maxlength="2000" rows="2" placeholder="Resolution or follow-up notes" />
        </label>
        <p v-if="errorMessage" class="inline-error" role="alert">{{ errorMessage }}</p>
        <footer><button class="secondary-button" type="button" :disabled="saving" @click="closeTicketModal">Cancel</button><button class="primary-button" type="submit" :disabled="saving">{{ saving ? 'Saving…' : 'Submit Repair Ticket' }}</button></footer>
      </form>
    </div>

    <div v-if="showAssetModal" class="modal-backdrop" @click.self="showAssetModal = false">
      <form class="data-modal" @submit.prevent="saveAsset">
        <header><div><span>{{ selectedStation?.stationCode }}</span><h3>{{ assetEditingId ? 'Edit Asset' : 'Register Asset' }}</h3></div><button type="button" aria-label="Close" @click="showAssetModal = false">×</button></header>
        <label>Asset Name<input v-model="assetForm.name" maxlength="100" placeholder="e.g. Primary workstation" /></label>
        <div class="modal-grid">
          <label>Category<input v-model="assetForm.category" required maxlength="100" /></label>
          <label>Status<select v-model="assetForm.status"><option>Active</option><option>Maintenance</option><option>Repair</option><option>Inactive</option></select></label>
        </div>
        <label>Model<input v-model="assetForm.model" maxlength="150" /></label>
        <div class="modal-grid">
          <label>Serial Number<input v-model="assetForm.serial" maxlength="150" /></label>
          <label>Asset Tag<input v-model="assetForm.assetTag" maxlength="100" /></label>
        </div>
        <div class="modal-grid">
          <label>Wall Port<input v-model="assetForm.wallPort" maxlength="100" /></label>
          <label>Switch Port<input v-model="assetForm.switchPort" maxlength="100" /></label>
        </div>
        <label>VLAN<input v-model="assetForm.vlan" maxlength="100" /></label>
        <label>Notes<textarea v-model="assetForm.description" rows="2" maxlength="500" /></label>
        <p v-if="errorMessage" class="inline-error" role="alert">{{ errorMessage }}</p>
        <footer><button class="secondary-button" type="button" :disabled="saving" @click="showAssetModal = false">Cancel</button><button class="primary-button" type="submit" :disabled="saving">{{ saving ? 'Saving…' : 'Save Asset' }}</button></footer>
      </form>
    </div>

    <div v-if="toastMessage" class="toast-message" role="status">{{ toastMessage }}</div>
  </section>
</template>

<style scoped>
.gf-dashboard {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  border: 1px solid #263247;
  border-radius: 9px;
  background: #f4f6f3;
  color: #e2e8f0;
  font: 12px 'Manrope', sans-serif;
}

.command-header { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px 18px; padding:10px 14px; border-bottom:1px solid #1e293b; background:#080d1a; }
.command-brand,.command-title-line,.command-actions,.global-search,.view-switch,.layer-toolbar,.map-kpis,.inspector-tabs,.inspector-heading,.card-title,.station-summary,.ticket-row-top,.station-actions { display:flex; align-items:center; }
.command-brand { gap:10px; min-width:260px; }
.sheet-badge { width:38px; height:38px; display:grid; place-items:center; flex:0 0 auto; border-radius:9px; background:linear-gradient(140deg,#0ea5e9,#1d4ed8); color:#fff; font:700 11px 'DM Mono',monospace; }
.command-title-line { gap:9px; }
.command-title-line h2 { margin:0; color:#f8fafc; font-size:12px; font-weight:800; letter-spacing:-.02em; }
.command-brand p { margin:4px 0 0; color:#94a3b8; font:9px 'DM Mono',monospace; letter-spacing:.04em; }
.live-pill { display:inline-flex; align-items:center; gap:5px; border:1px solid #065f46; border-radius:99px; padding:2px 7px; color:#6ee7b7; background:#064e3b40; font:700 8px 'DM Mono',monospace; white-space:nowrap; }
.live-pill i { width:6px; height:6px; border-radius:50%; background:#34d399; }
.command-actions { flex:1; justify-content:flex-end; flex-wrap:wrap; gap:7px; }
.global-search { width:min(270px,100%); height:32px; gap:7px; padding:0 8px; border:1px solid #334155; border-radius:7px; background:#0f172a; color:#94a3b8; }
.global-search input { min-width:0; flex:1; border:0; outline:0; color:#e2e8f0; background:transparent; font:10px 'Manrope',sans-serif; }
.global-search button { border:0; background:transparent; color:#94a3b8; font-size:15px; }
.zone-select,.view-switch,.log-ticket-button { height:32px; border:1px solid #334155; border-radius:7px; background:#0f172a; color:#cbd5e1; font:600 9px 'Manrope',sans-serif; }
.zone-select { max-width:165px; padding:0 8px; }
.view-switch { gap:2px; padding:3px; }
.view-switch button { height:24px; padding:0 8px; border:0; border-radius:5px; background:transparent; color:#cbd5e1; font-size:9px; }
.view-switch button.active { background:#1e293b; color:#fff; }
.ticket-count { margin-left:3px; padding:1px 5px; border-radius:99px; background:#78350f; color:#fcd34d; font:8px 'DM Mono',monospace; }
.log-ticket-button { padding:0 10px; border:0; background:#0ea5e9; color:#06111c; font-weight:800; }

.gf-workspace { display:grid; grid-template-columns:minmax(0,1fr) 355px; flex:1; min-height:0; }
.map-viewport { position:relative; min-width:0; min-height:0; overflow:hidden; background-color:#f1f4ef; background-image:linear-gradient(to right,#cbd5e155 1px,transparent 1px),linear-gradient(to bottom,#cbd5e155 1px,transparent 1px),radial-gradient(#cbd5e1 1px,transparent 1px); background-size:24px 24px,24px 24px,96px 96px; }
.layer-toolbar { position:absolute; z-index:2; top:10px; left:10px; right:10px; flex-wrap:wrap; gap:8px 11px; padding:8px 10px; border:1px solid #cbd5e1; border-radius:10px; background:#fffffff0; box-shadow:0 8px 24px #33415522; }
.toolbar-caption { padding-right:8px; border-right:1px solid #cbd5e1; color:#64748b; font:700 8px 'DM Mono',monospace; letter-spacing:.1em; }
.layer-toolbar label { display:flex; align-items:center; gap:4px; color:#334155; cursor:pointer; font-size:9px; white-space:nowrap; }
.layer-toolbar input { accent-color:#0ea5e9; }
.map-kpis { gap:8px; margin-left:auto; color:#64748b; font:8px 'DM Mono',monospace; }
.map-kpis b { color:#0284c7; }
.map-kpis span:nth-child(2) b { color:#b45309; }
.map-kpis span:nth-child(3) b { color:#be123c; }
.ground-svg { display:block; width:100%; height:100%; touch-action:none; cursor:grab; }
.ground-svg:active { cursor:grabbing; }
.vector-floorplan { pointer-events:none; }
.room-zone { cursor:pointer; outline:none; transition:opacity .15s; }
.room-zone rect,.room-zone path { fill:var(--zone-fill); fill-opacity:var(--zone-opacity,.2); stroke:#64748b; stroke-width:1.5; vector-effect:non-scaling-stroke; transition:fill .15s,stroke .15s; }
.room-zone text { fill:#334155; font:600 9px 'DM Mono',monospace; pointer-events:none; }
.room-zone.grouped rect { fill-opacity:0; stroke:none; }
.room-zone.grouped text { display:none; }
.room-group-outline { fill:transparent; stroke:#64748b; stroke-width:1.5; vector-effect:non-scaling-stroke; pointer-events:all; cursor:pointer; transition:fill .15s,stroke .15s; }
.room-group-outline:hover,
.room-group-outline:focus,
.room-group-outline.selected { fill:#bae6fd; fill-opacity:.5; stroke:#0284c7; stroke-width:3.5; }
.room-zone:hover rect,.room-zone:hover path,
.room-zone:focus rect,.room-zone:focus path { stroke:#38bdf8; stroke-width:3; }
.room-zone.selected rect,.room-zone.selected path { stroke:#0284c7; stroke-width:3.5; fill:#bae6fd; fill-opacity:.5; }
.room-zone.highlighted rect,.room-zone.highlighted path { stroke:#fb923c; stroke-width:3; }
.room-zone.grouped:hover rect,
.room-zone.grouped:focus rect { fill:#bae6fd; fill-opacity:.5; stroke:#38bdf8; stroke-width:3; }
.room-zone.grouped.selected rect { fill:#bae6fd; fill-opacity:.5; stroke:#0284c7; stroke-width:3.5; }
.room-zone.grouped.highlighted rect { fill:#bae6fd; fill-opacity:.5; stroke:#fb923c; stroke-width:3; }
.room-zone.no-highlight { pointer-events:all; }
.room-zone.no-highlight rect,.room-zone.no-highlight path { fill-opacity:0; stroke:none; }
.room-outline-eraser { fill:none; stroke:#fff; stroke-width:8; pointer-events:none; }
.room-zone.dimmed,.station-unit.dimmed { opacity:.18; }
.station-unit { cursor:pointer; transition:opacity .15s,filter .15s; }
.station-unit rect { fill:#064e3b; stroke:#10b981; stroke-width:1.5; vector-effect:non-scaling-stroke; }
.station-unit text { fill:#ecfdf5; font:7px 'DM Mono',monospace; pointer-events:none; }
.station-unit:hover rect,.station-unit.selected rect { stroke:#38bdf8; stroke-width:3; filter:drop-shadow(0 0 3px #38bdf8aa); }
.station-unit.search-match rect { stroke:#fb923c; stroke-width:3; }
.station-unit.chronic rect { animation:pulse 1.5s ease-in-out infinite; }
.ticket-dot { fill:#fb7185; stroke:#7f1d1d; stroke-width:1; }
.map-tooltip { position:absolute; z-index:4; max-width:240px; padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; background:#fffffff2; color:#1e293b; pointer-events:none; font:9px 'DM Mono',monospace; box-shadow:0 5px 16px #33415522; }
.zoom-controls { position:absolute; z-index:2; left:12px; bottom:12px; display:flex; align-items:center; gap:4px; padding:5px; border:1px solid #cbd5e1; border-radius:9px; background:#fffffff0; box-shadow:0 5px 16px #33415522; }
.zoom-controls button { min-width:28px; height:27px; border:0; border-radius:5px; background:#e2e8f0; color:#334155; font-weight:800; }
.zoom-controls span { min-width:43px; text-align:center; color:#334155; font:9px 'DM Mono',monospace; }
.zoom-controls .fit-button { padding:0 9px; background:#0369a1; font:700 9px 'Manrope',sans-serif; }
.map-legend { position:absolute; z-index:2; right:12px; bottom:12px; width:min(250px,40%); overflow:hidden; border:1px solid #cbd5e1; border-radius:9px; background:#fffffff0; box-shadow:0 5px 16px #33415522; }
.map-legend>button { width:100%; display:flex; align-items:center; justify-content:space-between; padding:8px 10px; border:0; border-bottom:1px solid #cbd5e1; background:#f1f5f9; color:#334155; text-align:left; font-size:9px; font-weight:700; }
.map-legend>button b { color:#64748b; }
.legend-content { padding:8px 10px; }
.legend-content p { margin:0 0 6px; color:#64748b; font:700 8px 'DM Mono',monospace; text-transform:uppercase; }
.legend-items { display:grid; grid-template-columns:1fr 1fr; gap:5px 7px; margin-bottom:9px; color:#334155; font-size:8px; }
.legend-items:last-child { margin-bottom:0; }
.legend-items span { display:flex; align-items:center; gap:5px; }
.legend-items i { width:9px; height:9px; flex:0 0 auto; border:1px solid #64748b; border-radius:2px; }

.inspector-panel { display:flex; flex-direction:column; min-height:0; border-left:1px solid #1e293b; background:#0f172a; }
.inspector-tabs { display:grid; grid-template-columns:repeat(3,1fr); gap:3px; padding:8px; border-bottom:1px solid #1e293b; background:#080d1a; }
.inspector-tabs button { min-height:29px; border:0; border-radius:5px; background:transparent; color:#94a3b8; font-size:9px; font-weight:700; }
.inspector-tabs button.active { background:#1e293b; color:#fff; }
.inspector-tabs button span { margin-left:3px; color:#fbbf24; font:8px 'DM Mono',monospace; }
.inspector-heading { justify-content:space-between; gap:8px; padding:11px 12px; border-bottom:1px solid #1e293b; }
.inspector-heading>div { min-width:0; }
.inspector-heading span { color:#94a3b8; font:8px 'DM Mono',monospace; }
.inspector-heading h3 { margin:4px 0 0; overflow:hidden; color:#f8fafc; font-size:12px; text-overflow:ellipsis; white-space:nowrap; }
.inspector-badge { flex:0 0 auto; padding:5px 7px; border:1px solid #475569; border-radius:99px; background:#1e293b; color:#cbd5e1; font:700 8px 'DM Mono',monospace; }
.inspector-body { flex:1; min-height:0; overflow:auto; padding:10px; background:#0f172a; }
.inspector-footer { display:flex; justify-content:space-between; padding:8px 10px; border-top:1px solid #1e293b; background:#080d1a; color:#94a3b8; font:8px 'DM Mono',monospace; }
.inspector-card { margin-bottom:9px; padding:10px; border:1px solid #1e293b; border-radius:9px; background:#080d1ae8; }
.card-title { justify-content:space-between; gap:6px; margin-bottom:8px; }
.card-title h4,.inspector-card h4 { margin:0; color:#cbd5e1; font-size:9px; font-weight:800; letter-spacing:.03em; text-transform:uppercase; }
.card-title button { border:0; background:transparent; color:#38bdf8; font-size:8px; font-weight:700; }
.empty-note { margin:7px 0; color:#94a3b8; font-size:9px; line-height:1.55; }
.inline-error { padding:8px; border:1px solid #7f1d1d; border-radius:6px; background:#450a0a; color:#fecaca; font-size:9px; }
.metric-grid { display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:9px; }
.metric-grid article { min-height:72px; padding:9px; border:1px solid #1e293b; border-radius:8px; background:#080d1a; }
.metric-grid span,.metric-grid small { display:block; color:#94a3b8; font:8px 'DM Mono',monospace; }
.metric-grid strong { display:block; margin:4px 0 2px; color:#fbbf24; font-size:19px; }
.metric-grid article:nth-child(2) strong { color:#fb7185; }
.metric-grid article:nth-child(3) strong { color:#fda4af; }
.metric-grid article:nth-child(4) strong { color:#38bdf8; }
.rank-row { width:100%; display:grid; grid-template-columns:17px auto 1fr 20px; align-items:center; gap:6px; margin:3px 0; padding:5px; border:0; border-radius:5px; background:transparent; color:#e2e8f0; text-align:left; font-size:9px; }
.rank-row:hover,.recent-ticket:hover,.directory-row:hover,.hotspot-row:hover { background:#1e293b; }
.rank-index { color:#64748b; font:8px 'DM Mono',monospace; }
.rank-bar { height:5px; overflow:hidden; border-radius:5px; background:#1e293b; }
.rank-bar i { display:block; height:100%; border-radius:5px; background:#f97316; }
.rank-row>b { text-align:right; font:700 9px 'DM Mono',monospace; }
.category-row { margin:8px 0; color:#cbd5e1; font-size:8px; }
.category-row>div { display:flex; justify-content:space-between; margin-bottom:4px; }
.category-row>i { display:block; height:5px; overflow:hidden; border-radius:6px; background:#1e293b; }
.category-row em { display:block; height:100%; border-radius:6px; background:#0ea5e9; }
.recent-ticket { width:100%; display:block; margin:4px 0; padding:7px; border:1px solid #1e293b; border-radius:6px; background:#0f172a; color:#cbd5e1; text-align:left; }
.recent-ticket span { display:flex; justify-content:space-between; gap:8px; }
.recent-ticket span b { color:#38bdf8; font:700 8px 'DM Mono',monospace; }
.recent-ticket time,.recent-ticket small { color:#94a3b8; font-size:8px; }
.recent-ticket strong,.recent-ticket small { display:block; margin-top:3px; }
.directory-search { display:flex; gap:6px; margin-bottom:8px; padding:7px; border:1px solid #334155; border-radius:6px; color:#94a3b8; background:#080d1a; }
.directory-search input { width:100%; border:0; outline:0; color:#e2e8f0; background:transparent; font-size:9px; }
.directory-list { display:flex; flex-direction:column; }
.directory-row { width:100%; display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px; border:0; border-bottom:1px solid #1e293b; background:transparent; color:#e2e8f0; text-align:left; }
.directory-row span { min-width:0; display:flex; flex-direction:column; gap:3px; }
.directory-row strong { font-size:9px; }
.directory-row small,.directory-row>b { color:#94a3b8; font-size:8px; }
.directory-row>b { flex:0 0 auto; font:8px 'DM Mono',monospace; }
.room-detail p { color:#94a3b8; font-size:9px; line-height:1.5; }
.detail-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; padding:4px 0 10px; }
.detail-grid div { display:flex; flex-direction:column; gap:4px; }
.detail-grid span { color:#94a3b8; font:7px 'DM Mono',monospace; }
.detail-grid b { color:#e2e8f0; font:700 9px 'DM Mono',monospace; }
.room-detail>h4 { margin:12px 0 4px; }
.station-summary { justify-content:space-between; gap:7px; margin-bottom:9px; padding:10px; border:1px solid #1e293b; border-radius:8px; background:#080d1a; }
.station-summary div { display:flex; flex-direction:column; gap:4px; }
.station-summary span { color:#94a3b8; font:8px 'DM Mono',monospace; }
.station-summary strong { color:#f8fafc; font:800 16px 'DM Mono',monospace; }
.station-summary>b { color:#34d399; font:700 8px 'DM Mono',monospace; }
.network-grid button { width:100%; display:flex; flex-direction:column; gap:3px; margin-top:5px; padding:7px; border:1px solid #1e293b; border-radius:6px; background:#0f172a; color:#cbd5e1; text-align:left; }
.network-grid span,.network-grid small { color:#94a3b8; font-size:8px; }
.network-grid strong { color:#7dd3fc; font:700 9px 'DM Mono',monospace; }
.asset-row { display:flex; align-items:center; gap:4px; margin:5px 0; padding:7px; border:1px solid #1e293b; border-radius:6px; background:#0f172a; }
.asset-row div { display:flex; flex:1; min-width:0; flex-direction:column; gap:3px; }
.asset-row div span,.asset-row div small { color:#94a3b8; font-size:7px; }
.asset-row div strong { overflow:hidden; color:#e2e8f0; font-size:9px; text-overflow:ellipsis; }
.asset-row button { padding:4px 5px; border:1px solid #334155; border-radius:4px; background:#1e293b; color:#cbd5e1; font-size:7px; }
.ticket-row { margin:6px 0; padding:8px; border:1px solid #1e293b; border-radius:7px; background:#0f172a; }
.ticket-row-top { justify-content:space-between; gap:5px; }
.ticket-row-top strong { color:#38bdf8; font:700 9px 'DM Mono',monospace; }
.ticket-status { padding:2px 5px; border-radius:99px; background:#7f1d1d; color:#fecaca; font-size:7px; }
.ticket-status.status-in-progress { background:#78350f; color:#fde68a; }
.ticket-status.status-resolved,.ticket-status.status-closed { background:#064e3b; color:#a7f3d0; }
.ticket-row>small { display:block; margin-top:5px; color:#94a3b8; font-size:7px; }
.ticket-row p { margin:6px 0 0; color:#cbd5e1; font-size:8px; line-height:1.45; }
.ticket-row p.resolution { color:#94a3b8; }
.status-editor { display:flex; justify-content:space-between; align-items:center; margin-top:7px; color:#94a3b8; font-size:8px; }
.status-editor select { padding:4px; border:1px solid #334155; border-radius:5px; background:#080d1a; color:#e2e8f0; font-size:8px; }
.station-actions { gap:6px; margin:8px 0; }
.secondary-button,.primary-button { min-height:31px; padding:0 9px; border-radius:6px; font:700 9px 'Manrope',sans-serif; }
.secondary-button { border:1px solid #334155; background:#1e293b; color:#cbd5e1; }
.primary-button { border:0; background:#0ea5e9; color:#06111c; }
.station-actions .secondary-button,.station-actions .primary-button { flex:1; }
.full-button { width:100%; margin-top:10px; }
.welcome-card h4 { color:#f1f5f9; }
.welcome-card p { margin:7px 0 0; color:#cbd5e1; font-size:9px; line-height:1.6; }
.hotspot-row { width:100%; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px; border:0; border-radius:6px; background:transparent; color:#e2e8f0; text-align:left; }
.hotspot-row span { display:flex; flex-direction:column; gap:3px; }
.hotspot-row strong { font:700 9px 'DM Mono',monospace; }
.hotspot-row small,.hotspot-row>b { color:#94a3b8; font-size:8px; }
.summary-pair { display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #1e293b; color:#94a3b8; font-size:8px; }
.summary-pair b { color:#e2e8f0; }

.modal-backdrop { position:fixed; z-index:30; inset:0; display:grid; place-items:center; overflow:auto; padding:16px; background:#020617cc; backdrop-filter:blur(4px); }
.data-modal { width:min(480px,100%); max-height:calc(100vh - 32px); overflow:auto; padding:15px; border:1px solid #334155; border-radius:12px; background:#0f172a; color:#e2e8f0; box-shadow:0 20px 60px #0009; }
.data-modal header { display:flex; justify-content:space-between; align-items:center; margin:-15px -15px 14px; padding:12px 15px; border-bottom:1px solid #1e293b; background:#080d1a; }
.data-modal header span { color:#38bdf8; font:8px 'DM Mono',monospace; text-transform:uppercase; }
.data-modal header h3 { margin:4px 0 0; font-size:13px; }
.data-modal header button { border:0; background:transparent; color:#94a3b8; font-size:20px; }
.data-modal>label,.modal-grid label { display:flex; flex-direction:column; gap:5px; margin:9px 0; color:#cbd5e1; font-size:9px; font-weight:700; }
.data-modal input,.data-modal select,.data-modal textarea { width:100%; padding:8px; border:1px solid #334155; border-radius:6px; outline:0; background:#080d1a; color:#e2e8f0; font:9px 'Manrope',sans-serif; }
.data-modal textarea { resize:vertical; }
.data-modal input:focus,.data-modal select:focus,.data-modal textarea:focus { border-color:#38bdf8; }
.modal-grid { display:grid; grid-template-columns:1fr 1fr; gap:9px; }
.data-modal footer { display:flex; justify-content:flex-end; gap:7px; margin-top:13px; padding-top:11px; border-top:1px solid #1e293b; }
.data-modal footer button { min-width:86px; }
.toast-message { position:fixed; z-index:40; bottom:18px; left:50%; transform:translateX(-50%); padding:9px 13px; border:1px solid #334155; border-radius:8px; background:#0f172a; color:#e2e8f0; box-shadow:0 8px 24px #0008; font-size:9px; }
@keyframes pulse { 50% { opacity:.65; } }

@media (max-width: 1050px) {
  .gf-workspace { grid-template-columns:minmax(0,1fr) 315px; }
  .map-kpis { display:none; }
}
@media (max-width: 760px) {
  .gf-dashboard { min-height:750px; overflow:visible; }
  .gf-workspace { grid-template-columns:1fr; grid-template-rows:minmax(430px,55vh) minmax(390px,auto); }
  .inspector-panel { border-top:1px solid #1e293b; border-left:0; }
  .command-brand { min-width:0; }
  .command-title-line h2 { font-size:10px; }
  .command-actions { justify-content:flex-start; }
  .global-search { flex:1; width:auto; }
  .zone-select { max-width:145px; }
  .layer-toolbar { gap:5px 8px; }
  .toolbar-caption { display:none; }
  .map-legend { width:190px; }
}
</style>
