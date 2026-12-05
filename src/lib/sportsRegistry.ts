export interface SportCapabilitySpec {
  id: string;
  name: string;
  profileSelectionSupported: boolean;
  standardizedPhysicalBatterySupported: boolean;
  aiPoseModuleImplemented: boolean;
  notes: string;
}

/**
 * Explicit capability matrix distinguishing profile-selection sports from
 * standardized physical battery protocols and implemented AI Pose modules.
 */
export const INDIA_SPORTS_REGISTRY: readonly SportCapabilitySpec[] = [
  {
    id: 'athletics',
    name: 'Athletics',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Covered by 30m Sprint, Vertical Jump, 20m Beep Test, and Squat Pose Conditioning.',
  },
  {
    id: 'badminton',
    name: 'Badminton',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Android Sports Arena preview & Web profile/agility battery; dedicated AI stroke module not yet implemented.',
  },
  {
    id: 'cricket',
    name: 'Cricket',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & general conditioning battery supported; bowling/batting AI module requires future validation.',
  },
  {
    id: 'football',
    name: 'Football',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & agility/endurance battery supported.',
  },
  {
    id: 'hockey',
    name: 'Hockey',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & agility/endurance battery supported.',
  },
  {
    id: 'basketball',
    name: 'Basketball',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & vertical jump/agility battery supported.',
  },
  {
    id: 'volleyball',
    name: 'Volleyball',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & vertical jump battery supported.',
  },
  {
    id: 'kabaddi',
    name: 'Kabaddi',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & agility/power battery supported.',
  },
  {
    id: 'wrestling',
    name: 'Wrestling',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & strength/flexibility battery supported.',
  },
  {
    id: 'boxing',
    name: 'Boxing',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & conditioning battery supported.',
  },
  {
    id: 'kho_kho',
    name: 'Kho-Kho',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & sprint/agility battery supported.',
  },
  {
    id: 'table_tennis',
    name: 'Table Tennis',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & agility battery supported.',
  },
  {
    id: 'tennis',
    name: 'Tennis',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & agility battery supported.',
  },
  {
    id: 'weightlifting',
    name: 'Weightlifting',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & lower-body power battery supported; barbell tracking not implemented.',
  },
  {
    id: 'swimming',
    name: 'Swimming',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & endurance battery supported; underwater/pool pose tracking not implemented.',
  },
  {
    id: 'shooting',
    name: 'Shooting',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile supported; precision stability AI module not implemented.',
  },
  {
    id: 'archery',
    name: 'Archery',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile supported; draw-posture AI module not implemented.',
  },
  {
    id: 'gymnastics',
    name: 'Gymnastics',
    profileSelectionSupported: true,
    standardizedPhysicalBatterySupported: true,
    aiPoseModuleImplemented: false,
    notes: 'Profile & flexibility battery supported.',
  },
] as const;

export const PROFILE_SPORT_NAMES: readonly string[] = INDIA_SPORTS_REGISTRY.map((s) => s.name);
