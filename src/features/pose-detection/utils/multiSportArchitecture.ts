/**
 * PratibhaScan Web — Multi-Sport AI Architecture Matrix
 *
 * Extensible specification for future sport-specific AI movement modules.
 * Strictly separates experimental/unimplemented modules from the active
 * Bodyweight Squat FSM so no unimplemented sport is misrepresented as live AI.
 */

export interface MultiSportAIModuleSpec {
  sportId: string;
  sportName: string;
  relevantMovements: string[];
  requiredLandmarks: string[];
  measurableCharacteristics: string[];
  cameraRequirements: string;
  assessmentLimitations: string;
  validationRequirements: string;
  developmentComplexity: 'low' | 'moderate' | 'high';
  productionStatus: 'squat_conditioning_active' | 'experimental_not_implemented';
}

export const MULTI_SPORT_AI_ARCHITECTURE: readonly MultiSportAIModuleSpec[] = [
  {
    sportId: 'athletics',
    sportName: 'Athletics',
    relevantMovements: ['Bodyweight squat conditioning', 'Sprint start posture', 'Takeoff knee flexion'],
    requiredLandmarks: ['Shoulders', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['2D knee/hip flexion angles', 'Trunk inclination', 'Repetition tempo'],
    cameraRequirements: 'Side or 45° oblique, 6–9 ft distance, stable tripod',
    assessmentLimitations: '2D planar projection; sprint speed requires external timing gates.',
    validationRequirements: 'Optical motion-capture / goniometer MAE & ICC trial (30–50 participants).',
    developmentComplexity: 'low',
    productionStatus: 'squat_conditioning_active',
  },
  {
    sportId: 'badminton',
    sportName: 'Badminton',
    relevantMovements: ['Split-step recovery', 'Front-court lunge', 'Overhead clear shoulder extension'],
    requiredLandmarks: ['Shoulders', 'Elbows', 'Wrists', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Lunge knee angle', 'Bilateral symmetry', 'Shoulder elevation angle'],
    cameraRequirements: '45° front-oblique, 8–10 ft, >= 60fps recommended for racket swing',
    assessmentLimitations: '30fps webcam motion blur during fast overhead swings; shuttlecock not tracked.',
    validationRequirements: 'High-speed dual-camera reference + coach rating agreement.',
    developmentComplexity: 'moderate',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'cricket',
    sportName: 'Cricket',
    relevantMovements: ['Bowling arm extension', 'Batting stance balance', 'Fielding squat pickup'],
    requiredLandmarks: ['Shoulders', 'Elbows', 'Wrists', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Elbow flexion/extension arc', 'Shoulder-hip separation proxy', 'Stance width ratio'],
    cameraRequirements: 'Side + front orthogonal views, 10–12 ft, >= 60fps for bowling release',
    assessmentLimitations: 'Monocular 2D cannot verify legal bowling elbow-extension tolerances without 3D capture.',
    validationRequirements: 'Multi-camera 3D biomechanics lab comparison.',
    developmentComplexity: 'high',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'football',
    sportName: 'Football',
    relevantMovements: ['Single-leg balance', 'Deceleration squat', 'Kick preparation hip extension'],
    requiredLandmarks: ['Hips', 'Knees', 'Ankles', 'Shoulders'],
    measurableCharacteristics: ['2D knee alignment proxy', 'Hip-knee flexion', 'Trunk stability'],
    cameraRequirements: 'Front or 45° oblique, 6–9 ft, flat non-slip surface',
    assessmentLimitations: 'No ground-reaction force or ball-contact physics.',
    validationRequirements: 'Force-plate + 3D motion-capture comparison.',
    developmentComplexity: 'moderate',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'basketball',
    sportName: 'Basketball',
    relevantMovements: ['Countermovement jump prep', 'Defensive slide squat', 'Shooting elbow alignment'],
    requiredLandmarks: ['Shoulders', 'Elbows', 'Wrists', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Prep knee/hip flexion', 'Elbow shooting angle', 'Landing symmetry proxy'],
    cameraRequirements: 'Side or front, 8–10 ft, full overhead clearance',
    assessmentLimitations: 'Jump height in cm requires calibrated reference or force mat.',
    validationRequirements: 'Jump mat / optical mocap validation.',
    developmentComplexity: 'moderate',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'volleyball',
    sportName: 'Volleyball',
    relevantMovements: ['Approach jump crouch', 'Blocking arm reach', 'Receive squat posture'],
    requiredLandmarks: ['Shoulders', 'Elbows', 'Wrists', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Crouch depth angle', 'Shoulder elevation', 'Bilateral takeoff symmetry'],
    cameraRequirements: 'Side view, 8–10 ft, high ceiling clearance',
    assessmentLimitations: '3D trunk twist during spike approach cannot be measured in 2D.',
    validationRequirements: '3D optical capture + jump-height reference.',
    developmentComplexity: 'moderate',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'kabaddi',
    sportName: 'Kabaddi',
    relevantMovements: ['Low defensive crouch', 'Lateral lunge reach', 'Balance recovery'],
    requiredLandmarks: ['Shoulders', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Low-stance knee flexion', 'Trunk inclination', 'Hold duration'],
    cameraRequirements: '45° oblique, 6–9 ft, single subject only',
    assessmentLimitations: 'Multi-person contact occlusion prevents reliable live match tracking.',
    validationRequirements: 'Controlled solo mat trials with coach annotation.',
    developmentComplexity: 'moderate',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'wrestling',
    sportName: 'Wrestling',
    relevantMovements: ['Stance level change', 'Bridge mobility posture', 'Hip hinge control'],
    requiredLandmarks: ['Shoulders', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Hip-hinge angle', 'Knee flexion depth', 'Posture stability'],
    cameraRequirements: 'Side view, 6–9 ft, solo mat drill only',
    assessmentLimitations: 'Sparring occlusion and floor contact obscure landmarks.',
    validationRequirements: 'Solo drill reference + coach evaluation.',
    developmentComplexity: 'high',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'hockey',
    sportName: 'Hockey',
    relevantMovements: ['Low dribbling crouch', 'Lunge reach stability', 'Trunk endurance posture'],
    requiredLandmarks: ['Shoulders', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Knee/hip flexion angles', 'Torso inclination range'],
    cameraRequirements: 'Side or 45° oblique, 8–10 ft',
    assessmentLimitations: 'Stick occlusion and turf glare affect lower-limb visibility.',
    validationRequirements: 'Controlled turf drill validation.',
    developmentComplexity: 'moderate',
    productionStatus: 'experimental_not_implemented',
  },
  {
    sportId: 'tennis',
    sportName: 'Tennis',
    relevantMovements: ['Split-step readiness', 'Serve shoulder/elbow extension', 'Open-stance squat'],
    requiredLandmarks: ['Shoulders', 'Elbows', 'Wrists', 'Hips', 'Knees', 'Ankles'],
    measurableCharacteristics: ['Shoulder & elbow angles', 'Knee bend depth', 'Bilateral symmetry'],
    cameraRequirements: '45° oblique or side, 8–10 ft, >= 60fps for serve',
    assessmentLimitations: 'High-speed racket swing causes 30fps motion blur.',
    validationRequirements: 'High-speed reference camera comparison.',
    developmentComplexity: 'high',
    productionStatus: 'experimental_not_implemented',
  },
];
