import type { ExerciseLibraryItem } from "@/types/fitplan";

export const SYSTEM_EXERCISES: ExerciseLibraryItem[] = [
  {
    "id": "machine-chest-press",
    "name": "Machine chest press",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Triceps",
      "Front delts"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Adjust seat so handles align with mid-chest; keep shoulder blades back against the pad and press smoothly without locking elbows.",
    "commonMistakes": [
      "Setting the seat too high or too low so shoulders roll forward",
      "Bouncing the weight stack between reps",
      "Shrugging shoulders toward the ears"
    ],
    "alternatives": [
      "Dumbbell bench press",
      "Push-ups",
      "Barbell bench press"
    ],
    "videoSearchQuery": "Machine chest press proper exercise form tutorial",
    "imageUrl": "/exercises/machine-chest-press-0.jpg",
    "secondaryImageUrl": "/exercises/machine-chest-press-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/Qu7-ceCvq7w"
  },
  {
    "id": "incline-dumbbell-press",
    "name": "Incline dumbbell press",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Front delts",
      "Triceps"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Set bench to 30 degrees, plant feet firmly, lower dumbbells under control toward upper chest with elbows at ~45 degrees, and press smoothly.",
    "commonMistakes": [
      "Setting incline too steep (45–60° shifts load onto shoulders)",
      "Flaring elbows out to 90 degrees",
      "Cutting range of motion short"
    ],
    "alternatives": [
      "Incline machine press",
      "Push-ups (feet elevated)",
      "Dumbbell bench press"
    ],
    "videoSearchQuery": "Incline dumbbell press proper exercise form tutorial",
    "imageUrl": "/exercises/incline-dumbbell-press-0.jpg",
    "secondaryImageUrl": "/exercises/incline-dumbbell-press-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/8fXfwG4ftaQ"
  },
  {
    "id": "dumbbell-bench-press",
    "name": "Dumbbell bench press",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Triceps",
      "Front delts"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Lie flat with feet planted, retract shoulder blades, lower dumbbells to outer chest with elbows ~45°, and press smoothly.",
    "commonMistakes": [
      "Flaring elbows straight out",
      "Bouncing dumbbells off chest"
    ],
    "alternatives": [
      "Machine chest press",
      "Push-ups",
      "Barbell bench press"
    ],
    "videoSearchQuery": "Dumbbell bench press proper exercise form tutorial",
    "imageUrl": "/exercises/dumbbell-bench-press-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-bench-press-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/mTaiQemkEpU"
  },
  {
    "id": "barbell-bench-press",
    "name": "Barbell bench press",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Triceps",
      "Front delts"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Lie back on a flat bench. Using a medium width grip (a grip that creates a 90-degree angle in the middle of the movement between the forearms and the upper arms), lift the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
    "commonMistakes": [
      "Flaring elbows out 90 degrees",
      "Bouncing bar off the chest",
      "Lifting hips off bench"
    ],
    "alternatives": [
      "Dumbbell bench press",
      "Machine chest press",
      "Push-ups"
    ],
    "videoSearchQuery": "Barbell bench press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/XjrsqShr-Ic",
    "imageUrl": "/exercises/barbell-bench-press-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-bench-press-1.jpg"
  },
  {
    "id": "incline-barbell-bench-press",
    "name": "Incline barbell bench press",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Front delts",
      "Triceps"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Lie back on an incline bench. Using a medium-width grip (a grip that creates a 90-degree angle in the middle of the movement between the forearms and the upper arms), lift the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
    "commonMistakes": [
      "Setting bench incline too steep (above 45 degrees)",
      "Pressing bar straight over neck instead of mid-chest angle"
    ],
    "alternatives": [
      "Incline dumbbell press",
      "Incline machine press"
    ],
    "videoSearchQuery": "Incline barbell bench press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/98HWfiRonkE",
    "imageUrl": "/exercises/incline-barbell-bench-press-0.jpg",
    "secondaryImageUrl": "/exercises/incline-barbell-bench-press-1.jpg"
  },
  {
    "id": "cable-chest-fly",
    "name": "Cable chest fly",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Front delts"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "To get yourself into the starting position, place the pulleys on a high position (above your head), select the resistance to be used and hold the pulleys in each hand. Step forward in front of an imaginary straight line between both pulleys while pulling your arms together in front of you.",
    "commonMistakes": [
      "Turning fly motion into a press",
      "Hyperextending shoulders too far backward"
    ],
    "alternatives": [
      "Dumbbell chest fly",
      "Pec deck machine fly"
    ],
    "videoSearchQuery": "Cable chest fly proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/I-Ue34qLxc4",
    "imageUrl": "/exercises/cable-chest-fly-0.jpg",
    "secondaryImageUrl": "/exercises/cable-chest-fly-1.jpg"
  },
  {
    "id": "dumbbell-flyes",
    "name": "Dumbbell chest fly",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Front delts"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Lie down on a flat bench with a dumbbell on each hand resting on top of your thighs. The palms of your hand will be facing each other.",
    "commonMistakes": [
      "Straightening elbows completely under heavy load",
      "Lowering below comfortable shoulder stretch"
    ],
    "alternatives": [
      "Cable chest fly",
      "Pec deck machine fly"
    ],
    "videoSearchQuery": "Dumbbell chest fly proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/rk8YayRoTRQ",
    "imageUrl": "/exercises/dumbbell-flyes-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-flyes-1.jpg"
  },
  {
    "id": "pec-deck-fly",
    "name": "Pec deck machine fly",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Front delts"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Sit on the machine with your back flat on the pad. Take hold of the handles. Your upper arms should be positioned parallel to the floor; adjust the machine accordingly. This will be your starting position. Push the handles together slowly as you squeeze your chest in the middle.",
    "commonMistakes": [
      "Letting shoulder blades protract forward",
      "Slamming weight stack back between reps"
    ],
    "alternatives": [
      "Cable chest fly",
      "Dumbbell chest fly"
    ],
    "videoSearchQuery": "Pec deck machine fly proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/a9vQ_hwIksU",
    "imageUrl": "/exercises/pec-deck-fly-0.jpg",
    "secondaryImageUrl": "/exercises/pec-deck-fly-1.jpg"
  },
  {
    "id": "push-ups",
    "name": "Push-ups",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Triceps",
      "Core",
      "Front delts"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lie on the floor face down and place your hands about 36 inches apart while holding your torso up at arms length. Next, lower yourself downward until your chest almost touches the floor as you inhale. Now breathe out and press your upper body back up to the starting position while squeezing your chest.",
    "commonMistakes": [
      "Sagging lower back",
      "Flaring elbows wide",
      "Cutting depth short of full range"
    ],
    "alternatives": [
      "Incline push-ups",
      "Machine chest press"
    ],
    "videoSearchQuery": "Push-ups proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/uLgIVNO4fcI",
    "imageUrl": "/exercises/push-ups-0.jpg",
    "secondaryImageUrl": "/exercises/push-ups-1.jpg"
  },
  {
    "id": "chest-dips",
    "name": "Chest dips",
    "muscleGroup": "Chest",
    "secondaryMuscles": [
      "Triceps",
      "Front delts"
    ],
    "equipment": "Bodyweight",
    "difficulty": "intermediate",
    "instructions": "For this exercise you will need access to parallel bars. To get yourself into the starting position, hold your body at arms length (arms locked) above the bars.",
    "commonMistakes": [
      "Shrugging shoulders toward ears",
      "Dropping too fast without control"
    ],
    "alternatives": [
      "Decline dumbbell press",
      "Push-ups"
    ],
    "videoSearchQuery": "Chest dips proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/Zh5xZnL1WzI",
    "imageUrl": "/exercises/chest-dips-0.jpg",
    "secondaryImageUrl": "/exercises/chest-dips-1.jpg"
  },
  {
    "id": "lat-pulldown",
    "name": "Lat pulldown",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Rear delts"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Grip slightly wider than shoulder width, brace core, and pull the bar toward your upper chest while driving elbows down.",
    "commonMistakes": [
      "Leaning far backward to swing the weight down",
      "Pulling behind the neck",
      "Using arms without depressing shoulder blades"
    ],
    "alternatives": [
      "Assisted pull-ups",
      "Single-arm dumbbell row",
      "Cable pullover"
    ],
    "videoSearchQuery": "Lat pulldown proper exercise form tutorial",
    "imageUrl": "/exercises/lat-pulldown-0.jpg",
    "secondaryImageUrl": "/exercises/lat-pulldown-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/bNmvKpJSWKM"
  },
  {
    "id": "seated-cable-row",
    "name": "Seated cable row",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Mid traps",
      "Rhomboids"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Keep torso tall and stable; pull handle toward lower ribs by squeezing shoulder blades together, then return slowly.",
    "commonMistakes": [
      "Rounding the lower back at the stretch",
      "Rocking torso back and forth with momentum",
      "Shrugging upper traps"
    ],
    "alternatives": [
      "Chest-supported machine row",
      "Dumbbell row",
      "Inverted row"
    ],
    "videoSearchQuery": "Seated cable row proper exercise form tutorial",
    "imageUrl": "/exercises/seated-cable-row-0.jpg",
    "secondaryImageUrl": "/exercises/seated-cable-row-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/8QuMq1GMMng"
  },
  {
    "id": "bent-over-barbell-row",
    "name": "Barbell bent-over row",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Rear delts",
      "Lower back"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Holding a barbell with a pronated grip (palms facing down), bend your knees slightly and bring your torso forward, by bending at the waist, while keeping the back straight until it is almost parallel to the floor. Make sure that you keep the head up.",
    "commonMistakes": [
      "Rounding lumbar spine",
      "Standing too upright and jerking weight with momentum"
    ],
    "alternatives": [
      "Chest-supported T-bar row",
      "Single-arm dumbbell row"
    ],
    "videoSearchQuery": "Barbell bent-over row proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/phVtqawIgbk",
    "imageUrl": "/exercises/bent-over-barbell-row-0.jpg",
    "secondaryImageUrl": "/exercises/bent-over-barbell-row-1.jpg"
  },
  {
    "id": "single-arm-dumbbell-row",
    "name": "Single-arm dumbbell row",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Rear delts",
      "Lats"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Choose a flat bench and place a dumbbell on each side of it. Place the right leg on top of the end of the bench, bend your torso forward from the waist until your upper body is parallel to the floor, and place your right hand on the other end of the bench for support.",
    "commonMistakes": [
      "Twisting torso excessively to heave weight",
      "Pulling straight up to chest instead of driving elbow toward hip"
    ],
    "alternatives": [
      "Seated cable row",
      "Chest-supported T-bar row"
    ],
    "videoSearchQuery": "Single-arm dumbbell row proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/H8jf3DwlIlo",
    "imageUrl": "/exercises/single-arm-dumbbell-row-0.jpg",
    "secondaryImageUrl": "/exercises/single-arm-dumbbell-row-1.jpg"
  },
  {
    "id": "pull-ups",
    "name": "Pull-ups",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Forearms",
      "Rear delts"
    ],
    "equipment": "Bodyweight",
    "difficulty": "intermediate",
    "instructions": "Grab the pull-up bar with the palms facing forward using the prescribed grip. Note on grips: For a wide grip, your hands need to be spaced out at a distance wider than your shoulder width.",
    "commonMistakes": [
      "Kipping legs for momentum",
      "Half reps without lowering to a controlled stretch"
    ],
    "alternatives": [
      "Lat pulldown",
      "Assisted pull-ups",
      "Chin-ups"
    ],
    "videoSearchQuery": "Pull-ups proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/FVqgCT9H1pg",
    "imageUrl": "/exercises/pull-ups-0.jpg",
    "secondaryImageUrl": "/exercises/pull-ups-1.jpg"
  },
  {
    "id": "chin-ups",
    "name": "Chin-ups",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Forearms"
    ],
    "equipment": "Bodyweight",
    "difficulty": "intermediate",
    "instructions": "Grab the pull-up bar with the palms facing your torso and a grip closer than the shoulder width. As you have both arms extended in front of you holding the bar at the chosen grip width, keep your torso as straight as possible while creating a curvature on your lower back and sticking your chest out.",
    "commonMistakes": [
      "Swinging hips",
      "Rounding shoulders forward at top of bar"
    ],
    "alternatives": [
      "Underhand lat pulldown",
      "Pull-ups"
    ],
    "videoSearchQuery": "Chin-ups proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/Z8bG_JxcWCw",
    "imageUrl": "/exercises/chin-ups-0.jpg",
    "secondaryImageUrl": "/exercises/chin-ups-1.jpg"
  },
  {
    "id": "chest-supported-row",
    "name": "Chest-supported T-bar row",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Rhomboids",
      "Rear delts"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Load up the T-bar Row Machine with the desired weight and adjust the leg height so that your upper chest is at the top of the pad. In some machines all you can do is stand on the appropriate step that allows you to be at a height that has the upper chest at the top of the pad.",
    "commonMistakes": [
      "Lifting chest off pad to swing heavy load",
      "Cutting scapular stretch short"
    ],
    "alternatives": [
      "Seated cable row",
      "Dumbbell incline row"
    ],
    "videoSearchQuery": "Chest-supported T-bar row proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/-avLxYko1k0",
    "imageUrl": "/exercises/chest-supported-row-0.jpg",
    "secondaryImageUrl": "/exercises/chest-supported-row-1.jpg"
  },
  {
    "id": "t-bar-row",
    "name": "T-bar row",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Biceps",
      "Mid traps",
      "Lower back"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Position a bar into a landmine or in a corner to keep it from moving. Load an appropriate weight onto your end. Stand over the bar, and position a Double D row handle around the bar next to the collar. Using your hips and legs, rise to a standing position. Assume a wide stance with your hips back and your chest up.",
    "commonMistakes": [
      "Rounding lower back",
      "Jerking torso upward during concentric pull"
    ],
    "alternatives": [
      "Chest-supported T-bar row",
      "Seated cable row"
    ],
    "videoSearchQuery": "T-bar row proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/8pR3JoZ0iBU",
    "imageUrl": "/exercises/t-bar-row-0.jpg",
    "secondaryImageUrl": "/exercises/t-bar-row-1.jpg"
  },
  {
    "id": "straight-arm-pulldown",
    "name": "Straight-arm cable pulldown",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Triceps long head",
      "Core"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Attach a rope to a high pulley and make your weight selection. Stand a couple feet back from the pulley with your feet staggered and take the rope with both hands. Lean forward from the hip, keeping your back straight, with your arms extended up in front of you. This will be your starting position.",
    "commonMistakes": [
      "Bending elbows into a triceps pushdown",
      "Arching lower back excessively"
    ],
    "alternatives": [
      "Dumbbell pullover",
      "Lat pulldown"
    ],
    "videoSearchQuery": "Straight-arm cable pulldown proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/hAMcfubonDc",
    "imageUrl": "/exercises/straight-arm-pulldown-0.jpg",
    "secondaryImageUrl": "/exercises/straight-arm-pulldown-1.jpg"
  },
  {
    "id": "back-extension",
    "name": "45-degree back extension",
    "muscleGroup": "Back",
    "secondaryMuscles": [
      "Glutes",
      "Hamstrings"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Lie face down on a hyperextension bench, tucking your ankles securely under the footpads. Adjust the upper pad if possible so your upper thighs lie flat across the wide pad, leaving enough room for you to bend at the waist without any restriction.",
    "commonMistakes": [
      "Hyperextending spine past neutral at top",
      "Moving too rapidly"
    ],
    "alternatives": [
      "Dumbbell Romanian deadlift",
      "Barbell good morning"
    ],
    "videoSearchQuery": "45-degree back extension proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/H4tT7vrQ7eU",
    "imageUrl": "/exercises/back-extension-0.jpg",
    "secondaryImageUrl": "/exercises/back-extension-1.jpg"
  },
  {
    "id": "dumbbell-lateral-raise",
    "name": "Dumbbell lateral raise",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Upper traps"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Stand tall with slight elbow bend, raise dumbbells out to the sides to shoulder height leading with elbows, and lower slowly.",
    "commonMistakes": [
      "Using weights that are too heavy and swinging the torso",
      "Lifting above shoulder height while shrugging"
    ],
    "alternatives": [
      "Cable lateral raise",
      "Machine lateral raise"
    ],
    "videoSearchQuery": "Dumbbell lateral raise proper exercise form tutorial",
    "imageUrl": "/exercises/dumbbell-lateral-raise-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-lateral-raise-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/Kl3LEzQ5Zqs"
  },
  {
    "id": "machine-shoulder-press",
    "name": "Machine shoulder press",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Triceps"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Align handles near shoulder height, brace core against back pad, and press overhead without excessive lower-back arch.",
    "commonMistakes": [
      "Arching lower back off the seat",
      "Cutting lowering phase above ear level"
    ],
    "alternatives": [
      "Seated dumbbell shoulder press",
      "Arnold press"
    ],
    "videoSearchQuery": "Machine shoulder press proper exercise form tutorial",
    "imageUrl": "/exercises/machine-shoulder-press-0.jpg",
    "secondaryImageUrl": "/exercises/machine-shoulder-press-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/Gkk-6q7Rq-s"
  },
  {
    "id": "face-pull",
    "name": "Face pull",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Rear delts",
      "Upper back",
      "Rotator cuff"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Set pulley at upper-chest/eye level, pull rope toward forehead while pulling ends apart and rotating thumbs back.",
    "commonMistakes": [
      "Using too much weight and leaning backward",
      "Dropping elbows below hands"
    ],
    "alternatives": [
      "Rear delt machine fly",
      "Bent-over dumbbell reverse fly"
    ],
    "videoSearchQuery": "Cable face pull proper exercise form tutorial",
    "imageUrl": "/exercises/face-pull-0.jpg",
    "secondaryImageUrl": "/exercises/face-pull-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/IeOqdw9WI90"
  },
  {
    "id": "seated-dumbbell-shoulder-press",
    "name": "Seated dumbbell shoulder press",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Triceps",
      "Upper chest"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "While holding a dumbbell in each hand, sit on a military press bench or utility bench that has back support. Place the dumbbells upright on top of your thighs. Now raise the dumbbells to shoulder height one at a time using your thighs to help propel them up into position.",
    "commonMistakes": [
      "Overarching lower back off bench",
      "Banging dumbbells together overhead"
    ],
    "alternatives": [
      "Machine shoulder press",
      "Arnold dumbbell press"
    ],
    "videoSearchQuery": "Seated dumbbell shoulder press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/k6tzKisR3NY",
    "imageUrl": "/exercises/seated-dumbbell-shoulder-press-0.jpg",
    "secondaryImageUrl": "/exercises/seated-dumbbell-shoulder-press-1.jpg"
  },
  {
    "id": "barbell-overhead-press",
    "name": "Barbell overhead press",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Triceps",
      "Core",
      "Upper chest"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Sit on a bench with back support in a squat rack. Position a barbell at a height that is just above your head. Grab the barbell with a pronated grip (palms facing forward). Once you pick up the barbell with the correct grip width, lift the bar up over your head by locking your arms.",
    "commonMistakes": [
      "Pressing bar around face instead of moving chin slightly back",
      "Turning press into a push-press with knees"
    ],
    "alternatives": [
      "Seated dumbbell shoulder press",
      "Machine shoulder press"
    ],
    "videoSearchQuery": "Barbell overhead press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/zoN5EH50Dro",
    "imageUrl": "/exercises/barbell-overhead-press-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-overhead-press-1.jpg"
  },
  {
    "id": "arnold-press",
    "name": "Arnold dumbbell press",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Triceps",
      "Front delts"
    ],
    "equipment": "Dumbbells",
    "difficulty": "intermediate",
    "instructions": "Sit on an exercise bench with back support and hold two dumbbells in front of you at about upper chest level with your palms facing your body and your elbows bent. Your arms should be next to your torso. The starting position should look like the contracted portion of a dumbbell curl.",
    "commonMistakes": [
      "Rushing rotation before clearing shoulder height",
      "Using excessive momentum"
    ],
    "alternatives": [
      "Seated dumbbell shoulder press",
      "Machine shoulder press"
    ],
    "videoSearchQuery": "Arnold dumbbell press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/AjB-UXErljM",
    "imageUrl": "/exercises/arnold-press-0.jpg",
    "secondaryImageUrl": "/exercises/arnold-press-1.jpg"
  },
  {
    "id": "cable-lateral-raise",
    "name": "Cable lateral raise",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Upper traps"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Stand in the middle of two low pulleys that are opposite to each other and place a flat bench right behind you (in perpendicular fashion to you; the narrow edge of the bench should be the one behind you). Select the weight to be used on each pulley.",
    "commonMistakes": [
      "Pulling with torso lean and body swing",
      "Shrugging traps at top"
    ],
    "alternatives": [
      "Dumbbell lateral raise",
      "Machine lateral raise"
    ],
    "videoSearchQuery": "Cable lateral raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/lMJUXEvcMkQ",
    "imageUrl": "/exercises/cable-lateral-raise-0.jpg",
    "secondaryImageUrl": "/exercises/cable-lateral-raise-1.jpg"
  },
  {
    "id": "dumbbell-front-raise",
    "name": "Dumbbell front raise",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Upper chest"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Pick a couple of dumbbells and stand with a straight torso and the dumbbells on front of your thighs at arms length with the palms of the hand facing your thighs. This will be your starting position.",
    "commonMistakes": [
      "Swinging lower back",
      "Lifting weights well above eye level"
    ],
    "alternatives": [
      "Cable front raise",
      "Arnold dumbbell press"
    ],
    "videoSearchQuery": "Dumbbell front raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/h9xfpTrAvkE",
    "imageUrl": "/exercises/dumbbell-front-raise-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-front-raise-1.jpg"
  },
  {
    "id": "bent-over-reverse-fly",
    "name": "Bent-over reverse fly",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Rhomboids",
      "Mid traps"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "To begin, lie down on an incline bench with the chest and stomach pressing against the incline. Have the dumbbells in each hand with the palms facing each other (neutral grip). Extend the arms in front of you so that they are perpendicular to the angle of the bench.",
    "commonMistakes": [
      "Squeezing traps vertically instead of sweeping arms wide",
      "Rounding lumbar spine"
    ],
    "alternatives": [
      "Reverse machine fly",
      "Face pull"
    ],
    "videoSearchQuery": "Bent-over reverse fly proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/ICVzGXmqjBc",
    "imageUrl": "/exercises/bent-over-reverse-fly-0.jpg",
    "secondaryImageUrl": "/exercises/bent-over-reverse-fly-1.jpg"
  },
  {
    "id": "reverse-machine-fly",
    "name": "Reverse machine fly",
    "muscleGroup": "Shoulders",
    "secondaryMuscles": [
      "Rhomboids",
      "Mid traps"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Adjust the handles so that they are fully to the rear. Make an appropriate weight selection and adjust the seat height so the handles are at shoulder level. Grasp the handles with your hands facing inwards. This will be your starting position.",
    "commonMistakes": [
      "Over-gripping handles with arms instead of sweeping elbows back",
      "Shrugging shoulders"
    ],
    "alternatives": [
      "Bent-over reverse fly",
      "Face pull"
    ],
    "videoSearchQuery": "Reverse machine fly proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/O2J8Qs7Wl3U",
    "imageUrl": "/exercises/reverse-machine-fly-0.jpg",
    "secondaryImageUrl": "/exercises/reverse-machine-fly-1.jpg"
  },
  {
    "id": "dumbbell-biceps-curl",
    "name": "Dumbbell biceps curl",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Keep upper arms pinned at your sides, curl dumbbells smoothly while supinating palms, and lower under full control.",
    "commonMistakes": [
      "Swinging elbows forward at the top",
      "Using lower back momentum"
    ],
    "alternatives": [
      "Cable biceps curl",
      "Hammer curl",
      "EZ-bar curl"
    ],
    "videoSearchQuery": "Dumbbell biceps curl proper exercise form tutorial",
    "imageUrl": "/exercises/dumbbell-biceps-curl-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-biceps-curl-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/cIxi5L1Buq0"
  },
  {
    "id": "hammer-curl",
    "name": "Hammer curl",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms",
      "Brachialis"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Keep palms facing each other (neutral grip) and elbows stationary; curl up smoothly and lower under control.",
    "commonMistakes": [
      "Swinging torso or lifting elbows forward"
    ],
    "alternatives": [
      "Rope cable hammer curl",
      "Dumbbell biceps curl"
    ],
    "videoSearchQuery": "Dumbbell hammer curl proper exercise form tutorial",
    "imageUrl": "/exercises/hammer-curl-0.jpg",
    "secondaryImageUrl": "/exercises/hammer-curl-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/8H5oWMNWWeQ"
  },
  {
    "id": "barbell-biceps-curl",
    "name": "Barbell biceps curl",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "Barbell",
    "difficulty": "beginner",
    "instructions": "Stand up with your torso upright while holding a barbell at a shoulder-width grip. The palm of your hands should be facing forward and the elbows should be close to the torso. This will be your starting position.",
    "commonMistakes": [
      "Swinging hips to initiate curl",
      "Cutting bottom stretch short"
    ],
    "alternatives": [
      "EZ-bar curl",
      "Dumbbell biceps curl"
    ],
    "videoSearchQuery": "Barbell biceps curl proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/ez3YoWf62Eg",
    "imageUrl": "/exercises/barbell-biceps-curl-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-biceps-curl-1.jpg"
  },
  {
    "id": "ez-bar-curl",
    "name": "EZ-bar curl",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "EZ-Bar",
    "difficulty": "beginner",
    "instructions": "Stand up straight while holding an EZ curl bar at the wide outer handle. The palms of your hands should be facing forward and slightly tilted inward due to the shape of the bar. Keep your elbows close to your torso. This will be your starting position.",
    "commonMistakes": [
      "Letting elbows drift behind or rock forward aggressively",
      "Dropping bar rapidly"
    ],
    "alternatives": [
      "Barbell biceps curl",
      "Preacher curl"
    ],
    "videoSearchQuery": "EZ-bar curl proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/KFinlAT6aEo",
    "imageUrl": "/exercises/ez-bar-curl-0.jpg",
    "secondaryImageUrl": "/exercises/ez-bar-curl-1.jpg"
  },
  {
    "id": "incline-dumbbell-curl",
    "name": "Incline dumbbell curl",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Sit back on an incline bench with a dumbbell in each hand held at arms length. Keep your elbows close to your torso and rotate the palms of your hands until they are facing forward. This will be your starting position.",
    "commonMistakes": [
      "Raising elbows forward mid-rep instead of keeping shoulders pinned",
      "Setting bench too upright"
    ],
    "alternatives": [
      "Dumbbell biceps curl",
      "Cable biceps curl"
    ],
    "videoSearchQuery": "Incline dumbbell curl proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/uCUaRFlA9vE",
    "imageUrl": "/exercises/incline-dumbbell-curl-0.jpg",
    "secondaryImageUrl": "/exercises/incline-dumbbell-curl-1.jpg"
  },
  {
    "id": "preacher-curl",
    "name": "Preacher curl",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Sit down on the Preacher Curl Machine and select the weight. Place the back of your upper arms (your triceps) on the preacher pad provided and grab the handles using an underhand grip (palms facing up). Make sure that when you place the arms on the pad you keep the elbows in. This will be your starting position.",
    "commonMistakes": [
      "Lifting upper arms off the preacher pad",
      "Hyperextending elbows fast at the bottom"
    ],
    "alternatives": [
      "EZ-bar curl",
      "Concentration curl"
    ],
    "videoSearchQuery": "Preacher curl proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/7ixqAPO6JvU",
    "imageUrl": "/exercises/preacher-curl-0.jpg",
    "secondaryImageUrl": "/exercises/preacher-curl-1.jpg"
  },
  {
    "id": "triceps-rope-pushdown",
    "name": "Triceps rope pushdown",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Pin elbows at your ribs, press the rope down and slightly apart at the bottom until elbows extend, then control the return.",
    "commonMistakes": [
      "Allowing elbows to flare or drift forward",
      "Leaning over the bar/rope to push with bodyweight"
    ],
    "alternatives": [
      "Straight-bar triceps pushdown",
      "Overhead cable triceps extension"
    ],
    "videoSearchQuery": "Triceps rope pushdown proper exercise form tutorial",
    "imageUrl": "/exercises/triceps-rope-pushdown-0.jpg",
    "secondaryImageUrl": "/exercises/triceps-rope-pushdown-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/u36jNfqh8_U"
  },
  {
    "id": "triceps-pushdown",
    "name": "Triceps pushdown",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Hold straight or V-bar with elbows tucked at sides; press down to full extension and control back up to ~90°.",
    "commonMistakes": [
      "Elbows drifting forward on the way up"
    ],
    "alternatives": [
      "Triceps rope pushdown",
      "Bench dips"
    ],
    "videoSearchQuery": "Cable triceps pushdown proper exercise form tutorial",
    "imageUrl": "/exercises/triceps-pushdown-0.jpg",
    "secondaryImageUrl": "/exercises/triceps-pushdown-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/1FjkhpZsaxc"
  },
  {
    "id": "overhead-cable-triceps-extension",
    "name": "Overhead cable triceps extension",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Shoulders"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Attach a rope to the bottom pulley of the pulley machine. Grasping the rope with both hands, extend your arms with your hands directly above your head using a neutral grip (palms facing each other).",
    "commonMistakes": [
      "Allowing elbows to flare out sideways",
      "Hyperextending lower back"
    ],
    "alternatives": [
      "EZ-bar skullcrusher",
      "Dumbbell overhead extension"
    ],
    "videoSearchQuery": "Overhead cable triceps extension proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/9Ark9S11uXw",
    "imageUrl": "/exercises/overhead-cable-triceps-extension-0.jpg",
    "secondaryImageUrl": "/exercises/overhead-cable-triceps-extension-1.jpg"
  },
  {
    "id": "ez-bar-skullcrusher",
    "name": "EZ-bar skullcrusher",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Forearms"
    ],
    "equipment": "EZ-Bar",
    "difficulty": "intermediate",
    "instructions": "Using a close grip, lift the EZ bar and hold it with your elbows in as you lie on the bench. Your arms should be perpendicular to the floor. This will be your starting position. Keeping the upper arms stationary, lower the bar by allowing the elbows to flex. Inhale as you perform this portion of the movement.",
    "commonMistakes": [
      "Turning extension into a pullover/press hybrid",
      "Using too much load causing elbow discomfort"
    ],
    "alternatives": [
      "Overhead cable triceps extension",
      "Triceps rope pushdown"
    ],
    "videoSearchQuery": "EZ-bar skullcrusher proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/2_GY569G0Jg",
    "imageUrl": "/exercises/ez-bar-skullcrusher-0.jpg",
    "secondaryImageUrl": "/exercises/ez-bar-skullcrusher-1.jpg"
  },
  {
    "id": "close-grip-bench-press",
    "name": "Close-grip bench press",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Chest",
      "Front delts"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Lie back on a flat bench. Using a close grip (around shoulder width), lift the bar from the rack and hold it straight over you with your arms locked. This will be your starting position. As you breathe in, come down slowly until you feel the bar on your middle chest.",
    "commonMistakes": [
      "Placing hands overly narrow and straining wrists",
      "Flaring elbows wide"
    ],
    "alternatives": [
      "Triceps dips",
      "EZ-bar skullcrusher"
    ],
    "videoSearchQuery": "Close-grip bench press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/4yKLxOsrGfg",
    "imageUrl": "/exercises/close-grip-bench-press-0.jpg",
    "secondaryImageUrl": "/exercises/close-grip-bench-press-1.jpg"
  },
  {
    "id": "bench-triceps-dip",
    "name": "Triceps dips",
    "muscleGroup": "Arms",
    "secondaryMuscles": [
      "Chest",
      "Front delts"
    ],
    "equipment": "Bodyweight",
    "difficulty": "intermediate",
    "instructions": "To get into the starting position, hold your body at arm's length with your arms nearly locked above the bars. Now, inhale and slowly lower yourself downward. Your torso should remain upright and your elbows should stay close to your body. This helps to better focus on tricep involvement.",
    "commonMistakes": [
      "Dropping chest too deep past comfortable shoulder mobility",
      "Flaring elbows straight outward"
    ],
    "alternatives": [
      "Triceps pushdown",
      "Close-grip bench press"
    ],
    "videoSearchQuery": "Triceps dips proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/CFLOey6IEFI",
    "imageUrl": "/exercises/bench-triceps-dip-0.jpg",
    "secondaryImageUrl": "/exercises/bench-triceps-dip-1.jpg"
  },
  {
    "id": "leg-press",
    "name": "Leg press",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Glutes",
      "Hamstrings"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Place feet shoulder-width on the sled, keep lower back and hips pressed into the pad, lower smoothly, and press through mid-foot without locking knees.",
    "commonMistakes": [
      "Letting lower back curl off the pad at the bottom",
      "Locking knees aggressively at the top",
      "Allowing knees to cave inward"
    ],
    "alternatives": [
      "Goblet squat",
      "Hack squat",
      "Split squat"
    ],
    "videoSearchQuery": "Leg press proper exercise form tutorial",
    "imageUrl": "/exercises/leg-press-0.jpg",
    "secondaryImageUrl": "/exercises/leg-press-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/EotSw18oR9w"
  },
  {
    "id": "goblet-squat",
    "name": "Goblet squat",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Glutes",
      "Core"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Hold one dumbbell vertically against upper chest, sit hips between knees keeping chest proud and heels planted.",
    "commonMistakes": [
      "Heels lifting off the floor",
      "Knees collapsing inward",
      "Letting weight pull torso forward"
    ],
    "alternatives": [
      "Leg press",
      "Box squat",
      "Bodyweight squat"
    ],
    "videoSearchQuery": "Goblet squat proper exercise form tutorial",
    "imageUrl": "/exercises/goblet-squat-0.jpg",
    "secondaryImageUrl": "/exercises/goblet-squat-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/lRYBbchqxtI"
  },
  {
    "id": "supported-reverse-lunge",
    "name": "Supported reverse lunge",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Glutes",
      "Quads"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lightly hold a rack or support, step one foot back and lower back knee gently in a controlled range, then drive through front heel.",
    "commonMistakes": [
      "Stepping directly behind on a tightrope (use hip-width stance)",
      "Slamming back knee into floor"
    ],
    "alternatives": [
      "Split squat",
      "Step-up",
      "Leg press"
    ],
    "videoSearchQuery": "Supported reverse lunge proper exercise form tutorial",
    "imageUrl": "/exercises/supported-reverse-lunge-0.jpg",
    "secondaryImageUrl": "/exercises/supported-reverse-lunge-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/AuwmKsLc1RU"
  },
  {
    "id": "barbell-back-squat",
    "name": "Barbell back squat",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Quads",
      "Glutes",
      "Core"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "This exercise is best performed inside a squat rack for safety purposes. To begin, first set the bar on a rack to just below shoulder level. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
    "commonMistakes": [
      "Heels lifting at depth",
      "Knees caving inward",
      "Rounding lower back under load"
    ],
    "alternatives": [
      "Goblet squat",
      "Leg press",
      "Hack squat machine"
    ],
    "videoSearchQuery": "Barbell back squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/dW3zj79xfrc",
    "imageUrl": "/exercises/barbell-back-squat-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-back-squat-1.jpg"
  },
  {
    "id": "bulgarian-split-squat",
    "name": "Bulgarian split squat",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Quads",
      "Glutes",
      "Core"
    ],
    "equipment": "Dumbbells",
    "difficulty": "intermediate",
    "instructions": "Position yourself into a staggered stance with the rear foot elevated and front foot forward. Hold a dumbbell in each hand, letting them hang at the sides. This will be your starting position. Begin by descending, flexing your knee and hip to lower your body down. Maintain good posture througout the movement.",
    "commonMistakes": [
      "Standing on a narrow tightrope line",
      "Putting excessive weight on rear foot"
    ],
    "alternatives": [
      "Supported reverse lunge",
      "Dumbbell lunge"
    ],
    "videoSearchQuery": "Bulgarian split squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/uBSoEWZu07k",
    "imageUrl": "/exercises/bulgarian-split-squat-0.jpg",
    "secondaryImageUrl": "/exercises/bulgarian-split-squat-1.jpg"
  },
  {
    "id": "walking-lunges",
    "name": "Walking lunges",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Quads",
      "Glutes",
      "Core"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Begin standing with your feet shoulder width apart and a barbell across your upper back. Step forward with one leg, flexing the knees to drop your hips. Descend until your rear knee nearly touches the ground. Your posture should remain upright, and your front knee should stay above the front foot.",
    "commonMistakes": [
      "Short choppy steps overloading knees",
      "Torso collapsing forward"
    ],
    "alternatives": [
      "Dumbbell lunge",
      "Supported reverse lunge"
    ],
    "videoSearchQuery": "Walking lunges proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/2ea3_b9rFdM",
    "imageUrl": "/exercises/walking-lunges-0.jpg",
    "secondaryImageUrl": "/exercises/walking-lunges-1.jpg"
  },
  {
    "id": "dumbbell-step-up",
    "name": "Dumbbell step-ups",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Quads",
      "Glutes"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Stand up straight while holding a dumbbell on each hand (palms facing the side of your legs). Place the right foot on the elevated platform. Step on the platform by extending the hip and the knee of your right leg.",
    "commonMistakes": [
      "Pushing off with bottom foot instead of lead leg",
      "Using too high a box causing hip hike"
    ],
    "alternatives": [
      "Bulgarian split squat",
      "Supported reverse lunge"
    ],
    "videoSearchQuery": "Dumbbell step-ups proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/PzDbmqL6qo8",
    "imageUrl": "/exercises/dumbbell-step-up-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-step-up-1.jpg"
  },
  {
    "id": "barbell-deadlift",
    "name": "Barbell deadlift",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Hamstrings",
      "Glutes",
      "Back",
      "Core"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Stand in front of a loaded barbell. While keeping the back as straight as possible, bend your knees, bend forward and grasp the bar using a medium (shoulder width) overhand grip. This will be the starting position of the exercise.",
    "commonMistakes": [
      "Rounding back during initial pull",
      "Letting bar drift forward away from shins"
    ],
    "alternatives": [
      "Barbell Romanian deadlift",
      "Sumo deadlift"
    ],
    "videoSearchQuery": "Barbell deadlift proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/xNwpvDuZJ3k",
    "imageUrl": "/exercises/barbell-deadlift-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-deadlift-1.jpg"
  },
  {
    "id": "dumbbell-squat",
    "name": "Dumbbell squat",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Quads",
      "Glutes",
      "Core"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Stand up straight while holding a dumbbell on each hand (palms facing the side of your legs). Position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times as looking down will get you off balance and also maintain a straight back.",
    "commonMistakes": [
      "Collapsing knees inward",
      "Cutting depth short"
    ],
    "alternatives": [
      "Goblet squat",
      "Bodyweight squat"
    ],
    "videoSearchQuery": "Dumbbell squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/OTyb4YUDYYY",
    "imageUrl": "/exercises/dumbbell-squat-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-squat-1.jpg"
  },
  {
    "id": "bodyweight-squat",
    "name": "Bodyweight squat",
    "muscleGroup": "Legs",
    "secondaryMuscles": [
      "Quads",
      "Glutes",
      "Core"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Stand with your feet shoulder width apart. You can place your hands behind your head. This will be your starting position. Begin the movement by flexing your knees and hips, sitting back with your hips. Continue down to full depth if you are able,and quickly reverse the motion until you return to the starting position.",
    "commonMistakes": [
      "Lifting heels",
      "Rounding chest downward"
    ],
    "alternatives": [
      "Goblet squat",
      "Box squat"
    ],
    "videoSearchQuery": "Bodyweight squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/-5LhNSMBrEs",
    "imageUrl": "/exercises/bodyweight-squat-0.jpg",
    "secondaryImageUrl": "/exercises/bodyweight-squat-1.jpg"
  },
  {
    "id": "leg-extension",
    "name": "Leg extension",
    "muscleGroup": "Quads",
    "secondaryMuscles": [],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Align knee joint with machine pivot, extend knees smoothly to squeeze quads at the top, and lower slowly.",
    "commonMistakes": [
      "Kicking the pad up with momentum",
      "Lifting hips off the seat"
    ],
    "alternatives": [
      "Goblet squat",
      "Leg press"
    ],
    "videoSearchQuery": "Leg extension machine proper exercise form tutorial",
    "imageUrl": "/exercises/leg-extension-0.jpg",
    "secondaryImageUrl": "/exercises/leg-extension-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/uM86QE59Tgc"
  },
  {
    "id": "front-barbell-squat",
    "name": "Front barbell squat",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Glutes",
      "Core",
      "Upper back"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "This exercise is best performed inside a squat rack for safety purposes. To begin, first set the bar on a rack that best matches your height. Once the correct height is chosen and the bar is loaded, bring your arms up under the bar while keeping the elbows high and the upper arm slightly above parallel to the floor.",
    "commonMistakes": [
      "Dropping elbows and letting torso fold forward",
      "Heels rising on descent"
    ],
    "alternatives": [
      "Goblet squat",
      "Hack squat machine"
    ],
    "videoSearchQuery": "Front barbell squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/_qv0m3tPd3s",
    "imageUrl": "/exercises/front-barbell-squat-0.jpg",
    "secondaryImageUrl": "/exercises/front-barbell-squat-1.jpg"
  },
  {
    "id": "hack-squat",
    "name": "Hack squat machine",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Glutes"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Place the back of your torso against the back pad of the machine and hook your shoulders under the shoulder pads provided. Position your legs in the platform using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times and also maintain the back on the pad at all times.",
    "commonMistakes": [
      "Lifting lower back off back pad",
      "Locking knees aggressively at top"
    ],
    "alternatives": [
      "Leg press",
      "Front barbell squat"
    ],
    "videoSearchQuery": "Hack squat machine proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/Zgd6eFxPTxM",
    "imageUrl": "/exercises/hack-squat-0.jpg",
    "secondaryImageUrl": "/exercises/hack-squat-1.jpg"
  },
  {
    "id": "barbell-hack-squat",
    "name": "Barbell hack squat",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Glutes",
      "Hamstrings"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Stand up straight while holding a barbell behind you at arms length and your feet at shoulder width. A shoulder width grip is best with the palms of your hands facing back. You can use wrist wraps for this exercise for a better grip. This will be your starting position.",
    "commonMistakes": [
      "Catching bar behind calves poorly",
      "Rounding spine"
    ],
    "alternatives": [
      "Hack squat machine",
      "Dumbbell squat"
    ],
    "videoSearchQuery": "Barbell hack squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/0_FUQNQzma0",
    "imageUrl": "/exercises/barbell-hack-squat-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-hack-squat-1.jpg"
  },
  {
    "id": "smith-split-squat",
    "name": "Smith machine split squat",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Glutes"
    ],
    "equipment": "Smith Machine",
    "difficulty": "beginner",
    "instructions": "To begin, place a flat bench 2-3 feet behind the smith machine. Then, set the bar on the height that best matches your height. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
    "commonMistakes": [
      "Placing front foot too close under bar",
      "Bouncing at bottom"
    ],
    "alternatives": [
      "Bulgarian split squat",
      "Leg press"
    ],
    "videoSearchQuery": "Smith machine split squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/IMRJEH09_Mw",
    "imageUrl": "/exercises/smith-split-squat-0.jpg",
    "secondaryImageUrl": "/exercises/smith-split-squat-1.jpg"
  },
  {
    "id": "single-leg-extension",
    "name": "Single-leg extension",
    "muscleGroup": "Quads",
    "secondaryMuscles": [],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Seat yourself in the machine and adjust it so that you are positioned properly. The pad should be against the lower part of the shin but not in contact with the ankle. Adjust the seat so that the pivot point is in line with your knee. Select a weight appropriate for your abilities.",
    "commonMistakes": [
      "Kicking leg rapidly with hip lift",
      "Skipping peak quad contraction"
    ],
    "alternatives": [
      "Leg extension",
      "Single-leg press"
    ],
    "videoSearchQuery": "Single-leg extension proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/WwTJM8VxpvE",
    "imageUrl": "/exercises/single-leg-extension-0.jpg",
    "secondaryImageUrl": "/exercises/single-leg-extension-1.jpg"
  },
  {
    "id": "sissy-squat",
    "name": "Sissy squat",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Core"
    ],
    "equipment": "Bodyweight",
    "difficulty": "intermediate",
    "instructions": "Standing upright, with feet at shoulder width and toes raised, use one hand to hold onto the beams of a squat rack and the opposite arm to hold a plate on top of your chest. This is your starting position.",
    "commonMistakes": [
      "Bending at hips instead of driving knees forward smoothly",
      "Progressing load too quickly"
    ],
    "alternatives": [
      "Leg extension",
      "Goblet squat"
    ],
    "videoSearchQuery": "Sissy squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/eh70kgVzPiU",
    "imageUrl": "/exercises/sissy-squat-0.jpg",
    "secondaryImageUrl": "/exercises/sissy-squat-1.jpg"
  },
  {
    "id": "box-squat",
    "name": "Box squat",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Glutes",
      "Hamstrings"
    ],
    "equipment": "Barbell",
    "difficulty": "beginner",
    "instructions": "The box squat allows you to squat to desired depth and develop explosive strength in the squat movement. Begin in a power rack with a box at the appropriate height behind you. Typically, you would aim for a box height that brings you to a parallel squat, but you can train higher or lower if desired.",
    "commonMistakes": [
      "Plopping down hard onto box and losing core brace",
      "Bouncing back up"
    ],
    "alternatives": [
      "Barbell back squat",
      "Goblet squat"
    ],
    "videoSearchQuery": "Box squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/glg8jtvDLNE",
    "imageUrl": "/exercises/box-squat-0.jpg",
    "secondaryImageUrl": "/exercises/box-squat-1.jpg"
  },
  {
    "id": "dumbbell-lunge",
    "name": "Dumbbell lunge",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Glutes"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Stand with your torso upright holding two dumbbells in your hands by your sides. This will be your starting position. Step forward with your right leg around 2 feet or so from the foot being left stationary behind and lower your upper body down, while keeping the torso upright and maintaining balance.",
    "commonMistakes": [
      "Stepping too narrow across midline",
      "Slamming rear knee onto ground"
    ],
    "alternatives": [
      "Supported reverse lunge",
      "Walking lunges"
    ],
    "videoSearchQuery": "Dumbbell lunge proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/HIM0GrawvAU",
    "imageUrl": "/exercises/dumbbell-lunge-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-lunge-1.jpg"
  },
  {
    "id": "pistol-squat",
    "name": "Pistol squat",
    "muscleGroup": "Quads",
    "secondaryMuscles": [
      "Glutes",
      "Core",
      "Ankle mobility"
    ],
    "equipment": "Kettlebells",
    "difficulty": "advanced",
    "instructions": "Pick up a kettlebell with two hands and hold it by the horns. Hold one leg off of the floor and squat down on the other. Squat down by flexing the knee and sitting back with the hips, holding the kettlebell up in front of you.",
    "commonMistakes": [
      "Dropping bottom quickly into ankle collapse",
      "Letting heel rise"
    ],
    "alternatives": [
      "Bulgarian split squat",
      "Single-leg extension"
    ],
    "videoSearchQuery": "Pistol squat proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/IfESGr170DY",
    "imageUrl": "/exercises/pistol-squat-0.jpg",
    "secondaryImageUrl": "/exercises/pistol-squat-1.jpg"
  },
  {
    "id": "dumbbell-romanian-deadlift",
    "name": "Dumbbell Romanian deadlift",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Lower back"
    ],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Maintain soft knees and a neutral spine, push hips straight back keeping dumbbells close to thighs until mid-shin stretch, then drive hips forward.",
    "commonMistakes": [
      "Rounding the lower back",
      "Bending knees too much (turning it into a squat)",
      "Letting weights drift away from legs"
    ],
    "alternatives": [
      "Barbell Romanian deadlift",
      "Seated leg curl",
      "45-degree back extension"
    ],
    "videoSearchQuery": "Dumbbell Romanian deadlift proper exercise form tutorial",
    "imageUrl": "/exercises/dumbbell-romanian-deadlift-0.jpg",
    "secondaryImageUrl": "/exercises/dumbbell-romanian-deadlift-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/hu3jRvTc_po"
  },
  {
    "id": "seated-leg-curl",
    "name": "Seated leg curl",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Calves"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Lock thigh pad firmly, keep hips seated, curl heels back smoothly, and control the return to full knee extension.",
    "commonMistakes": [
      "Rushing the eccentric return",
      "Setting pad too high on the calves"
    ],
    "alternatives": [
      "Lying leg curl",
      "Dumbbell Romanian deadlift"
    ],
    "videoSearchQuery": "Seated leg curl proper exercise form tutorial",
    "imageUrl": "/exercises/seated-leg-curl-0.jpg",
    "secondaryImageUrl": "/exercises/seated-leg-curl-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/xdbEG3xGLI8"
  },
  {
    "id": "barbell-romanian-deadlift",
    "name": "Barbell Romanian deadlift",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Lower back"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Put a barbell in front of you on the ground and grab it using a pronated (palms facing down) grip that a little wider than shoulder width. Depending on the weight used, you may need wrist wraps to perform the exercise and also a raised platform in order to allow for better range of motion.",
    "commonMistakes": [
      "Rounding lower back below knee",
      "Drifting bar forward away from thighs"
    ],
    "alternatives": [
      "Dumbbell Romanian deadlift",
      "Stiff-leg barbell deadlift"
    ],
    "videoSearchQuery": "Barbell Romanian deadlift proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/g5u75sgpn04",
    "imageUrl": "/exercises/barbell-romanian-deadlift-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-romanian-deadlift-1.jpg"
  },
  {
    "id": "lying-leg-curl",
    "name": "Lying leg curl",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Calves"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Adjust the machine lever to fit your height and lie face down on the leg curl machine with the pad of the lever on the back of your legs (just a few inches under the calves). Preferably use a leg curl machine that is angled as opposed to flat since an angled position is more favorable for hamstrings recruitment.",
    "commonMistakes": [
      "Arching hips off bench to heave weight",
      "Rushing lowering phase"
    ],
    "alternatives": [
      "Seated leg curl",
      "Stability ball leg curl"
    ],
    "videoSearchQuery": "Lying leg curl proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/lGNeJsdqJwg",
    "imageUrl": "/exercises/lying-leg-curl-0.jpg",
    "secondaryImageUrl": "/exercises/lying-leg-curl-1.jpg"
  },
  {
    "id": "stiff-leg-barbell-deadlift",
    "name": "Stiff-leg barbell deadlift",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Lower back"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Grasp a bar using an overhand grip (palms facing down). You may need some wrist wraps if using a significant amount of weight. Stand with your torso straight and your legs spaced using a shoulder width or narrower stance. The knees should be slightly bent. This is your starting position.",
    "commonMistakes": [
      "Hyper-locking knees or rounding spine",
      "Pulling from floor with jerk"
    ],
    "alternatives": [
      "Barbell Romanian deadlift",
      "Dumbbell Romanian deadlift"
    ],
    "videoSearchQuery": "Stiff-leg barbell deadlift proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/4ZEZd1zVJzE",
    "imageUrl": "/exercises/stiff-leg-barbell-deadlift-0.jpg",
    "secondaryImageUrl": "/exercises/stiff-leg-barbell-deadlift-1.jpg"
  },
  {
    "id": "good-morning",
    "name": "Barbell good morning",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Lower back"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Begin with a bar on a rack at shoulder height. Rack the bar across the rear of your shoulders as you would a power squat, not on top of your shoulders. Keep your back tight, shoulder blades pinched together, and your knees slightly bent. Step back from the rack.",
    "commonMistakes": [
      "Using heavy ego weight that rounds upper/lower back",
      "Not pushing hips straight backward"
    ],
    "alternatives": [
      "Barbell Romanian deadlift",
      "45-degree back extension"
    ],
    "videoSearchQuery": "Barbell good morning proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/7cpldMZjLOs",
    "imageUrl": "/exercises/good-morning-0.jpg",
    "secondaryImageUrl": "/exercises/good-morning-1.jpg"
  },
  {
    "id": "glute-ham-raise",
    "name": "Glute-ham raise",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Calves",
      "Lower back"
    ],
    "equipment": "Machine",
    "difficulty": "intermediate",
    "instructions": "Begin by adjusting the equipment to fit your body. Place your feet against the footplate in between the rollers as you lie facedown. Your knees should be just behind the pad. Start from the bottom of the movement. Keep your back arched as you begin the movement by flexing the knees.",
    "commonMistakes": [
      "Overarching lower back instead of keeping ribs tucked",
      "Setting footplate too far back"
    ],
    "alternatives": [
      "Nordic hamstring curl",
      "Lying leg curl"
    ],
    "videoSearchQuery": "Glute-ham raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/blX1If7ScxY",
    "imageUrl": "/exercises/glute-ham-raise-0.jpg",
    "secondaryImageUrl": "/exercises/glute-ham-raise-1.jpg"
  },
  {
    "id": "nordic-hamstring-curl",
    "name": "Nordic hamstring curl",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Calves"
    ],
    "equipment": "Bodyweight",
    "difficulty": "advanced",
    "instructions": "Using the leg pad of a lat pulldown machine or a preacher bench, position yourself so that your ankles are under the pads, knees on the seat, and you are facing away from the machine. You should be upright and maintaining good posture. This will be your starting position.",
    "commonMistakes": [
      "Breaking sharply at hips early",
      "Falling uncontrolled without eccentric brace"
    ],
    "alternatives": [
      "Glute-ham raise",
      "Seated leg curl"
    ],
    "videoSearchQuery": "Nordic hamstring curl proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/7o_-YMUdLdM",
    "imageUrl": "/exercises/nordic-hamstring-curl-0.jpg",
    "secondaryImageUrl": "/exercises/nordic-hamstring-curl-1.jpg"
  },
  {
    "id": "stability-ball-leg-curl",
    "name": "Stability ball leg curl",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Core"
    ],
    "equipment": "Stability Ball",
    "difficulty": "beginner",
    "instructions": "Begin on the floor laying on your back with your feet on top of the ball. Position the ball so that when your legs are extended your ankles are on top of the ball. This will be your starting position. Raise your hips off of the ground, keeping your weight on the shoulder blades and your feet.",
    "commonMistakes": [
      "Dropping hips to floor between curls",
      "Moving ball uncontrollably sideways"
    ],
    "alternatives": [
      "Lying leg curl",
      "Seated leg curl"
    ],
    "videoSearchQuery": "Stability ball leg curl proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/xwMN6AC_VwU",
    "imageUrl": "/exercises/stability-ball-leg-curl-0.jpg",
    "secondaryImageUrl": "/exercises/stability-ball-leg-curl-1.jpg"
  },
  {
    "id": "single-leg-rdl",
    "name": "Single-leg Romanian deadlift",
    "muscleGroup": "Hamstrings",
    "secondaryMuscles": [
      "Glutes",
      "Core"
    ],
    "equipment": "Kettlebells",
    "difficulty": "intermediate",
    "instructions": "Hold a kettlebell by the handle in one hand. Stand on one leg, on the same side that you hold the kettlebell. Keeping that knee slightly bent, perform a stiff legged deadlift by bending at the hip, extending your free leg behind you for balance.",
    "commonMistakes": [
      "Rotating pelvis open sideways",
      "Bending standing knee into a squat"
    ],
    "alternatives": [
      "Dumbbell Romanian deadlift",
      "Cable pull-through"
    ],
    "videoSearchQuery": "Single-leg Romanian deadlift proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/s32cCgmRV3I",
    "imageUrl": "/exercises/single-leg-rdl-0.jpg",
    "secondaryImageUrl": "/exercises/single-leg-rdl-1.jpg"
  },
  {
    "id": "hip-thrust",
    "name": "Hip thrust",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Hamstrings"
    ],
    "equipment": "Barbell",
    "difficulty": "beginner",
    "instructions": "Rest upper back against bench edge, place feet so shins are vertical at top, brace abs, and drive hips up squeezing glutes.",
    "commonMistakes": [
      "Hyperextending lower back instead of posterior pelvic tilt",
      "Placing feet too far forward or too close"
    ],
    "alternatives": [
      "Glute bridge",
      "Dumbbell hip thrust",
      "Cable pull-through"
    ],
    "videoSearchQuery": "Hip thrust proper exercise form tutorial",
    "imageUrl": "/exercises/hip-thrust-0.jpg",
    "secondaryImageUrl": "/exercises/hip-thrust-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/7oZ_S73UdXU"
  },
  {
    "id": "barbell-glute-bridge",
    "name": "Barbell glute bridge",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Hamstrings"
    ],
    "equipment": "Barbell",
    "difficulty": "beginner",
    "instructions": "Begin seated on the ground with a loaded barbell over your legs. Using a fat bar or having a pad on the bar can greatly reduce the discomfort caused by this exercise. Roll the bar so that it is directly above your hips, and lay down flat on the floor.",
    "commonMistakes": [
      "Flaring ribs upward into lower-back arch",
      "Placing feet too far from hips"
    ],
    "alternatives": [
      "Hip thrust",
      "Single-leg glute bridge"
    ],
    "videoSearchQuery": "Barbell glute bridge proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/hg4tz55O0UI",
    "imageUrl": "/exercises/barbell-glute-bridge-0.jpg",
    "secondaryImageUrl": "/exercises/barbell-glute-bridge-1.jpg"
  },
  {
    "id": "single-leg-glute-bridge",
    "name": "Single-leg glute bridge",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Hamstrings",
      "Core"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lay on the floor with your feet flat and knees bent. Raise one leg off of the ground, pulling the knee to your chest. This will be your starting position. Execute the movement by driving through the heel, extending your hip upward and raising your glutes off of the ground.",
    "commonMistakes": [
      "Tilting pelvis to one side",
      "Pushing through toes instead of heel"
    ],
    "alternatives": [
      "Barbell glute bridge",
      "Hip thrust"
    ],
    "videoSearchQuery": "Single-leg glute bridge proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/n1IZ168x2Bw",
    "imageUrl": "/exercises/single-leg-glute-bridge-0.jpg",
    "secondaryImageUrl": "/exercises/single-leg-glute-bridge-1.jpg"
  },
  {
    "id": "cable-glute-kickback",
    "name": "Cable glute kickback",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Hamstrings"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Hook a leather ankle cuff to a low cable pulley and then attach the cuff to your ankle. Face the weight stack from a distance of about two feet, grasping the steel frame for support.",
    "commonMistakes": [
      "Overarching lower back at peak extension",
      "Swinging leg rapidly"
    ],
    "alternatives": [
      "Single-leg glute bridge",
      "Hip thrust"
    ],
    "videoSearchQuery": "Cable glute kickback proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/CyJtnoZRxPw",
    "imageUrl": "/exercises/cable-glute-kickback-0.jpg",
    "secondaryImageUrl": "/exercises/cable-glute-kickback-1.jpg"
  },
  {
    "id": "cable-pull-through",
    "name": "Cable pull-through",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Hamstrings",
      "Lower back"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Begin standing a few feet in front of a low pulley with a rope or handle attached. Face away from the machine, straddling the cable, with your feet set wide apart. Begin the movement by reaching through your legs as far as possible, bending at the hips. Keep your knees slightly bent.",
    "commonMistakes": [
      "Bending arms and pulling with shoulders",
      "Squatting instead of hinging hips back"
    ],
    "alternatives": [
      "Barbell Romanian deadlift",
      "Hip thrust"
    ],
    "videoSearchQuery": "Cable pull-through proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/SbquVKT_2jg",
    "imageUrl": "/exercises/cable-pull-through-0.jpg",
    "secondaryImageUrl": "/exercises/cable-pull-through-1.jpg"
  },
  {
    "id": "hip-abduction-machine",
    "name": "Hip abduction machine",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Abductors"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "To begin, sit down on the abductor machine and select a weight you are comfortable with. When your legs are positioned properly, grip the handles on each side. Your entire upper body (from the waist up) should be stationary. This is the starting position.",
    "commonMistakes": [
      "Bouncing weight stack aggressively",
      "Rounding spine forward awkwardly"
    ],
    "alternatives": [
      "Band monster walk",
      "Cable glute kickback"
    ],
    "videoSearchQuery": "Hip abduction machine proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/tu4o4quPv2k",
    "imageUrl": "/exercises/hip-abduction-machine-0.jpg",
    "secondaryImageUrl": "/exercises/hip-abduction-machine-1.jpg"
  },
  {
    "id": "sumo-deadlift",
    "name": "Sumo deadlift",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Adductors",
      "Hamstrings",
      "Quads"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "Begin with a bar loaded on the ground. Approach the bar so that the bar intersects the middle of the feet. The feet should be set very wide, near the collars. Bend at the hips to grip the bar. The arms should be directly below the shoulders, inside the legs, and you can use a pronated grip, a mixed grip, or hook grip.",
    "commonMistakes": [
      "Letting knees cave inward off floor",
      "Hips shooting up before shoulders"
    ],
    "alternatives": [
      "Barbell deadlift",
      "Hip thrust"
    ],
    "videoSearchQuery": "Sumo deadlift proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/k_jHUVBU-T0",
    "imageUrl": "/exercises/sumo-deadlift-0.jpg",
    "secondaryImageUrl": "/exercises/sumo-deadlift-1.jpg"
  },
  {
    "id": "band-monster-walk",
    "name": "Band monster walk",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Abductors",
      "Core"
    ],
    "equipment": "Bands",
    "difficulty": "beginner",
    "instructions": "Place a band around both ankles and another around both knees. There should be enough tension that they are tight when your feet are shoulder width apart. To begin, take short steps forward alternating your left and right foot. After several steps, do just the opposite and walk backward to where you started.",
    "commonMistakes": [
      "Letting toes point wide outward",
      "Losing constant band tension between steps"
    ],
    "alternatives": [
      "Hip abduction machine",
      "Single-leg glute bridge"
    ],
    "videoSearchQuery": "Band monster walk proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/Ss43G67pjPc",
    "imageUrl": "/exercises/band-monster-walk-0.jpg",
    "secondaryImageUrl": "/exercises/band-monster-walk-1.jpg"
  },
  {
    "id": "step-up-knee-raise",
    "name": "Step-up with knee raise",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Quads",
      "Core"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Stand facing a box or bench of an appropriate height with your feet together. This will be your starting position. Begin the movement by stepping up, putting your left foot on the top of the bench. Extend through the hip and knee of your front leg to stand up on the box.",
    "commonMistakes": [
      "Launching off rear foot",
      "Rushing eccentric step down"
    ],
    "alternatives": [
      "Dumbbell step-ups",
      "Supported reverse lunge"
    ],
    "videoSearchQuery": "Step-up with knee raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/h0PmfUyCC20",
    "imageUrl": "/exercises/step-up-knee-raise-0.jpg",
    "secondaryImageUrl": "/exercises/step-up-knee-raise-1.jpg"
  },
  {
    "id": "reverse-hyperextension",
    "name": "Reverse hyperextension",
    "muscleGroup": "Glutes",
    "secondaryMuscles": [
      "Hamstrings",
      "Lower back"
    ],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Place your feet between the pads after loading an appropriate weight. Lay on the top pad, allowing your hips to hang off the back, while grasping the handles to hold your position. To begin the movement, flex the hips, pulling the legs forward. Reverse the motion by extending the hips, kicking the leg back.",
    "commonMistakes": [
      "Swinging legs fast past horizontal causing low-back pinch",
      "Bending knees excessively"
    ],
    "alternatives": [
      "45-degree back extension",
      "Cable pull-through"
    ],
    "videoSearchQuery": "Reverse hyperextension proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/_WvVtIhCOUE",
    "imageUrl": "/exercises/reverse-hyperextension-0.jpg",
    "secondaryImageUrl": "/exercises/reverse-hyperextension-1.jpg"
  },
  {
    "id": "standing-calf-raise",
    "name": "Standing calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Pause briefly in the bottom stretch, press through balls of feet to full plantar flexion, and pause 1 second at the top.",
    "commonMistakes": [
      "Bouncing quickly through reps without pausing at the bottom",
      "Bending knees during the push"
    ],
    "alternatives": [
      "Seated calf raise",
      "Leg press calf raise"
    ],
    "videoSearchQuery": "Standing calf raise proper exercise form tutorial",
    "imageUrl": "/exercises/standing-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/standing-calf-raise-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/fZYTVO9-Ggk"
  },
  {
    "id": "seated-calf-raise",
    "name": "Seated calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Lower heels slowly into a deep stretch, pause briefly, and press cleanly up to peak contraction.",
    "commonMistakes": [
      "Rushing reps without bottom pause"
    ],
    "alternatives": [
      "Standing calf raise",
      "Dumbbell seated calf raise"
    ],
    "videoSearchQuery": "Seated calf raise proper exercise form tutorial",
    "imageUrl": "/exercises/seated-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/seated-calf-raise-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/ar8nav0jGoE"
  },
  {
    "id": "leg-press-calf-raise",
    "name": "Leg press calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Using a leg press machine, sit down on the machine and place your legs on the platform directly in front of you at a medium (shoulder width) foot stance.",
    "commonMistakes": [
      "Unlocking safety stops poorly",
      "Rushing reps without full ankle stretch"
    ],
    "alternatives": [
      "Standing calf raise",
      "Machine calf press"
    ],
    "videoSearchQuery": "Leg press calf raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/qAQexys5Bv4",
    "imageUrl": "/exercises/leg-press-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/leg-press-calf-raise-1.jpg"
  },
  {
    "id": "donkey-calf-raise",
    "name": "Donkey calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Machine",
    "difficulty": "intermediate",
    "instructions": "For this exercise you will need access to a donkey calf raise machine. Start by positioning your lower back and hips under the padded lever provided. The tailbone area should be the one making contact with the pad.",
    "commonMistakes": [
      "Bending knees or bouncing off bottom stretch",
      "Rounding upper spine"
    ],
    "alternatives": [
      "Standing calf raise",
      "Leg press calf raise"
    ],
    "videoSearchQuery": "Donkey calf raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/0tWLVPZfBHg",
    "imageUrl": "/exercises/donkey-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/donkey-calf-raise-1.jpg"
  },
  {
    "id": "smith-machine-calf-raise",
    "name": "Smith machine calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Smith Machine",
    "difficulty": "beginner",
    "instructions": "Place a block or weight plate below the bar on the Smith machine. Set the bar to a position that best matches your height. Once the correct height is chosen and the bar is loaded, step onto the plates with the balls of your feet and place the bar on the back of your shoulders.",
    "commonMistakes": [
      "Standing flat without block stretch",
      "Cutting peak hold short"
    ],
    "alternatives": [
      "Standing calf raise",
      "Standing barbell calf raise"
    ],
    "videoSearchQuery": "Smith machine calf raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/wlqTemUXPXY",
    "imageUrl": "/exercises/smith-machine-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/smith-machine-calf-raise-1.jpg"
  },
  {
    "id": "single-leg-calf-raise",
    "name": "Single-leg calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Hang on to a sturdy object for balance and stand on a dumbbell handle, preferably one with round plates so that it rolls as in this manner you have to work harder to stabilize yourself; thus increasing the effectiveness of the exercise. Now roll your foot slightly forward so that you can get a nice stretch of the calf.",
    "commonMistakes": [
      "Bouncing without pausing at bottom stretch",
      "Using knees to hop up"
    ],
    "alternatives": [
      "Standing calf raise",
      "Standing dumbbell calf raise"
    ],
    "videoSearchQuery": "Single-leg calf raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/RHJIiWflo_s",
    "imageUrl": "/exercises/single-leg-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/single-leg-calf-raise-1.jpg"
  },
  {
    "id": "standing-dumbbell-calf-raise",
    "name": "Standing dumbbell calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Stand with your torso upright holding two dumbbells in your hands by your sides. Place the ball of the foot on a sturdy and stable wooden board (that is around 2-3 inches tall) while your heels extend off and touch the floor. This will be your starting position.",
    "commonMistakes": [
      "Rushing reps cleanly past stretch",
      "Leaning weight back onto heels"
    ],
    "alternatives": [
      "Single-leg calf raise",
      "Standing calf raise"
    ],
    "videoSearchQuery": "Standing dumbbell calf raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/ADITZCcUyVo",
    "imageUrl": "/exercises/standing-dumbbell-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/standing-dumbbell-calf-raise-1.jpg"
  },
  {
    "id": "standing-barbell-calf-raise",
    "name": "Standing barbell calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [
      "Core"
    ],
    "equipment": "Barbell",
    "difficulty": "intermediate",
    "instructions": "This exercise is best performed inside a squat rack for safety purposes. To begin, first set the bar on a rack that best matches your height. Once the correct height is chosen and the bar is loaded, step under the bar and place the bar on the back of your shoulders (slightly below the neck).",
    "commonMistakes": [
      "Losing balance off edge of plate",
      "Bouncing at bottom"
    ],
    "alternatives": [
      "Smith machine calf raise",
      "Standing calf raise"
    ],
    "videoSearchQuery": "Standing barbell calf raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/0x-5gTONAWQ",
    "imageUrl": "/exercises/standing-barbell-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/standing-barbell-calf-raise-1.jpg"
  },
  {
    "id": "seated-one-leg-calf-raise",
    "name": "Seated single-leg calf raise",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Dumbbells",
    "difficulty": "beginner",
    "instructions": "Place a block on the floor about 12 inches from a flat bench. Sit on a flat bench and place a dumbbell on your upper left thigh about 3 inches above your knee. Now place the ball of your left foot on the block. This will be your starting position.",
    "commonMistakes": [
      "Letting dumbbell roll backward off knee",
      "Half reps without ankle dorsiflexion"
    ],
    "alternatives": [
      "Seated calf raise",
      "Single-leg calf raise"
    ],
    "videoSearchQuery": "Seated single-leg calf raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/EP6LVvotYWE",
    "imageUrl": "/exercises/seated-one-leg-calf-raise-0.jpg",
    "secondaryImageUrl": "/exercises/seated-one-leg-calf-raise-1.jpg"
  },
  {
    "id": "machine-calf-press",
    "name": "Machine calf press",
    "muscleGroup": "Calves",
    "secondaryMuscles": [],
    "equipment": "Machine",
    "difficulty": "beginner",
    "instructions": "Adjust the seat so that your legs are only slightly bent in the start position. The balls of your feet should be firmly on the platform. Select an appropriate weight, and grasp the handles. This will be your starting position. Straighten the legs by extending the knees, just barely lifting the weight from the stack.",
    "commonMistakes": [
      "Locking knees stiffly or bouncing quickly",
      "Skipping top pause"
    ],
    "alternatives": [
      "Leg press calf raise",
      "Standing calf raise"
    ],
    "videoSearchQuery": "Machine calf press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/bmGzTZw35uQ",
    "imageUrl": "/exercises/machine-calf-press-0.jpg",
    "secondaryImageUrl": "/exercises/machine-calf-press-1.jpg"
  },
  {
    "id": "plank",
    "name": "Plank",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Shoulders",
      "Glutes"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Support on forearms and toes, brace abs and glutes so ribs and hips stay aligned in a straight line while breathing steadily.",
    "commonMistakes": [
      "Sagging hips toward the floor",
      "Piking hips high in the air",
      "Holding breath"
    ],
    "alternatives": [
      "Dead bug",
      "Side plank",
      "Incline plank"
    ],
    "videoSearchQuery": "Plank proper exercise form tutorial",
    "imageUrl": "/exercises/plank-0.jpg",
    "secondaryImageUrl": "/exercises/plank-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/Pkp3SOvipZ0"
  },
  {
    "id": "dead-bug",
    "name": "Dead bug",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Hip flexors"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lie on back pressing lower back flat into the floor; extend opposite arm and leg slowly without letting lower back arch.",
    "commonMistakes": [
      "Lower back lifting off the floor",
      "Moving too fast without bracing"
    ],
    "alternatives": [
      "Plank",
      "Reverse crunch"
    ],
    "videoSearchQuery": "Dead bug exercise proper form tutorial",
    "imageUrl": "/exercises/dead-bug-0.jpg",
    "secondaryImageUrl": "/exercises/dead-bug-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/DqLL45uk2Tk"
  },
  {
    "id": "cable-crunch",
    "name": "Cable crunch",
    "muscleGroup": "Core",
    "secondaryMuscles": [],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Kneel holding rope beside head, lock hips stationary, and flex spine forward bringing ribs toward pelvis.",
    "commonMistakes": [
      "Sitting hips back onto heels instead of flexing spine",
      "Pulling down with arms"
    ],
    "alternatives": [
      "Reverse crunch",
      "Decline crunch",
      "Ab wheel rollout"
    ],
    "videoSearchQuery": "Kneeling cable crunch proper exercise form tutorial",
    "imageUrl": "/exercises/cable-crunch-0.jpg",
    "secondaryImageUrl": "/exercises/cable-crunch-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/K2m0jj6RfYg"
  },
  {
    "id": "side-plank",
    "name": "Side plank",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Obliques",
      "Glute medius"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Stack shoulder over elbow, lift hips to form a straight line from head to ankles, and keep torso facing forward.",
    "commonMistakes": [
      "Hips sagging or rotating forward"
    ],
    "alternatives": [
      "Knee side plank",
      "Pallof press"
    ],
    "videoSearchQuery": "Side plank proper exercise form tutorial",
    "imageUrl": "/exercises/side-plank-0.jpg",
    "secondaryImageUrl": "/exercises/side-plank-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/Ye7G1wQCMgk"
  },
  {
    "id": "reverse-crunch",
    "name": "Reverse crunch",
    "muscleGroup": "Core",
    "secondaryMuscles": [],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lie flat, bend knees, and curl pelvis gently off the floor toward your ribcage using lower abs without swinging legs.",
    "commonMistakes": [
      "Using leg swing momentum",
      "Letting lower back slam down"
    ],
    "alternatives": [
      "Dead bug",
      "Hanging knee raise",
      "Cable crunch"
    ],
    "videoSearchQuery": "Reverse crunch proper exercise form tutorial",
    "imageUrl": "/exercises/reverse-crunch-0.jpg",
    "secondaryImageUrl": "/exercises/reverse-crunch-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/ZyE4r7wiI6w"
  },
  {
    "id": "hanging-leg-raise",
    "name": "Hanging leg raise",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Hip flexors",
      "Forearms"
    ],
    "equipment": "Bodyweight",
    "difficulty": "intermediate",
    "instructions": "Hang from a chin-up bar with both arms extended at arms length in top of you using either a wide grip or a medium grip. The legs should be straight down with the pelvis rolled slightly backwards. This will be your starting position. Raise your legs until the torso makes a 90-degree angle with the legs.",
    "commonMistakes": [
      "Swinging body like a pendulum",
      "Only lifting legs without curling pelvis upward"
    ],
    "alternatives": [
      "Reverse crunch",
      "Captain's chair knee raise"
    ],
    "videoSearchQuery": "Hanging leg raise proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/XQc0WHO90Lk",
    "imageUrl": "/exercises/hanging-leg-raise-0.jpg",
    "secondaryImageUrl": "/exercises/hanging-leg-raise-1.jpg"
  },
  {
    "id": "ab-wheel-rollout",
    "name": "Ab wheel rollout",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Lats",
      "Shoulders",
      "Glutes"
    ],
    "equipment": "Ab Wheel",
    "difficulty": "intermediate",
    "instructions": "Hold the Ab Roller with both hands and kneel on the floor. Now place the ab roller on the floor in front of you so that you are on all your hands and knees (as in a kneeling push up position). This will be your starting position. Slowly roll the ab roller straight forward, stretching your body into a straight position.",
    "commonMistakes": [
      "Allowing lower back to sag at end range",
      "Pushing back with hips first instead of bracing abs"
    ],
    "alternatives": [
      "Plank",
      "Cable crunch"
    ],
    "videoSearchQuery": "Ab wheel rollout proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/0vNaXlc3TRc",
    "imageUrl": "/exercises/ab-wheel-rollout-0.jpg",
    "secondaryImageUrl": "/exercises/ab-wheel-rollout-1.jpg"
  },
  {
    "id": "russian-twist",
    "name": "Russian twist",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Obliques",
      "Hip flexors"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lie down on the floor placing your feet either under something that will not move or by having a partner hold them. Your legs should be bent at the knees. Elevate your upper body so that it creates an imaginary V-shape with your thighs.",
    "commonMistakes": [
      "Moving only hands while ribs stay static",
      "Rounding lumbar spine aggressively"
    ],
    "alternatives": [
      "Pallof press",
      "Bicycle crunch"
    ],
    "videoSearchQuery": "Russian twist proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/iFQV6q4xRXM",
    "imageUrl": "/exercises/russian-twist-0.jpg",
    "secondaryImageUrl": "/exercises/russian-twist-1.jpg"
  },
  {
    "id": "pallof-press",
    "name": "Pallof press",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Obliques",
      "Shoulders"
    ],
    "equipment": "Cable",
    "difficulty": "beginner",
    "instructions": "Connect a standard handle to a tower, and—if possible—position the cable to shoulder height. If not, a low pulley will suffice. With your side to the cable, grab the handle with both hands and step away from the tower.",
    "commonMistakes": [
      "Allowing torso to rotate toward cable stack",
      "Shrugging shoulders"
    ],
    "alternatives": [
      "Side plank",
      "Russian twist"
    ],
    "videoSearchQuery": "Pallof press proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/5aZ0IhJS8O8",
    "imageUrl": "/exercises/pallof-press-0.jpg",
    "secondaryImageUrl": "/exercises/pallof-press-1.jpg"
  },
  {
    "id": "bicycle-crunch",
    "name": "Bicycle crunch",
    "muscleGroup": "Core",
    "secondaryMuscles": [
      "Obliques",
      "Hip flexors"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lie flat on the floor with your lower back pressed to the ground. For this exercise, you will need to put your hands beside your head. Be careful however to not strain with the neck as you perform it. Now lift your shoulders into the crunch position.",
    "commonMistakes": [
      "Pulling on neck with interlocked fingers",
      "Flailing elbows fast without torso twist"
    ],
    "alternatives": [
      "Dead bug",
      "Russian twist"
    ],
    "videoSearchQuery": "Bicycle crunch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/Or3BkGOTt8Y",
    "imageUrl": "/exercises/bicycle-crunch-0.jpg",
    "secondaryImageUrl": "/exercises/bicycle-crunch-1.jpg"
  },
  {
    "id": "incline-treadmill-walking",
    "name": "Incline treadmill walking",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Calves",
      "Glutes"
    ],
    "equipment": "Cardio Machine",
    "difficulty": "beginner",
    "instructions": "Set a comfortable brisk walking speed and moderate incline (3–8%); maintain upright posture without hanging on handrails.",
    "commonMistakes": [
      "Holding tightly onto front rails and leaning back",
      "Starting at an unsustainable pace"
    ],
    "alternatives": [
      "Outdoor brisk walk",
      "Stationary bicycle",
      "Elliptical"
    ],
    "videoSearchQuery": "Incline treadmill walking posture tips",
    "imageUrl": "/exercises/incline-treadmill-walking-0.jpg",
    "secondaryImageUrl": "/exercises/incline-treadmill-walking-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/8R8t69BAGEs"
  },
  {
    "id": "stationary-bicycle",
    "name": "Stationary bicycle",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Quads",
      "Calves"
    ],
    "equipment": "Cardio Machine",
    "difficulty": "beginner",
    "instructions": "Set seat height so knee has a slight 15–25° bend at the bottom of the pedal stroke; sustain steady moderate cadence.",
    "commonMistakes": [
      "Setting seat too low causing knee discomfort",
      "Pedaling with zero resistance"
    ],
    "alternatives": [
      "Incline treadmill walking",
      "Rowing machine"
    ],
    "videoSearchQuery": "Stationary bike proper seat setup form",
    "imageUrl": "/exercises/stationary-bicycle-0.jpg",
    "secondaryImageUrl": "/exercises/stationary-bicycle-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/C8-_g-oa31M"
  },
  {
    "id": "gentle-walk",
    "name": "Gentle walk",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Recovery"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Walk at an easy conversational pace outdoors or on a flat treadmill to promote blood flow and daily step targets.",
    "commonMistakes": [
      "Turning an active recovery day into exhausting sprints"
    ],
    "alternatives": [
      "Easy cycling",
      "Mobility flow"
    ],
    "videoSearchQuery": "Active recovery walking benefits",
    "imageUrl": "/exercises/gentle-walk-0.jpg",
    "secondaryImageUrl": "/exercises/gentle-walk-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/j9WBaxAM8sk"
  },
  {
    "id": "rowing-machine",
    "name": "Rowing machine",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Back",
      "Quads",
      "Arms"
    ],
    "equipment": "Cardio Machine",
    "difficulty": "beginner",
    "instructions": "To begin, seat yourself on the rower. Make sure that your heels are resting comfortably against the base of the foot pedals and that the straps are secured. Select the program that you wish to use, if applicable. Sit up straight and bend forward at the hips. There are three phases of movement when using a rower.",
    "commonMistakes": [
      "Pulling with arms before driving through legs",
      "Rounding lower back at catch"
    ],
    "alternatives": [
      "Stationary bicycle",
      "Elliptical trainer"
    ],
    "videoSearchQuery": "Rowing machine proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/atN64-8orlw",
    "imageUrl": "/exercises/rowing-machine-0.jpg",
    "secondaryImageUrl": "/exercises/rowing-machine-1.jpg"
  },
  {
    "id": "elliptical-trainer",
    "name": "Elliptical trainer",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Glutes",
      "Quads",
      "Shoulders"
    ],
    "equipment": "Cardio Machine",
    "difficulty": "beginner",
    "instructions": "To begin, step onto the elliptical and select the desired option from the menu. Most ellipticals have a manual setting, or you can select a program to run. Typically, you can enter your age and weight to estimate the amount of calories burned during exercise.",
    "commonMistakes": [
      "Leaning bodyweight heavily on static handles",
      "Pushing resistance too low"
    ],
    "alternatives": [
      "Incline treadmill walking",
      "Stairmaster"
    ],
    "videoSearchQuery": "Elliptical trainer proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/G1H_WKqifsc",
    "imageUrl": "/exercises/elliptical-trainer-0.jpg",
    "secondaryImageUrl": "/exercises/elliptical-trainer-1.jpg"
  },
  {
    "id": "stairmaster",
    "name": "Stairmaster",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Quads",
      "Glutes",
      "Calves"
    ],
    "equipment": "Cardio Machine",
    "difficulty": "beginner",
    "instructions": "To begin, step onto the stairmaster and select the desired option from the menu. You can choose a manual setting, or you can select a program to run. Typically, you can enter your age and weight to estimate the amount of calories burned during exercise.",
    "commonMistakes": [
      "Propping elbows on console to take weight off legs",
      "Walking on tip-toes only"
    ],
    "alternatives": [
      "Incline treadmill walking",
      "Dumbbell step-ups"
    ],
    "videoSearchQuery": "Stairmaster proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/pEO16VqpdHA",
    "imageUrl": "/exercises/stairmaster-0.jpg",
    "secondaryImageUrl": "/exercises/stairmaster-1.jpg"
  },
  {
    "id": "jump-rope",
    "name": "Jump rope",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Calves",
      "Shoulders",
      "Core"
    ],
    "equipment": "Jump Rope",
    "difficulty": "beginner",
    "instructions": "Hold an end of the rope in each hand. Position the rope behind you on the ground. Raise your arms up and turn the rope over your head bringing it down in front of you. When it reaches the ground, jump over it. Find a good turning pace that can be maintained.",
    "commonMistakes": [
      "Jumping too high off the floor",
      "Swinging wide from shoulders instead of wrists"
    ],
    "alternatives": [
      "Mountain climbers",
      "Treadmill jogging"
    ],
    "videoSearchQuery": "Jump rope proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/XWSynrxNr3c",
    "imageUrl": "/exercises/jump-rope-0.jpg",
    "secondaryImageUrl": "/exercises/jump-rope-1.jpg"
  },
  {
    "id": "treadmill-jogging",
    "name": "Treadmill jogging",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Calves",
      "Quads",
      "Hamstrings"
    ],
    "equipment": "Cardio Machine",
    "difficulty": "beginner",
    "instructions": "To begin, step onto the treadmill and select the desired option from the menu. Most treadmills have a manual setting, or you can select a program to run. Typically, you can enter your age and weight to estimate the amount of calories burned during exercise.",
    "commonMistakes": [
      "Overstriding ahead of center of mass",
      "Looking down at feet"
    ],
    "alternatives": [
      "Incline treadmill walking",
      "Elliptical trainer"
    ],
    "videoSearchQuery": "Treadmill jogging proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/zVrKTwUSgcs",
    "imageUrl": "/exercises/treadmill-jogging-0.jpg",
    "secondaryImageUrl": "/exercises/treadmill-jogging-1.jpg"
  },
  {
    "id": "recumbent-bike",
    "name": "Recumbent bike",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Quads",
      "Hamstrings"
    ],
    "equipment": "Cardio Machine",
    "difficulty": "beginner",
    "instructions": "To begin, seat yourself on the bike and adjust the seat to your height. Select the desired option from the menu. You may have to start pedaling to turn it on. You can use the manual setting, or you can select a program to use.",
    "commonMistakes": [
      "Setting seat too close causing knee compression",
      "Pedaling without steady cadence"
    ],
    "alternatives": [
      "Stationary bicycle",
      "Elliptical trainer"
    ],
    "videoSearchQuery": "Recumbent bike proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/V9B7Ys51tEw",
    "imageUrl": "/exercises/recumbent-bike-0.jpg",
    "secondaryImageUrl": "/exercises/recumbent-bike-1.jpg"
  },
  {
    "id": "mountain-climbers",
    "name": "Mountain climbers",
    "muscleGroup": "Cardio",
    "secondaryMuscles": [
      "Core",
      "Shoulders",
      "Quads"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Begin in a pushup position, with your weight supported by your hands and toes. Flexing the knee and hip, bring one leg until the knee is approximately under the hip. This will be your starting position.",
    "commonMistakes": [
      "Piking hips high toward ceiling",
      "Letting shoulders drift behind wrists"
    ],
    "alternatives": [
      "Jump rope",
      "Plank"
    ],
    "videoSearchQuery": "Mountain climbers proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/7W4JEfEKuC4",
    "imageUrl": "/exercises/mountain-climbers-0.jpg",
    "secondaryImageUrl": "/exercises/mountain-climbers-1.jpg"
  },
  {
    "id": "full-body-stretching",
    "name": "Full-body stretching",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Hips",
      "Thoracic spine",
      "Hamstrings"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Spend 20–30 seconds per area focusing on hip flexors, hamstrings, chest, lats, and upper back with relaxed breathing.",
    "commonMistakes": [
      "Forcing painful stretches or bouncing"
    ],
    "alternatives": [
      "Gentle walk",
      "Dynamic mobility warm-up"
    ],
    "videoSearchQuery": "Post workout full body stretching routine",
    "imageUrl": "/exercises/full-body-stretching-0.jpg",
    "secondaryImageUrl": "/exercises/full-body-stretching-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/qcySZrEdPAA"
  },
  {
    "id": "light-stretching",
    "name": "Light stretching",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Gentle unforced mobility work for tight muscle groups, focusing on relaxed breathing.",
    "commonMistakes": [
      "Overstretching sore muscles"
    ],
    "alternatives": [
      "Full-body stretching",
      "Foam rolling"
    ],
    "videoSearchQuery": "Light recovery stretching routine",
    "imageUrl": "/exercises/light-stretching-0.jpg",
    "secondaryImageUrl": "/exercises/light-stretching-1.jpg",
    "videoUrl": "https://www.youtube.com/shorts/oCw8mXCcMBs"
  },
  {
    "id": "hamstring-90-90-stretch",
    "name": "90/90 hamstring stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Calves",
      "Lower back"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Lie on your back, with one leg extended straight out. With the other leg, bend the hip and knee to 90 degrees. You may brace your leg with your hands if necessary. This will be your starting position. Extend your leg straight into the air, pausing briefly at the top. Return the leg to the starting position.",
    "commonMistakes": [
      "Forcing knee lockout sharply",
      "Holding breath during stretch"
    ],
    "alternatives": [
      "Full-body stretching",
      "Light stretching"
    ],
    "videoSearchQuery": "90/90 hamstring stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/GNEfNkFuoWU",
    "imageUrl": "/exercises/hamstring-90-90-stretch-0.jpg",
    "secondaryImageUrl": "/exercises/hamstring-90-90-stretch-1.jpg"
  },
  {
    "id": "cat-cow-stretch",
    "name": "Cat-cow spine stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Core",
      "Shoulders"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Position yourself on the floor on your hands and knees. Pull your belly in and round your spine, lower back, shoulders, and neck, letting your head drop. Hold for 15 seconds.",
    "commonMistakes": [
      "Rushing reps without coordinating breathing",
      "Moving only lower back instead of whole spine"
    ],
    "alternatives": [
      "Child's pose stretch",
      "Light stretching"
    ],
    "videoSearchQuery": "Cat-cow spine stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/EBQD1Sha26k",
    "imageUrl": "/exercises/cat-cow-stretch-0.jpg",
    "secondaryImageUrl": "/exercises/cat-cow-stretch-1.jpg"
  },
  {
    "id": "childs-pose",
    "name": "Child's pose stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Lats",
      "Hips",
      "Lower back"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Get on your hands and knees, walk your hands in front of you. Lower your buttocks down to sit on your heels. Let your arms drag along the floor as you sit back to stretch your entire spine. Once you settle onto your heels, bring your hands next to your feet and relax. \"breathe\" into your back.",
    "commonMistakes": [
      "Tensing shoulders toward ears",
      "Holding breath"
    ],
    "alternatives": [
      "Cat-cow spine stretch",
      "Full-body stretching"
    ],
    "videoSearchQuery": "Child's pose stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/0KCP6cIzWoc",
    "imageUrl": "/exercises/childs-pose-0.jpg",
    "secondaryImageUrl": "/exercises/childs-pose-1.jpg"
  },
  {
    "id": "kneeling-hip-flexor",
    "name": "Kneeling hip flexor stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Quads",
      "Glutes"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Kneel on a mat and bring your right knee up so the bottom of your foot is on the floor and extend your left leg out behind you so the top of your foot is on the floor. Shift your weight forward until you feel a stretch in your hip. Hold for 15 seconds, then repeat for your other side.",
    "commonMistakes": [
      "Overarching lower back instead of gently tucking pelvis",
      "Bouncing deeply"
    ],
    "alternatives": [
      "Hip opener lunge stretch",
      "All-fours quad stretch"
    ],
    "videoSearchQuery": "Kneeling hip flexor stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/7lGIfjasuNo",
    "imageUrl": "/exercises/kneeling-hip-flexor-0.jpg",
    "secondaryImageUrl": "/exercises/kneeling-hip-flexor-1.jpg"
  },
  {
    "id": "worlds-greatest-groiners",
    "name": "Hip opener lunge stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Hamstrings",
      "Adductors",
      "Thoracic spine"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Begin in a pushup position on the floor. This will be your starting position. Using both legs, jump forward landing with your feet next to your hands. Keep your head up as you do so.",
    "commonMistakes": [
      "Letting front heel lift off ground",
      "Forcing painful depth early"
    ],
    "alternatives": [
      "Kneeling hip flexor stretch",
      "Full-body stretching"
    ],
    "videoSearchQuery": "Hip opener lunge stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/EVcnudMqQCE",
    "imageUrl": "/exercises/worlds-greatest-groiners-0.jpg",
    "secondaryImageUrl": "/exercises/worlds-greatest-groiners-1.jpg"
  },
  {
    "id": "wall-calf-stretch",
    "name": "Standing wall calf stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Ankles",
      "Achilles"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Stand facing a wall from several feet away. Stagger your stance, placing one foot forward. Lean forward and rest your hands on the wall, keeping your heel, hip and head in a straight line. Attempt to keep your heel on the ground. Hold for 10-20 seconds and then switch sides.",
    "commonMistakes": [
      "Letting back heel lift off the floor",
      "Turning back foot sideways"
    ],
    "alternatives": [
      "Light stretching",
      "Standing calf raise stretch hold"
    ],
    "videoSearchQuery": "Standing wall calf stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/5jEos1cfgU4",
    "imageUrl": "/exercises/wall-calf-stretch-0.jpg",
    "secondaryImageUrl": "/exercises/wall-calf-stretch-1.jpg"
  },
  {
    "id": "figure-four-glute-stretch",
    "name": "Figure-four glute stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Hips",
      "Piriformis"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "From a lying position, bend your knees and keep your feet on the floor. Place your ankle of one foot on your opposite knee. Grasp the thigh or knee of the bottom leg and pull both of your legs into the chest. Relax your neck and shoulders. Hold for 10-20 seconds and then switch sides.",
    "commonMistakes": [
      "Forcing knee sideways aggressively",
      "Rounding neck awkwardly"
    ],
    "alternatives": [
      "Hip opener lunge stretch",
      "Full-body stretching"
    ],
    "videoSearchQuery": "Figure-four glute stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/ckHZyA99Das",
    "imageUrl": "/exercises/figure-four-glute-stretch-0.jpg",
    "secondaryImageUrl": "/exercises/figure-four-glute-stretch-1.jpg"
  },
  {
    "id": "quad-hip-stretch",
    "name": "All-fours quad stretch",
    "muscleGroup": "Mobility",
    "secondaryMuscles": [
      "Hip flexors"
    ],
    "equipment": "Bodyweight",
    "difficulty": "beginner",
    "instructions": "Start off on your hands and knees, then lift your leg off the floor and hold the foot with your hand. Use your hand to hold the foot or ankle, keeping the knee fully flexed, stretching the quadriceps and hip flexors. Focus on extending your hips, thrusting them towards the floor.",
    "commonMistakes": [
      "Arching lumbar spine instead of squeezing glute",
      "Pulling foot harshly"
    ],
    "alternatives": [
      "Kneeling hip flexor stretch",
      "Full-body stretching"
    ],
    "videoSearchQuery": "All-fours quad stretch proper exercise form tutorial",
    "videoUrl": "https://www.youtube.com/shorts/-9GCg3UtnSE",
    "imageUrl": "/exercises/quad-hip-stretch-0.jpg",
    "secondaryImageUrl": "/exercises/quad-hip-stretch-1.jpg"
  }
];
