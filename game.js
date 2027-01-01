// Keep the level numbers together so the game's difficulty is easy to adjust.
const TOTAL_ROUNDS = 8;
const DUEL_TOTAL_ROUNDS = 5;
const DUEL_DIFFICULTY_ROUNDS = [1, 3, 4, 6, 7];
const DIFFICULTY = [
  { firstRound: 1, lastRound: 2, movementMs: 3000, dotCount: 5, decoys: [1, 2] },
  { firstRound: 3, lastRound: 3, movementMs: 2500, dotCount: 5, decoys: [2] },
  { firstRound: 4, lastRound: 5, movementMs: 2500, dotCount: 6, targetCount: 3, decoyCounts: [2, 1] },
  { firstRound: 6, lastRound: 8, movementMs: 2000, dotCount: 7, targetCount: 3, decoyCounts: [2, 2], turnTypes: ["attackers", "decoys", "none"], minimumPostTurnTravelMs: 400 }
];

// These timing and map settings are shared by every difficulty level.
const MAP_WIDTH = 900;
const MAP_HEIGHT = 560;
const PORTRAIT_MAP_WIDTH = 560;
const PORTRAIT_MAP_HEIGHT = 1200;
const ZONE_RADIUS = 55;
const DOT_RADIUS = 8;
const LANE_DOT_SPACING = 26;
const ZONE_DOT_SPACING = 26;
const CLUSTER_LIFT_END = 0.2;
const LANE_SPREAD_END = 0.35;
const LANE_CLIMB_END = 0.65;
const TURN_CROSS_FRACTION = 0.55;
const CALL_START_POINTS = 200;
const CALL_POINTS_AT_VANISH = 50;
const POST_VANISH_CALL_MS = 1500;
const WRONG_CALL_PENALTY = 100;
const STREAK_MULTIPLIERS = [1, 1.5, 2];
const OBSERVED_DISTANCE = 1;
const REPLAY_TIME = 720;
const SOLO_CALL_FREEZE_MS = 300;
const SOLO_FAST_REPLAY_MS = 620;
const RESULT_HOLD_MS = 650;
const TRANSITION_MS = 380;
const COUNTDOWN_MS = 3000;
const SAMPLE_MS = 3600;
const TENSION_TICK_MS = 480;
const INACTIVITY_MS = 20000;
const HOW_TO_PLAY_IDLE_MS = 60000;
const ATTRACT_SWAP_MS = 8000;
const LEADERBOARD_LIMIT = 10;
const LEADERBOARD_STORAGE_KEY = "shotcallerLeaderboardV1";
// Solo movement gets a little faster after correct reads and slower after misses.
const SOLO_SPEED_STEP = 0.04;
const SOLO_MIN_SPEED = 0.84;
const SOLO_MAX_SPEED = 1.16;
const SOLO_POST_TURN_MS = 400;
const SOLO_TURN_AFTER_CALL_MS = 100;
const SOLO_BASE_LATE_TURN_FRACTION = 0.5;
const RIVAL_MISS_WEIGHT = 4;
const RIVAL_SLOW_WEIGHT = 3;
const RIVAL_EARLY_TURN_WEIGHT = 3;
const RIVAL_WAIT_STRAIGHT_WEIGHT = 20;
const BLACKOUT_MS = 400;
const BLACKOUT_START_PROGRESS = 0.32;
const SOLO_TRICK_TYPES = ["Late Turn", "Decoy Turn", "Split", "Blackout", "Straight"];
const DUEL_TURN_TRICKS = ["Late Turn", "Decoy Turn", "Split", "Straight"];
const TUTORIAL_CARDS = [
  { title: "The Goal", copy: "Most magnets went to B. The answer is B.", label: "Four magnets move to zone B and one moves to C; B is circled." },
  { title: "Call Early", copy: "Early calls score more. Wrong calls lose up to 100.", label: "The call value falls from 200 points to 50 points." },
  { title: "Spot the Fake", copy: "They faked A! Call too early and you get baited.", label: "Magnets head for A, then turn toward zone C." },
  { title: "Controls", copy: "Solo: tap or press A/B/C. Duel: P1 A/S/D, P2 J/K/L. Phones show touch buttons.", label: "Solo zone taps and A, B, C keys; Duel uses A, S, D for Player 1 and J, K, L for Player 2, with touch rows on phones." }
];
// Match each player's key to the zone that it answers.
const DUEL_KEYS = [
  { A: "A", B: "S", C: "D" },
  { A: "J", B: "K", C: "L" }
];
const WALLS = [
  [[330, 270], [358, 269], [360, 402], [331, 403]],
  [[590, 269], [618, 270], [619, 403], [589, 401]]
];
const LANE_CENTERS = { A: 255, B: 450, C: 690 };
const zones = {
  A: { x: 150, y: 102 },
  B: { x: 450, y: 102 },
  C: { x: 750, y: 102 }
};

// Find the page elements that the game needs to update.
const startScreen = document.querySelector("#start-screen");
const howToPlayScreen = document.querySelector("#how-to-play-screen");
const howToPlayButton = document.querySelector("#how-to-play-button");
const tutorialCanvas = document.querySelector("#tutorial-canvas");
const tutorialContext = tutorialCanvas.getContext("2d");
const tutorialCardNumber = document.querySelector("#tutorial-card-number");
const tutorialCardTitle = document.querySelector("#tutorial-card-title");
const tutorialCardCopy = document.querySelector("#tutorial-card-copy");
const tutorialBackButton = document.querySelector("#tutorial-back-button");
const tutorialNextButton = document.querySelector("#tutorial-next-button");
const tutorialPlayButton = document.querySelector("#tutorial-play-button");
const gameScreen = document.querySelector("#game-screen");
const resultsScreen = document.querySelector("#results-screen");
const startButton = document.querySelector("#start-button");
const duelButton = document.querySelector("#duel-button");
const playAgainButton = document.querySelector("#play-again-button");
const enterInitialsButton = document.querySelector("#enter-initials-button");
const rematchButton = document.querySelector("#rematch-button");
const mainMenuButton = document.querySelector("#main-menu-button");
const muteButton = document.querySelector("#mute-button");
const leaderboardButton = document.querySelector("#leaderboard-button");
const resultsLeaderboardButton = document.querySelector("#results-leaderboard-button");
const leaderboardScreen = document.querySelector("#leaderboard-screen");
const leaderboardList = document.querySelector("#leaderboard-list");
const leaderboardEmpty = document.querySelector("#leaderboard-empty");
const leaderboardBackButton = document.querySelector("#leaderboard-back-button");
const nameEntryScreen = document.querySelector("#name-entry-screen");
const highScoreEntryLabel = document.querySelector("#high-score-entry-label");
const initialsPreview = document.querySelector("#initials-preview");
const initialsButtons = document.querySelector("#initials-buttons");
const initialsDeleteButton = document.querySelector("#initials-delete-button");
const initialsSaveButton = document.querySelector("#initials-save-button");
const attractPrompt = document.querySelector("#attract-prompt");
const attractLeaderboardPrompt = document.querySelector("#attract-leaderboard-prompt");
const staffConfirmation = document.querySelector("#staff-confirmation");
const staffConfirmationTitle = document.querySelector("#staff-confirmation-title");
const staffConfirmationMessage = document.querySelector("#staff-confirmation-message");
const staffClearButton = document.querySelector("#staff-clear-button");
const staffCancelButton = document.querySelector("#staff-cancel-button");
const gameMessage = document.querySelector("#game-message");
const soloRoundHint = document.querySelector("#solo-round-hint");
const roundLabel = document.querySelector("#round-label");
const scoreLabel = document.querySelector("#score-label");
const callMeter = document.querySelector("#call-meter");
const callPoints = document.querySelector("#call-points");
const soloStreakDisplay = document.querySelector("#solo-streak-display");
const soloStreakLabel = document.querySelector("#solo-streak-label");
const duelStreakDisplay = document.querySelector("#duel-streak-display");
const playerOneStreakLabel = document.querySelector("#player-one-streak-label");
const playerTwoStreakLabel = document.querySelector("#player-two-streak-label");
const soloScore = document.querySelector("#solo-score");
const playerOneScore = document.querySelector("#player-one-score");
const playerTwoScore = document.querySelector("#player-two-score");
const playerOneScoreLabel = document.querySelector("#player-one-score-label");
const playerTwoScoreLabel = document.querySelector("#player-two-score-label");
const keyboardHint = document.querySelector("#keyboard-hint");
const timerTrack = document.querySelector("#timer-track");
const timerFill = document.querySelector("#timer-fill");
const finalScore = document.querySelector("#final-score");
const finalCorrect = document.querySelector("#final-correct");
const finalTitle = document.querySelector("#final-title");
const averageAnswerTime = document.querySelector("#average-answer-time");
const roundMarks = document.querySelector("#round-marks");
const scoutingCallingStyle = document.querySelector("#scouting-calling-style");
const scoutingBestRead = document.querySelector("#scouting-best-read");
const scoutingWeakness = document.querySelector("#scouting-weakness");
const scoutingSlowestZone = document.querySelector("#scouting-slowest-zone");
const scoutingTip = document.querySelector("#scouting-tip");
const soloResultsContent = document.querySelector("#solo-results-content");
const duelResultsContent = document.querySelector("#duel-results-content");
const duelWinner = document.querySelector("#duel-winner");
const playerOneFinalScore = document.querySelector("#player-one-final-score");
const playerTwoFinalScore = document.querySelector("#player-two-final-score");
const playerOneRoundMarks = document.querySelector("#player-one-round-marks");
const playerTwoRoundMarks = document.querySelector("#player-two-round-marks");
const duelTouchControls = document.querySelector("#duel-touch-controls");
const duelTouchButtons = [...document.querySelectorAll(".duel-touch-buttons button")];
const boardFrame = document.querySelector(".board-frame");
const countdownOverlay = document.querySelector("#countdown-overlay");
const countdownNumber = document.querySelector("#countdown-number");
const canvas = document.querySelector("#map-canvas");
const context = canvas.getContext("2d");
let canvasLayout = { portrait: false, width: MAP_WIDTH, height: MAP_HEIGHT, pixelRatio: 1 };
let tutorialCardIndex = 0;

// These values describe the current game and its active animation.
let phase = "start";
let gameMode = "solo";
let currentRound = 1;
let score = 0;
let correctCount = 0;
let answerTimes = [];
let roundResults = [];
let soloRoundRecords = [];
let soloTrickDeck = [];
let soloSpeedMultiplier = 1;
let currentTrick = "";
let blackoutEndProgress = 0;
let targetZone = "";
let currentFakeZone = "";
let dots = [];
let answerDeadline = 0;
let roundStartedAt = 0;
let roundMovementMs = 0;
let roundCallValue = CALL_START_POINTS;
let displayedCallValue = CALL_START_POINTS;
let soloStreak = 0;
let duelStreaks = [0, 0];
let lastSoloMultiplier = 1;
let lastTensionAt = 0;
let animationFrame = 0;
let timerFrame = 0;
let countdownFrame = 0;
let nextRoundTimer = 0;
let soloFreezeTimer = 0;
let answerGuess = "";
let duelAnswers = [];
let duelScores = [0, 0];
let duelRoundResults = [[], []];
let earnedPoints = 0;
let feedbackProgress = 1;
let audioContext = null;
let soundMuted = false;
let lastRouteProgress = null;
let leaderboardEntries = [];
let highlightedEntryId = "";
let enteredInitials = "";
let pendingHighScore = 0;
let inactivityTimer = 0;
let attractTimer = 0;
let attractMode = false;
let consumeWakeClick = false;
let consumeWakeClickTimer = 0;
let leaderboardReturnScreen = "start";

// Pick one random option without needing an outside library.
function chooseRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// Shuffle the five opening tricks so each appears once in rounds 1-5.
function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const otherIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[otherIndex]] = [shuffled[otherIndex], shuffled[index]];
  }
  return shuffled;
}

function getRecordCallTime(record) {
  if (record.callTimeMs !== undefined) {
    return record.callTimeMs;
  }
  return record.answerTimeMs ?? null;
}

function getRecordMovementTime(record) {
  if (record.movementMs !== undefined) {
    return record.movementMs;
  }
  return record.callWindowMs === undefined
    ? 0
    : Math.max(0, record.callWindowMs - POST_VANISH_CALL_MS);
}

// Count timing from real Solo calls so the rival and report use the same simple rule.
function getSoloCallProfile(records = soloRoundRecords) {
  const calls = records.filter((record) => getRecordCallTime(record) !== null);
  const earlyCalls = calls.filter((record) => getRecordCallTime(record) < getRecordMovementTime(record));
  const waitingCalls = calls.filter((record) => getRecordCallTime(record) >= getRecordMovementTime(record));
  const missedCalls = records.length - calls.length;
  const delayedCalls = waitingCalls.length + missedCalls;
  const style = calls.length === 0
    ? "no-calls"
    : earlyCalls.length > delayedCalls
      ? "early"
      : delayedCalls > earlyCalls.length
        ? "waiting"
        : "mixed";

  return { calls, earlyCalls, waitingCalls, missedCalls, delayedCalls, style };
}

function getAverageEarlyCallTime(profile) {
  return profile.earlyCalls.length
    ? profile.earlyCalls.reduce((total, record) => total + getRecordCallTime(record), 0) / profile.earlyCalls.length
    : null;
}

// Favor reads that actually caused misses or slow calls, with stronger weights for timing habits.
function chooseRivalTrick() {
  const previousRecords = soloRoundRecords;
  const profile = getSoloCallProfile(previousRecords);
  const slowestRecords = [...previousRecords]
    .sort((first, second) => (getRecordCallTime(second) ?? second.callWindowMs) - (getRecordCallTime(first) ?? first.callWindowMs))
    .slice(0, 2);
  const missedTricks = new Set(previousRecords.filter((record) => !record.correct).map((record) => record.trick));
  const slowTricks = new Set(slowestRecords.map((record) => record.trick));
  const settings = getRoundSettings();
  const movementMs = getMovementDuration(settings);
  const maximumTurnTime = movementMs - (settings.minimumPostTurnTravelMs || SOLO_POST_TURN_MS);
  const averageEarlyCall = getAverageEarlyCallTime(profile);
  const cannotTurnAfterUsualCall = profile.style === "early"
    && averageEarlyCall + SOLO_TURN_AFTER_CALL_MS > maximumTurnTime;
  const previousTricks = previousRecords.slice(-2).map((record) => record.trick);
  const repeatsTwice = previousTricks.length === 2 && previousTricks[0] === previousTricks[1];
  const availableTricks = SOLO_TRICK_TYPES.filter((trick) => {
    const isTurn = trick === "Late Turn" || trick === "Decoy Turn";
    const wouldRepeat = repeatsTwice && trick === previousTricks[0];
    return !wouldRepeat && !(cannotTurnAfterUsualCall && isTurn);
  });

  const weightedTricks = availableTricks.flatMap((trick) => {
    let weight = missedTricks.has(trick) ? RIVAL_MISS_WEIGHT : slowTricks.has(trick) ? RIVAL_SLOW_WEIGHT : 1;
    if (profile.style === "early" && (trick === "Late Turn" || trick === "Decoy Turn")) {
      weight += RIVAL_EARLY_TURN_WEIGHT;
    }
    if ((profile.style === "waiting" || profile.style === "no-calls") && trick === "Straight") {
      weight = Math.max(weight, RIVAL_WAIT_STRAIGHT_WEIGHT);
    }
    return Array(weight).fill(trick);
  });

  return chooseRandom(weightedTricks);
}

// Return the solo trick for this round; Duel starts mixing turns from round three.
function getSoloTrick() {
  if (currentRound === 1) {
    return "Straight";
  }
  if (currentRound <= 5) {
    return soloTrickDeck.shift();
  }
  return chooseRivalTrick();
}

function getDuelTrick(settings) {
  if (currentRound < 3) {
    return "Straight";
  }
  if (settings.turnTypes) {
    const turnType = chooseRandom(settings.turnTypes);
    return turnType === "attackers" ? "Late Turn" : turnType === "decoys" ? "Decoy Turn" : "Straight";
  }
  return chooseRandom(DUEL_TURN_TRICKS);
}

// Keep Duel movement untouched while applying the current Solo speed adjustment.
function getMovementDuration(settings = getRoundSettings()) {
  const speed = gameMode === "solo" ? soloSpeedMultiplier : 1;
  return Math.round(settings.movementMs * speed);
}

// Return the settings for the round that is currently being played.
function getRoundSettings() {
  const difficultyRound = gameMode === "duel" ? DUEL_DIFFICULTY_ROUNDS[currentRound - 1] : currentRound;
  return DIFFICULTY.find((level) => difficultyRound >= level.firstRound && difficultyRound <= level.lastRound);
}

function getMatchRoundCount() {
  return gameMode === "duel" ? DUEL_TOTAL_ROUNDS : TOTAL_ROUNDS;
}

// Match the canvas backing store to its visible size without changing game state.
function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) {
    return;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
  const portrait = bounds.height > bounds.width;
  const width = portrait ? PORTRAIT_MAP_WIDTH : MAP_WIDTH;
  const height = portrait ? PORTRAIT_MAP_HEIGHT : MAP_HEIGHT;
  const backingWidth = Math.round(bounds.width * pixelRatio);
  const backingHeight = Math.round(bounds.height * pixelRatio);
  const needsRedraw = canvas.width !== backingWidth
    || canvas.height !== backingHeight
    || canvasLayout.portrait !== portrait
    || canvasLayout.pixelRatio !== pixelRatio;

  canvasLayout = { portrait, width, height, pixelRatio };
  if (canvas.width !== backingWidth) {
    canvas.width = backingWidth;
  }
  if (canvas.height !== backingHeight) {
    canvas.height = backingHeight;
  }
  context.setTransform(
    pixelRatio * bounds.width / width,
    0,
    0,
    pixelRatio * bounds.height / height,
    0,
    0
  );

  if (needsRedraw) {
    drawMap(lastRouteProgress);
  }
  resizeTutorialCanvas();
}

function resizeTutorialCanvas() {
  const bounds = tutorialCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) {
    return;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
  const backingWidth = Math.round(bounds.width * pixelRatio);
  const backingHeight = Math.round(bounds.height * pixelRatio);
  if (tutorialCanvas.width !== backingWidth) {
    tutorialCanvas.width = backingWidth;
  }
  if (tutorialCanvas.height !== backingHeight) {
    tutorialCanvas.height = backingHeight;
  }
  tutorialContext.setTransform(
    pixelRatio * bounds.width / 900,
    0,
    0,
    pixelRatio * bounds.height / 360,
    0,
    0
  );
  drawTutorialCard();
}

// Project a route point into the current board shape; portrait keeps zones above the magnets.
function projectMapPoint(point) {
  if (canvasLayout.portrait) {
    return {
      x: PORTRAIT_MAP_WIDTH / 2 + (point.x - MAP_WIDTH / 2) * 0.68,
      y: 210 + (point.y - 102) * (750 / 418)
    };
  }

  return { x: point.x, y: 145 + (point.y - 102) * (260 / 418) };
}

function getZoneRadius() {
  return canvasLayout.portrait ? ZONE_RADIUS : 40;
}

function getDotRadius() {
  return canvasLayout.portrait ? 7 : DOT_RADIUS;
}

// Draw a dry-erase map on warm whiteboard paper.
function drawMap(routeProgress = null) {
  lastRouteProgress = routeProgress;
  context.clearRect(0, 0, canvasLayout.width, canvasLayout.height);
  context.fillStyle = "#f5f0df";
  context.fillRect(0, 0, canvasLayout.width, canvasLayout.height);

  // A faint board grid gives the map texture without distracting from play.
  context.strokeStyle = "rgba(91, 103, 91, 0.08)";
  context.lineWidth = 1;
  for (let x = 30; x < canvasLayout.width; x += canvasLayout.portrait ? 40 : 60) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvasLayout.height);
    context.stroke();
  }
  for (let y = 20; y < canvasLayout.height; y += 60) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvasLayout.width, y);
    context.stroke();
  }

  // Two central walls leave three clear lanes for the magnets to travel through.
  for (const wall of WALLS) {
    drawMarkerWall(wall.map(([x, y]) => {
      const point = projectMapPoint({ x, y });
      return [point.x, point.y];
    }));
  }

  for (const zoneName of Object.keys(zones)) {
    drawZone(zoneName);
  }

  if (routeProgress !== null) {
    drawDots(routeProgress, phase === "reveal" || phase === "intermission");
  }

  if (phase === "reveal" || phase === "intermission") {
    drawAnswerMarks();
  }
}

// Give each wall a thick, slightly uneven marker outline.
function drawMarkerWall(points) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    const [x, y] = points[index];
    context.lineTo(x + (index % 2 ? 1.5 : -1), y + (index % 2 ? -1 : 1.5));
  }
  context.closePath();
  context.strokeStyle = "#56605b";
  context.lineWidth = 10;
  context.lineJoin = "round";
  context.lineCap = "round";
  context.stroke();
  context.strokeStyle = "rgba(255, 255, 255, 0.3)";
  context.lineWidth = 2;
  context.stroke();
}

// Build a hand-drawn ring from short line segments instead of a perfect circle.
function drawRoughCircle(x, y, radius, color, width, progress = 1, seed = 0) {
  const steps = 52;
  const visibleSteps = Math.max(1, Math.ceil(steps * progress));
  context.beginPath();
  for (let index = 0; index <= visibleSteps; index += 1) {
    const angle = (index / steps) * Math.PI * 2 - Math.PI / 2;
    const wobble = Math.sin(index * 2.17 + seed) * 1.7 + Math.cos(index * 0.71 + seed) * 1.1;
    const pointX = x + Math.cos(angle) * (radius + wobble);
    const pointY = y + Math.sin(angle) * (radius + wobble * 0.8);
    if (index === 0) {
      context.moveTo(pointX, pointY);
    } else {
      context.lineTo(pointX, pointY);
    }
  }
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke();
}

// Mark one zone like a coach's marker sketch.
function drawZone(zoneName) {
  const zone = projectMapPoint(zones[zoneName]);
  const radius = getZoneRadius();
  drawRoughCircle(zone.x, zone.y, radius, "#3e5b61", 4, 1, zone.x);
  context.fillStyle = "#233d43";
  context.font = `${canvasLayout.portrait ? 36 : 29}px 'Permanent Marker', system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(zoneName, zone.x, zone.y);
}

// Show the chosen zone's green circle, any wrong-answer X, and the points earned.
function drawAnswerMarks() {
  const target = projectMapPoint(zones[targetZone]);
  const zoneRadius = getZoneRadius();
  if (gameMode === "duel") {
    drawRoughCircle(target.x, target.y, zoneRadius + 12, "#25844d", 6, feedbackProgress, 8);
    const playerColors = ["#2678d4", "#e88428"];
    duelAnswers.forEach((answer, index) => {
      if (!answer.guess) {
        return;
      }
      const choice = projectMapPoint(zones[answer.guess]);
      drawRoughCircle(choice.x, choice.y, zoneRadius + 22 + index * 12, playerColors[index], 5, feedbackProgress, 20 + index);
    });
    return;
  }

  const isWrongGuess = answerGuess && answerGuess !== targetZone;
  const circleProgress = isWrongGuess ? Math.max(0, Math.min(1, (feedbackProgress - 0.23) / 0.37)) : feedbackProgress;
  if (circleProgress > 0) {
    drawRoughCircle(target.x, target.y, zoneRadius + 12, "#25844d", 6, circleProgress, 8);
  }

  if (isWrongGuess && feedbackProgress > 0) {
    const guessedZone = projectMapPoint(zones[answerGuess]);
    const length = (canvasLayout.portrait ? 34 : 27) * Math.min(1, feedbackProgress / 0.23);
    context.beginPath();
    context.moveTo(guessedZone.x - length, guessedZone.y - length);
    context.lineTo(guessedZone.x + length, guessedZone.y + length);
    context.moveTo(guessedZone.x + length, guessedZone.y - length);
    context.lineTo(guessedZone.x - length, guessedZone.y + length);
    context.strokeStyle = "#c93631";
    context.lineWidth = canvasLayout.portrait ? 9 : 7;
    context.lineCap = "round";
    context.stroke();
  }

  if (earnedPoints > 0) {
    const pop = Math.min(1, feedbackProgress * 3);
    const rise = feedbackProgress * 18;
    context.save();
    context.globalAlpha = Math.max(0, 1 - feedbackProgress * 0.28);
    context.translate(target.x, target.y + zoneRadius + 44 - rise);
    context.scale(0.7 + pop * 0.3, 0.7 + pop * 0.3);
    context.fillStyle = "#187540";
    context.font = "26px 'Permanent Marker', system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(`+${earnedPoints}`, 0, 0);
    context.restore();
  }
}

// Move every dot through shared, timed waypoints so the opening cluster spreads safely.
function getDotRouteSection(dot, progress) {
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const stageIndex = dot.routeStages.findIndex((stage, index) =>
    clampedProgress <= stage.endProgress || index === dot.routeStages.length - 1
  );
  const stage = dot.routeStages[stageIndex];
  const stageProgress = stage.endProgress === stage.startProgress
    ? 1
    : Math.min(1, Math.max(0, (clampedProgress - stage.startProgress) / (stage.endProgress - stage.startProgress)));
  const position = {
    x: stage.start.x + (stage.end.x - stage.start.x) * stageProgress,
    y: stage.start.y + (stage.end.y - stage.start.y) * stageProgress
  };
  const visiblePoints = [dot.routeStages[0].start];
  for (let index = 0; index < stageIndex; index += 1) {
    const waypoint = dot.routeStages[index].end;
    const previous = visiblePoints[visiblePoints.length - 1];
    if (waypoint.x !== previous.x || waypoint.y !== previous.y) {
      visiblePoints.push(waypoint);
    }
  }
  const previous = visiblePoints[visiblePoints.length - 1];
  if (position.x !== previous.x || position.y !== previous.y) {
    visiblePoints.push(position);
  }
  return {
    position,
    visiblePoints,
    direction: { x: stage.end.x - stage.start.x, y: stage.end.y - stage.start.y }
  };
}

// Find where a dot is on its route, including any late fake turn.
function getDotPosition(dot, progress) {
  return getDotRouteSection(dot, progress).position;
}

// Draw a marker arrowhead at the moving magnet's current route position.
function drawMarkerArrow(dot, position, direction) {
  const length = Math.hypot(direction.x, direction.y) || 1;
  const unitX = direction.x / length;
  const unitY = direction.y / length;
  const dotRadius = getDotRadius();
  const headX = position.x - unitX * (dotRadius + 1);
  const headY = position.y - unitY * (dotRadius + 1);
  const sideX = -unitY * (canvasLayout.portrait ? 11 : 9);
  const sideY = unitX * (canvasLayout.portrait ? 11 : 9);
  const markerColor = dot.isDecoy ? "#858b89" : "#d13a32";

  context.beginPath();
  context.moveTo(headX - unitX * 18 + sideX, headY - unitY * 18 + sideY);
  context.lineTo(headX, headY);
  context.lineTo(headX - unitX * 18 - sideX, headY - unitY * 18 - sideY);
  context.strokeStyle = markerColor;
  context.lineWidth = 6;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke();
  context.globalAlpha = 0.45;
  context.lineWidth = 1.5;
  context.stroke();
  context.globalAlpha = 1;
}

// Draw the route that has already been traveled, ending with an arrowhead.
function drawRouteTrail(dot, progress) {
  const pathSection = getDotRouteSection(dot, progress);
  const visiblePoints = pathSection.visiblePoints.map(projectMapPoint);

  if (visiblePoints.length > 1) {
    context.beginPath();
    context.moveTo(visiblePoints[0].x, visiblePoints[0].y);
    for (let index = 1; index < visiblePoints.length; index += 1) {
      context.lineTo(visiblePoints[index].x, visiblePoints[index].y);
    }
    context.strokeStyle = dot.isDecoy ? "#858b89" : "#d13a32";
    context.lineWidth = 8;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.setLineDash(dot.isDecoy ? [12, 8] : []);
    context.stroke();
    context.setLineDash([]);
  }

  const arrowPosition = visiblePoints[visiblePoints.length - 1] || projectMapPoint(dot.path[0]);
  const directionStart = projectMapPoint({ x: 0, y: 0 });
  const directionEnd = projectMapPoint(pathSection.direction);
  drawMarkerArrow(dot, arrowPosition, {
    x: directionEnd.x - directionStart.x,
    y: directionEnd.y - directionStart.y
  });
}

// Draw glossy magnets and their full colored paths during the replay.
function drawDots(routeProgress, showPaths = false) {
  const movingDots = dots.map((dot) => {
    const position = projectMapPoint(getDotPosition(dot, routeProgress));
    return { dot, position };
  });
  const isBlackout = phase === "guessing" && currentTrick === "Blackout"
    && routeProgress >= BLACKOUT_START_PROGRESS
    && routeProgress < blackoutEndProgress;

  if (showPaths) {
    for (const { dot } of movingDots) {
      drawRouteTrail(dot, routeProgress);
    }
  }

  for (const { position } of movingDots) {
    if (isBlackout) {
      continue;
    }

    context.save();
    context.shadowColor = "rgba(74, 20, 17, 0.38)";
    context.shadowBlur = 9;
    context.shadowOffsetX = 2;
    context.shadowOffsetY = 4;
    const magnet = context.createRadialGradient(
      position.x - 3,
      position.y - 4,
      1,
      position.x,
      position.y,
      getDotRadius() + 2
    );
    magnet.addColorStop(0, "#ffaaa0");
    magnet.addColorStop(0.35, "#ef554c");
    magnet.addColorStop(1, "#aa201e");
    context.beginPath();
    context.arc(position.x, position.y, getDotRadius(), 0, Math.PI * 2);
    context.fillStyle = magnet;
    context.fill();
    context.shadowColor = "transparent";
    context.lineWidth = 1.5;
    context.strokeStyle = "#831b1a";
    context.stroke();

    context.beginPath();
    context.arc(position.x - 2.5, position.y - 3, 2.3, 0, Math.PI * 2);
    context.fillStyle = "rgba(255, 242, 228, 0.78)";
    context.fill();
    context.restore();
  }
}

// Pick destinations first, but make every magnet leave from one mixed center cluster.
function createTeam() {
  const settings = getRoundSettings();
  const zoneNames = Object.keys(zones);
  targetZone = chooseRandom(zoneNames);

  const otherZones = zoneNames.filter((zoneName) => zoneName !== targetZone);
  let destinations;
  let turnType = "none";
  currentTrick = phase === "start"
    ? ""
    : gameMode === "solo" ? getSoloTrick() : getDuelTrick(settings);
  blackoutEndProgress = currentTrick === "Blackout"
    ? BLACKOUT_START_PROGRESS + OBSERVED_DISTANCE * BLACKOUT_MS / getMovementDuration(settings)
    : 0;

  if (currentTrick === "Late Turn") {
    turnType = "attackers";
  } else if (currentTrick === "Decoy Turn") {
    turnType = "decoys";
  } else if (currentTrick === "Split") {
    turnType = "split";
  }

  if (settings.targetCount) {
    const decoyCounts = [...settings.decoyCounts];
    if (decoyCounts.length > 1 && decoyCounts[0] !== decoyCounts[1]) {
      // Randomly choose which decoy zone gets the larger group in rounds 4-5.
      if (Math.random() < 0.5) {
        decoyCounts.reverse();
      }
    }

    destinations = [
      ...Array.from({ length: settings.targetCount }, () => ({ zoneName: targetZone, isDecoy: false })),
      ...otherZones.flatMap((zoneName, index) =>
        Array.from({ length: decoyCounts[index] }, () => ({ zoneName, isDecoy: true }))
      )
    ];

  } else {
    // Keep the original one-decoy-zone setup for rounds 1-3.
    const decoyZone = chooseRandom(otherZones);
    const decoyCount = chooseRandom(settings.decoys);
    destinations = Array.from({ length: settings.dotCount }, (_, index) => ({
      zoneName: index < decoyCount ? decoyZone : targetZone,
      isDecoy: index < decoyCount
    }));
  }

  const decoyZones = otherZones.filter((zoneName) =>
    destinations.some((destination) => destination.isDecoy && destination.zoneName === zoneName)
  );
  let fakeZone = "";
  if (turnType === "attackers") {
    fakeZone = chooseRandom(otherZones);
  } else if (turnType === "decoys") {
    // Two decoy groups share one decoy lane; a single group uses the unused lane first.
    fakeZone = decoyZones.length > 1
      ? chooseRandom(decoyZones)
      : zoneNames.find((zoneName) => zoneName !== targetZone && !decoyZones.includes(zoneName));
  } else if (turnType === "split") {
    fakeZone = chooseRandom(decoyZones);
  }
  currentFakeZone = fakeZone;

  for (const destination of destinations) {
    destination.startLane = destination.zoneName;
    if (turnType === "attackers" && !destination.isDecoy) {
      destination.startLane = fakeZone;
    } else if (turnType === "decoys" && destination.isDecoy) {
      destination.startLane = fakeZone;
    } else if (turnType === "split" && !destination.isDecoy) {
      destination.startLane = fakeZone;
    } else if (turnType === "split" && destination.zoneName === fakeZone) {
      destination.startLane = targetZone;
    }
  }

  // The cluster's slots are ordered only to keep the early spread collision-free.
  // They are close enough to the center that all still read as the center lane at 10%.
  destinations.sort((first, second) => zones[first.startLane].x - zones[second.startLane].x
    || zones[first.zoneName].x - zones[second.zoneName].x);
  const startLaneSizes = {};
  const destinationSizes = {};
  for (const { zoneName } of destinations) {
    destinationSizes[zoneName] = (destinationSizes[zoneName] || 0) + 1;
  }
  for (const { startLane } of destinations) {
    startLaneSizes[startLane] = (startLaneSizes[startLane] || 0) + 1;
  }

  const startLanePositions = {};
  const destinationPositions = {};
  const movementMs = getMovementDuration(settings);
  const minimumPostTurnMs = settings.minimumPostTurnTravelMs || SOLO_POST_TURN_MS;
  let turnAfterMs = movementMs - minimumPostTurnMs;
  if (turnType === "split") {
    turnAfterMs = Math.min(turnAfterMs, movementMs * 0.5);
  }
  if (gameMode === "solo" && currentRound >= 6) {
    const profile = getSoloCallProfile();
    const averageEarlyCall = getAverageEarlyCallTime(profile);
    if (profile.style === "early" && averageEarlyCall !== null) {
      // Move the turn beyond the player's usual early call, but preserve visible travel afterward.
      turnAfterMs = Math.min(
        movementMs - minimumPostTurnMs,
        Math.max(movementMs * SOLO_BASE_LATE_TURN_FRACTION, averageEarlyCall + SOLO_TURN_AFTER_CALL_MS)
      );
    }
  }
  const turnProgress = turnType !== "none" ? OBSERVED_DISTANCE * turnAfterMs / movementMs : 0;

  dots = destinations.map((destination, index) => {
    const { zoneName, isDecoy } = destination;
    const startLane = destination.startLane;
    const startPosition = startLanePositions[startLane] || 0;
    startLanePositions[startLane] = startPosition + 1;
    const destinationPosition = destinationPositions[zoneName] || 0;
    destinationPositions[zoneName] = destinationPosition + 1;
    const startOffset = (startPosition - (startLaneSizes[startLane] - 1) / 2) * LANE_DOT_SPACING;
    const endOffset = (destinationPosition - (destinationSizes[zoneName] - 1) / 2) * ZONE_DOT_SPACING;
    const start = { x: 450 + (index - (destinations.length - 1) / 2) * 22, y: 500 };
    const startLaneX = LANE_CENTERS[startLane] + startOffset;
    const endLaneX = LANE_CENTERS[zoneName] + endOffset;
    const end = { x: zones[zoneName].x + endOffset, y: zones[zoneName].y + 30 };
    const laneEntry = { x: startLaneX, y: 430 };
    const laneExit = { x: startLaneX, y: 245 };
    const laneApproach = { x: startLaneX, y: 230 };
    const routeToLane = [start, { x: start.x, y: 430 }, laneEntry, laneExit];
    const dot = {
      startX: start.x,
      startY: start.y,
      endX: end.x,
      endY: end.y,
      isDecoy,
      trick: currentTrick
    };

    const shouldTurn = (turnType === "attackers" && !isDecoy)
      || (turnType === "decoys" && isDecoy && zoneName !== fakeZone)
      || turnType === "split" && (isDecoy ? zoneName === fakeZone : true);
    if (shouldTurn) {
      const fakeAim = turnType === "split"
        ? { x: startLaneX, y: isDecoy ? 248 : 170 }
        : laneApproach;
      const targetApproach = turnType === "split"
        ? { x: endLaneX, y: isDecoy ? 248 : 170 }
        : { x: endLaneX, y: 230 };
      dot.preTurnPath = [...routeToLane, fakeAim];
      dot.postTurnPath = [fakeAim, targetApproach, end];
      const splitTurnAfterMs = isDecoy
        ? movementMs - minimumPostTurnMs
        : Math.min(movementMs * 0.68, movementMs - minimumPostTurnMs);
      dot.turnProgress = turnType === "split"
        ? OBSERVED_DISTANCE * splitTurnAfterMs / movementMs
        : turnProgress;
      dot.path = dot.preTurnPath.concat(dot.postTurnPath.slice(1));
      const laneClimbEnd = Math.min(LANE_CLIMB_END, dot.turnProgress - 0.05);
      const crossingEnd = dot.turnProgress + (1 - dot.turnProgress) * TURN_CROSS_FRACTION;
      dot.routeStages = [
        { start, end: { x: start.x, y: 430 }, startProgress: 0, endProgress: CLUSTER_LIFT_END },
        { start: { x: start.x, y: 430 }, end: laneEntry, startProgress: CLUSTER_LIFT_END, endProgress: LANE_SPREAD_END },
        { start: laneEntry, end: laneExit, startProgress: LANE_SPREAD_END, endProgress: laneClimbEnd },
        { start: laneExit, end: fakeAim, startProgress: laneClimbEnd, endProgress: dot.turnProgress },
        { start: fakeAim, end: targetApproach, startProgress: dot.turnProgress, endProgress: crossingEnd },
        { start: targetApproach, end, startProgress: crossingEnd, endProgress: 1 }
      ];
    } else {
      dot.path = [...routeToLane, end];
      dot.routeStages = [
        { start, end: { x: start.x, y: 430 }, startProgress: 0, endProgress: CLUSTER_LIFT_END },
        { start: { x: start.x, y: 430 }, end: laneEntry, startProgress: CLUSTER_LIFT_END, endProgress: LANE_SPREAD_END },
        { start: laneEntry, end: laneExit, startProgress: LANE_SPREAD_END, endProgress: LANE_CLIMB_END },
        { start: laneExit, end, startProgress: LANE_CLIMB_END, endProgress: 1 }
      ];
    }

    return dot;
  });
}

function getStreakMultiplier(streak) {
  return STREAK_MULTIPLIERS[Math.min(streak, STREAK_MULTIPLIERS.length - 1)];
}

// Let the call value drop smoothly through movement, then to zero after the magnets vanish.
function getCallValue(now) {
  if (roundMovementMs <= 0) {
    return CALL_START_POINTS;
  }

  const elapsed = Math.max(0, now - roundStartedAt);
  if (elapsed <= roundMovementMs) {
    const movementProgress = elapsed / roundMovementMs;
    return Math.round(CALL_START_POINTS - (CALL_START_POINTS - CALL_POINTS_AT_VANISH) * movementProgress);
  }

  const afterVanish = Math.min(1, (elapsed - roundMovementMs) / POST_VANISH_CALL_MS);
  return Math.round(CALL_POINTS_AT_VANISH * (1 - afterVanish));
}

function updateStreakDisplay() {
  soloStreakDisplay.hidden = gameMode !== "solo";
  duelStreakDisplay.hidden = gameMode !== "duel";
  soloStreakLabel.textContent = `${soloStreak} · x${getStreakMultiplier(soloStreak)}`;
  playerOneStreakLabel.textContent = `${duelStreaks[0]} · x${getStreakMultiplier(duelStreaks[0])}`;
  playerTwoStreakLabel.textContent = `${duelStreaks[1]} · x${getStreakMultiplier(duelStreaks[1])}`;
}

function updateCallDisplay(now) {
  const value = phase === "solo-freeze" || phase === "reveal" || phase === "intermission"
    ? roundCallValue
    : getCallValue(now);
  displayedCallValue = value;
  callPoints.textContent = String(value);

  const remaining = Math.max(0, answerDeadline - now);
  const callWindow = roundMovementMs + POST_VANISH_CALL_MS;
  timerFill.style.transform = `scaleX(${callWindow ? remaining / callWindow : 1})`;
  timerTrack.setAttribute("aria-valuemax", String(callWindow));
  timerTrack.setAttribute("aria-valuenow", String(Math.ceil(remaining)));
}

// Update the visible score and round label together.
function updateScoreboard() {
  roundLabel.textContent = `Round ${currentRound} of ${getMatchRoundCount()}`;
  scoreLabel.textContent = score;
  soloScore.hidden = gameMode !== "solo";
  playerOneScore.hidden = gameMode !== "duel";
  playerTwoScore.hidden = gameMode !== "duel";
  playerOneScoreLabel.textContent = duelScores[0].toLocaleString();
  playerTwoScoreLabel.textContent = duelScores[1].toLocaleString();
  updateStreakDisplay();
}

// Let each touch player lock one answer independently during the shared guess window.
function updateTouchControls() {
  const isTouchScreen = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  duelTouchControls.hidden = !isTouchScreen || gameMode !== "duel" || phase !== "guessing";
  duelTouchButtons.forEach((button) => {
    const playerIndex = Number(button.dataset.player);
    button.disabled = phase !== "guessing" || duelAnswers[playerIndex]?.locked === true;
  });
}

// Create the audio engine only after a click or key-driven game action.
function prepareAudio() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!audioContext && AudioContextType) {
    audioContext = new AudioContextType();
  }
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume();
  }
}

// Make a short, soft tone with an oscillator and a quick volume envelope.
function playTone(frequency, duration = 0.12, type = "sine") {
  if (soundMuted || !audioContext) {
    return;
  }

  const startedAt = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startedAt);
  volume.gain.setValueAtTime(0.0001, startedAt);
  volume.gain.exponentialRampToValueAtTime(0.055, startedAt + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, startedAt + duration);
  oscillator.connect(volume);
  volume.connect(audioContext.destination);
  oscillator.start(startedAt);
  oscillator.stop(startedAt + duration + 0.02);
}

// Use a small pitch pattern for the result of each guess.
function playResultSound(result) {
  if (result === "correct") {
    playTone(740, 0.15);
    window.setTimeout(() => playTone(990, 0.2), 90);
  } else {
    playTone(result === "timeout" ? 260 : 190, 0.24, "triangle");
  }
}

function playStreakSound(multiplier) {
  const notes = multiplier >= 2 ? [660, 820, 1010, 1250] : [660, 850, 1050];
  notes.forEach((frequency, index) => {
    window.setTimeout(() => playTone(frequency, 0.16), index * 75);
  });
}

function shakeBoard() {
  boardFrame.classList.remove("wrong-call-shake");
  void boardFrame.offsetWidth;
  boardFrame.classList.add("wrong-call-shake");
}

function celebrateStreak() {
  boardFrame.classList.remove("streak-celebration");
  void boardFrame.offsetWidth;
  boardFrame.classList.add("streak-celebration");
}

// Keep the mute button's text and screen-reader state in sync.
function updateMuteButton() {
  muteButton.setAttribute("aria-label", soundMuted ? "Turn sound on" : "Turn sound off");
  muteButton.title = soundMuted ? "Sound off" : "Sound on";
  muteButton.classList.toggle("is-muted", soundMuted);
  muteButton.setAttribute("aria-pressed", String(soundMuted));
}

// Count down before the first round, then start the normal movement timer.
function startCountdown() {
  phase = "countdown";
  gameMessage.classList.remove("scouting-message");
  armInactivityTimer();
  countdownOverlay.hidden = false;
  gameMessage.textContent = "Get ready...";
  let startedAt = null;
  let lastNumber = 0;

  function updateCountdown(timestamp) {
    if (phase !== "countdown") {
      return;
    }
    if (startedAt === null) {
      startedAt = timestamp;
    }

    const elapsed = timestamp - startedAt;
    if (elapsed >= COUNTDOWN_MS) {
      countdownOverlay.hidden = true;
      playTone(1040, 0.14);
      startRound();
      return;
    }

    const number = 3 - Math.floor(elapsed / 1000);
    if (number !== lastNumber) {
      lastNumber = number;
      countdownNumber.textContent = number;
      countdownNumber.classList.remove("count-pop");
      void countdownNumber.offsetWidth;
      countdownNumber.classList.add("count-pop");
      playTone(590 + number * 90, 0.11);
    }
    countdownFrame = requestAnimationFrame(updateCountdown);
  }

  countdownFrame = requestAnimationFrame(updateCountdown);
}

// Start movement and the scoring clock together; the magnets vanish at the end of movement.
function startRound() {
  clearTimeout(inactivityTimer);
  inactivityTimer = 0;
  gameMessage.classList.remove("scouting-message");
  clearTimeout(soloFreezeTimer);
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  boardFrame.classList.remove("round-transition");
  countdownOverlay.hidden = true;
  phase = "guessing";
  answerGuess = "";
  earnedPoints = 0;
  feedbackProgress = 1;
  roundCallValue = CALL_START_POINTS;
  duelAnswers = [
    { guess: "", answeredAt: null, locked: false, correct: false, points: 0, callValue: 0, multiplier: 1 },
    { guess: "", answeredAt: null, locked: false, correct: false, points: 0, callValue: 0, multiplier: 1 }
  ];
  callMeter.hidden = false;
  timerTrack.hidden = false;
  timerFill.style.transform = "scaleX(1)";
  updateScoreboard();
  keyboardHint.textContent = gameMode === "duel"
    ? "Player 1 (blue): A/S/D · Player 2 (orange): J/K/L — zones A/B/C"
    : "Click a zone or press A, B, or C to answer.";
  updateTouchControls();
  gameMessage.textContent = "Call a zone while the magnets move!";
  const teachingSoloRound = gameMode === "solo" && currentRound === 1;
  soloRoundHint.hidden = !teachingSoloRound;
  soloRoundHint.textContent = teachingSoloRound ? "Watch where most magnets go" : "";
  gameMessage.hidden = teachingSoloRound;
  createTeam();

  const settings = getRoundSettings();
  roundMovementMs = getMovementDuration(settings);
  roundStartedAt = performance.now();
  answerDeadline = roundStartedAt + roundMovementMs + POST_VANISH_CALL_MS;
  lastTensionAt = roundStartedAt - TENSION_TICK_MS;
  lastRouteProgress = 0;
  drawMap(0);
  updateCallDisplay(roundStartedAt);

  function animateRound(timestamp) {
    if (phase !== "guessing") {
      return;
    }

    const elapsed = Math.max(0, timestamp - roundStartedAt);
    if (teachingSoloRound && elapsed >= 850
      && soloRoundHint.textContent !== "Call it now! Early = more points") {
      soloRoundHint.textContent = "Call it now! Early = more points";
    }
    if (elapsed < roundMovementMs) {
      const movementProgress = elapsed / roundMovementMs;
      drawMap(movementProgress * OBSERVED_DISTANCE);
    } else {
      // Keep the map clear during the short final calling window.
      drawMap(null);
    }

    updateCallDisplay(timestamp);
    if (timestamp - lastTensionAt >= TENSION_TICK_MS) {
      lastTensionAt = timestamp;
      const tension = Math.min(1, elapsed / (roundMovementMs + POST_VANISH_CALL_MS));
      playTone(360 + tension * 520, 0.07, "triangle");
    }

    if (timestamp >= answerDeadline) {
      if (gameMode === "duel") {
        finishDuelRound(timestamp);
      } else {
        answerRound("", timestamp);
      }
      return;
    }

    animationFrame = requestAnimationFrame(animateRound);
  }

  animationFrame = requestAnimationFrame(animateRound);
}

// Store one player's first choice without showing it to the other player.
function submitDuelAnswer(playerIndex, guess) {
  if (phase !== "guessing" || duelAnswers[playerIndex].locked) {
    return;
  }

  const now = performance.now();
  if (now >= answerDeadline) {
    finishDuelRound(now);
    return;
  }

  duelAnswers[playerIndex] = {
    guess,
    answeredAt: now,
    locked: true,
    correct: false,
    points: 0,
    callValue: displayedCallValue,
    multiplier: 1
  };
  gameMessage.textContent = "Locked in";
  updateTouchControls();

  if (duelAnswers.every((answer) => answer.locked)) {
    finishDuelRound(now);
  }
}

// Reveal and score both choices together, including a timeout for either player.
function finishDuelRound(now) {
  if (phase !== "guessing") {
    return;
  }

  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  phase = "reveal";
  updateTouchControls();
  feedbackProgress = 0;
  timerTrack.hidden = true;
  roundCallValue = now >= answerDeadline ? 0 : displayedCallValue;

  duelAnswers.forEach((answer, index) => {
    if (!answer.locked) {
      answer.guess = "";
      answer.answeredAt = answerDeadline;
      answer.callValue = 0;
    }
    answer.correct = answer.guess === targetZone;
    if (answer.correct) {
      answer.multiplier = getStreakMultiplier(duelStreaks[index]);
      answer.points = Math.round(answer.callValue * answer.multiplier);
      duelScores[index] += answer.points;
      duelStreaks[index] += 1;
    } else if (answer.guess) {
      answer.multiplier = 1;
      answer.points = -Math.min(duelScores[index], WRONG_CALL_PENALTY);
      duelScores[index] += answer.points;
      duelStreaks[index] = 0;
    } else {
      answer.multiplier = 1;
      answer.points = 0;
      duelStreaks[index] = 0;
    }
    duelRoundResults[index].push(answer.correct);
  });
  updateScoreboard();

  const answerSummary = duelAnswers.map((answer, index) =>
    `P${index + 1} ${answer.guess || "—"} ${answer.points > 0 ? "+" : ""}${answer.points}${answer.correct && answer.multiplier > 1 ? ` x${answer.multiplier}` : ""}`
  ).join(" · ");
  gameMessage.textContent = `${answerSummary} · Target ${targetZone}`;
  if (duelAnswers.some((answer) => answer.guess && !answer.correct)) {
    shakeBoard();
  }
  if (duelAnswers.some((answer) => answer.correct && answer.multiplier > 1)) {
    celebrateStreak();
  }
  duelAnswers.forEach((answer) => {
    playResultSound(answer.guess ? answer.correct ? "correct" : "wrong" : "timeout");
  });
  startReplay(REPLAY_TIME);
}

function getSoloWrongMessage(guess, pointsEarned) {
  const penalty = pointsEarned ? ` (−${Math.abs(pointsEarned)})` : " (no points lost)";
  if (currentTrick === "Late Turn" && currentFakeZone) {
    return guess === currentFakeZone
      ? `Baited! They faked ${currentFakeZone}, then attacked ${targetZone}.${penalty}`
      : `Wrong. They turned from ${currentFakeZone} to ${targetZone}.${penalty}`;
  }
  if (currentTrick === "Decoy Turn" && currentFakeZone) {
    return guess === currentFakeZone
      ? `Baited! Decoys first went to ${currentFakeZone}; most went to ${targetZone}.${penalty}`
      : `Decoys split after ${currentFakeZone}; most went to ${targetZone}.${penalty}`;
  }
  if (currentTrick === "Split") {
    return `Split paths crossed; most magnets went to ${targetZone}.${penalty}`;
  }
  if (currentTrick === "Blackout") {
    return `After the blackout, most magnets went to ${targetZone}.${penalty}`;
  }
  return `Straight play: most magnets went to ${targetZone}.${penalty}`;
}

// Resolve a Solo call once; a real call pauses briefly before the fast answer reveal.
function answerRound(guess, answeredAt = performance.now()) {
  if (phase !== "guessing" || gameMode !== "solo") {
    return;
  }

  if (answeredAt >= answerDeadline) {
    guess = "";
  }

  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  phase = guess ? "solo-freeze" : "reveal";
  updateTouchControls();
  soloRoundHint.hidden = true;
  gameMessage.hidden = false;
  answerGuess = guess;
  feedbackProgress = 0;
  timerTrack.hidden = true;
  roundCallValue = guess ? displayedCallValue : 0;

  const wasCorrect = guess !== "" && guess === targetZone;
  const answerTimeMs = guess === ""
    ? null
    : Math.max(0, answeredAt - roundStartedAt);
  roundResults.push(wasCorrect);
  if (guess !== "") {
    answerTimes.push(answerTimeMs);
  }
  soloRoundRecords.push({
    round: currentRound,
    trick: currentTrick,
    correct: wasCorrect,
    answerTimeMs,
    callTimeMs: answerTimeMs,
    movementMs: roundMovementMs,
    callStyle: !guess ? "no-call" : answerTimeMs < roundMovementMs ? "early" : "after-vanish",
    targetZone,
    callWindowMs: roundMovementMs + POST_VANISH_CALL_MS
  });

  let pointsEarned = 0;
  let multiplier = 1;
  if (wasCorrect) {
    multiplier = getStreakMultiplier(soloStreak);
    pointsEarned = Math.round(roundCallValue * multiplier);
    score += pointsEarned;
    correctCount += 1;
    soloStreak += 1;
  } else if (guess) {
    const penalty = Math.min(score, WRONG_CALL_PENALTY);
    pointsEarned = -penalty;
    score -= penalty;
    soloStreak = 0;
  } else {
    soloStreak = 0;
  }
  if (guess) {
    soloSpeedMultiplier = Math.min(
      SOLO_MAX_SPEED,
      Math.max(SOLO_MIN_SPEED, soloSpeedMultiplier + (wasCorrect ? -SOLO_SPEED_STEP : SOLO_SPEED_STEP))
    );
  }
  lastSoloMultiplier = multiplier;
  earnedPoints = pointsEarned;

  let resultMessage;
  if (!guess) {
    resultMessage = `No call · Zone ${targetZone}`;
  } else if (wasCorrect) {
    resultMessage = `Correct! +${pointsEarned}${multiplier > 1 ? ` x${multiplier}` : ""} · Zone ${targetZone}`;
  } else {
    resultMessage = getSoloWrongMessage(guess, pointsEarned);
  }

  const beginReveal = () => {
    gameMessage.textContent = resultMessage;
    updateScoreboard();
    if (guess && !wasCorrect) {
      shakeBoard();
    }
    if (wasCorrect && multiplier > 1) {
      celebrateStreak();
    }
    playResultSound(!guess ? "timeout" : wasCorrect ? "correct" : "wrong");
    if (wasCorrect && multiplier > 1) {
      playStreakSound(multiplier);
    }
    startReplay(SOLO_FAST_REPLAY_MS);
  };

  if (guess) {
    gameMessage.textContent = "Call locked — finishing the play...";
    soloFreezeTimer = window.setTimeout(beginReveal, SOLO_CALL_FREEZE_MS);
  } else {
    beginReveal();
  }
}

// Replay the same movement, then move on after a short result hold.
function startReplay(replayTime = REPLAY_TIME) {
  clearTimeout(soloFreezeTimer);
  soloFreezeTimer = 0;
  phase = "reveal";
  callMeter.hidden = false;
  updateTouchControls();
  updateCallDisplay(performance.now());
  const startedAt = performance.now();
  function replay(timestamp) {
    const progress = Math.min((timestamp - startedAt) / replayTime, 1);
    feedbackProgress = progress;
    drawMap(progress);

    if (progress < 1) {
      animationFrame = requestAnimationFrame(replay);
    } else {
      phase = "intermission";
      feedbackProgress = 1;
      drawMap(1);
      if (gameMode === "solo" && currentRound === 5) {
        gameMessage.classList.add("scouting-message");
        callMeter.hidden = true;
        gameMessage.textContent = `The rival coach has scouted you. ${getScoutingFinding(soloRoundRecords.slice(0, 5))}`;
      }
      nextRoundTimer = window.setTimeout(() => {
        boardFrame.classList.add("round-transition");
        nextRoundTimer = window.setTimeout(advanceGame, TRANSITION_MS);
      }, RESULT_HOLD_MS);
    }
  }

  animationFrame = requestAnimationFrame(replay);
}

// Move to the next round after the reveal, or show the selected mode's final results.
function advanceGame() {
  if (currentRound === getMatchRoundCount()) {
    phase = "finished";
    boardFrame.classList.remove("round-transition");
    gameScreen.hidden = true;
    resultsScreen.hidden = false;
    if (gameMode === "duel") {
      soloResultsContent.hidden = true;
      duelResultsContent.hidden = false;
      playerOneFinalScore.textContent = duelScores[0].toLocaleString();
      playerTwoFinalScore.textContent = duelScores[1].toLocaleString();
      duelWinner.textContent = duelScores[0] === duelScores[1]
        ? "It's a tie!"
        : duelScores[0] > duelScores[1]
          ? "Player 1 wins!"
          : "Player 2 wins!";
      showRoundMarks(playerOneRoundMarks, duelRoundResults[0]);
      showRoundMarks(playerTwoRoundMarks, duelRoundResults[1]);
      armInactivityTimer();
      rematchButton.focus();
      return;
    }

    soloResultsContent.hidden = false;
    duelResultsContent.hidden = true;
    finalScore.textContent = score.toLocaleString();
    finalCorrect.textContent = `${correctCount} out of ${TOTAL_ROUNDS} correct`;
    finalTitle.textContent = correctCount <= 3
      ? "Baited"
      : correctCount <= 5
        ? "Rookie Caller"
        : correctCount <= 7
          ? "Playmaker"
          : "Mastermind";
    averageAnswerTime.textContent = answerTimes.length
      ? `Average answer time: ${(answerTimes.reduce((total, time) => total + time, 0) / answerTimes.length / 1000).toFixed(1)} seconds`
      : "Average answer time: —";
    updateScoutingReport();
    showRoundMarks(roundMarks, roundResults);
    enterInitialsButton.hidden = score <= 0 || getLeaderboardPosition(score) >= LEADERBOARD_LIMIT;
    armInactivityTimer();
    playAgainButton.focus();
    return;
  }

  currentRound += 1;
  startRound();
}

// Build one correct/incorrect mark for each round in the selected mode.
function showRoundMarks(list, results) {
  list.replaceChildren();
  results.forEach((wasCorrect, index) => {
    const mark = document.createElement("li");
    mark.className = wasCorrect ? "round-mark correct" : "round-mark incorrect";
    mark.textContent = wasCorrect ? "✓" : "×";
    mark.setAttribute("aria-label", `Round ${index + 1} of ${results.length}: ${wasCorrect ? "correct" : "incorrect"}`);
    list.append(mark);
  });
}

// Summarize only this Solo game's actual reads with transparent counts and averages.
function updateScoutingReport() {
  const profile = getSoloCallProfile();
  const trickStats = SOLO_TRICK_TYPES.map((trick) => {
    const records = soloRoundRecords.filter((record) => record.trick === trick);
    const correct = records.filter((record) => record.correct).length;
    // For ranking only, a timeout is slower than any answer; it is not an answer time.
    const averageTime = records.length
      ? records.reduce((total, record) => total + (record.answerTimeMs ?? record.callWindowMs), 0) / records.length
      : Number.POSITIVE_INFINITY;
    return { trick, records, correct, accuracy: records.length ? correct / records.length : 0, averageTime };
  }).filter((stat) => stat.records.length > 0);

  const bestRead = [...trickStats].sort((first, second) =>
    second.accuracy - first.accuracy || first.averageTime - second.averageTime
  )[0];
  const biggestWeakness = [...trickStats].sort((first, second) =>
    first.accuracy - second.accuracy || second.averageTime - first.averageTime
  )[0];
  const zoneStats = Object.keys(zones).map((zoneName) => {
    const records = soloRoundRecords.filter((record) => record.targetZone === zoneName && record.answerTimeMs !== null);
    const averageTime = records.length
      ? records.reduce((total, record) => total + record.answerTimeMs, 0) / records.length
      : Number.NEGATIVE_INFINITY;
    return { zoneName, records, averageTime };
  }).filter((stat) => stat.records.length > 0);
  const slowestZone = [...zoneStats].sort((first, second) => second.averageTime - first.averageTime)[0];

  if (profile.style === "no-calls") {
    scoutingCallingStyle.textContent = `Calling style: No calls (${profile.missedCalls} missed)`;
  } else {
    const styleName = profile.style === "early" ? "Early" : profile.style === "waiting" ? "Waits" : "Mixed";
    scoutingCallingStyle.textContent = `Calling style: ${styleName} (${profile.earlyCalls.length} early, ${profile.waitingCalls.length} after vanish, ${profile.missedCalls} missed)`;
  }
  scoutingBestRead.textContent = bestRead && bestRead.correct > 0
    ? `Best read: ${bestRead.trick} (${bestRead.correct}/${bestRead.records.length} correct)`
    : "Best read: No correct reads";
  scoutingWeakness.textContent = biggestWeakness
    ? biggestWeakness.correct < biggestWeakness.records.length
      ? `Biggest weakness: ${biggestWeakness.trick} (${biggestWeakness.records.length - biggestWeakness.correct} missed)`
      : `Biggest weakness: ${biggestWeakness.trick} (slowest read; no misses)`
    : "Biggest weakness: No results";
  scoutingSlowestZone.textContent = slowestZone
    ? `Slowest zone: ${slowestZone.zoneName} (${(slowestZone.averageTime / 1000).toFixed(1)}s average)`
    : "Slowest zone: No answers";
  if (profile.style === "no-calls") {
    scoutingTip.textContent = "Tip: call during movement to keep more points available.";
  } else if (profile.style === "early") {
    scoutingTip.textContent = "Tip: wait for a route to turn before calling.";
  } else if (profile.style === "waiting") {
    scoutingTip.textContent = "Tip: call while a route is clear; points fall after the vanish.";
  } else if (biggestWeakness && biggestWeakness.correct < biggestWeakness.records.length) {
    scoutingTip.textContent = `Tip: take an extra look at ${biggestWeakness.trick} routes.`;
  } else {
    scoutingTip.textContent = `Tip: trust the read that went best${bestRead ? `: ${bestRead.trick}` : ""}.`;
  }
}

// Give one factual snapshot of the first five calls before the rival adapts.
function getScoutingFinding(records) {
  const profile = getSoloCallProfile(records);
  if (profile.style === "no-calls") {
    return "You let every one of the first five call windows expire.";
  }
  if (profile.style === "early") {
    return `You made ${profile.earlyCalls.length} early calls, more than your after-vanish calls and missed calls.`;
  }
  if (profile.style === "waiting") {
    return `You waited past the vanish or skipped the call in ${profile.delayedCalls} of ${records.length} rounds.`;
  }
  return `Your timing was split: ${profile.earlyCalls.length} early, ${profile.waitingCalls.length} after vanish, ${profile.missedCalls} missed.`;
}

// Read valid scores when possible; a storage error simply starts an in-memory board.
function readLeaderboard() {
  try {
    const savedEntries = JSON.parse(window.localStorage.getItem(LEADERBOARD_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedEntries)) {
      return [];
    }
    return savedEntries
      .filter((entry) => entry && /^[A-Z]{3}$/.test(entry.initials)
        && Number.isFinite(Number(entry.score)) && Number(entry.score) >= 0)
      .map((entry, index) => ({
        id: typeof entry.id === "string" ? entry.id : `saved-${index}-${entry.initials}`,
        initials: entry.initials,
        score: Math.floor(Number(entry.score))
      }))
      .sort((first, second) => second.score - first.score)
      .slice(0, LEADERBOARD_LIMIT);
  } catch (error) {
    return [];
  }
}

// Save the in-memory scores when browser storage is available.
function writeLeaderboard() {
  try {
    window.localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(leaderboardEntries));
  } catch (error) {
    // Keep the scores in memory so the current game still works without storage.
  }
}

// Return the rank where a new score would be inserted, placing older ties first.
function getLeaderboardPosition(newScore) {
  const firstLowerScore = leaderboardEntries.findIndex((entry) => entry.score < newScore);
  return firstLowerScore === -1 ? leaderboardEntries.length : firstLowerScore;
}

// Rebuild the score list using text nodes so stored initials are never treated as markup.
function renderLeaderboard() {
  leaderboardList.replaceChildren();
  leaderboardEntries.forEach((entry, index) => {
    const row = document.createElement("li");
    const rank = document.createElement("span");
    const initials = document.createElement("span");
    const points = document.createElement("span");
    row.className = "leaderboard-row";
    if (entry.id === highlightedEntryId) {
      row.classList.add("new-entry");
    }
    rank.className = "leaderboard-rank";
    initials.className = "leaderboard-initials";
    points.className = "leaderboard-points";
    rank.textContent = `${index + 1}.`;
    initials.textContent = entry.initials;
    points.textContent = entry.score.toLocaleString();
    row.append(rank, initials, points);
    leaderboardList.append(row);
  });
  leaderboardEmpty.hidden = leaderboardEntries.length > 0;
}

// Show the current initials and enable saving only after all three letters are chosen.
function updateInitialsPreview() {
  initialsPreview.textContent = enteredInitials.padEnd(3, "_").split("").join(" ");
  initialsPreview.setAttribute("aria-label", enteredInitials || "No initials entered");
  initialsSaveButton.disabled = enteredInitials.length !== 3;
}

function addInitial(letter) {
  if (phase !== "name-entry" || enteredInitials.length >= 3 || !/^[A-Z]$/.test(letter)) {
    return;
  }
  enteredInitials += letter;
  updateInitialsPreview();
}

function deleteInitial() {
  if (phase === "name-entry") {
    enteredInitials = enteredInitials.slice(0, -1);
    updateInitialsPreview();
  }
}

// Add alphabet buttons so initials can be entered without a physical keyboard.
function createInitialButtons() {
  for (let code = 65; code <= 90; code += 1) {
    const letter = String.fromCharCode(code);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "initial-letter-button";
    button.textContent = letter;
    button.setAttribute("aria-label", `Add ${letter}`);
    button.addEventListener("click", () => addInitial(letter));
    initialsButtons.append(button);
  }
}

// Enter three initials and insert the score into the saved top ten.
function saveHighScore() {
  if (phase !== "name-entry" || enteredInitials.length !== 3) {
    return;
  }
  const entry = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    initials: enteredInitials,
    score: pendingHighScore
  };
  leaderboardEntries.splice(getLeaderboardPosition(entry.score), 0, entry);
  leaderboardEntries = leaderboardEntries.slice(0, LEADERBOARD_LIMIT);
  highlightedEntryId = entry.id;
  writeLeaderboard();
  showLeaderboard("results");
}

// Show the score-entry screen only when this Solo result ranks in the top ten.
function showNameEntry(newScore) {
  pendingHighScore = newScore;
  enteredInitials = "";
  highScoreEntryLabel.textContent = `${newScore.toLocaleString()} points`;
  updateInitialsPreview();
  startScreen.hidden = true;
  gameScreen.hidden = true;
  resultsScreen.hidden = true;
  leaderboardScreen.hidden = true;
  nameEntryScreen.hidden = false;
  phase = "name-entry";
  armInactivityTimer();
  initialsButtons.querySelector("button")?.focus();
}

// Open the score list from the menu, results, or a newly saved score.
function showLeaderboard(returnScreen = "start") {
  clearTimeout(attractTimer);
  attractMode = false;
  boardFrame.classList.remove("attracting");
  startScreen.classList.remove("is-attracting");
  attractPrompt.hidden = true;
  attractLeaderboardPrompt.hidden = true;
  leaderboardBackButton.hidden = false;
  leaderboardReturnScreen = returnScreen;
  renderLeaderboard();
  startScreen.hidden = true;
  gameScreen.hidden = true;
  resultsScreen.hidden = true;
  nameEntryScreen.hidden = true;
  leaderboardScreen.hidden = false;
  phase = "leaderboard";
  armInactivityTimer();
  leaderboardBackButton.focus();
}

// A manual leaderboard view can return to the result or to a clean menu.
function leaveLeaderboard() {
  if (leaderboardReturnScreen === "results") {
    leaderboardScreen.hidden = true;
    resultsScreen.hidden = false;
    phase = "finished";
    armInactivityTimer();
    playAgainButton.focus();
    return;
  }
  returnToMenu();
}

// Clear both booth timers whenever the screen changes.
function clearBoothTimers() {
  clearTimeout(inactivityTimer);
  clearTimeout(attractTimer);
  inactivityTimer = 0;
  attractTimer = 0;
}

function armInactivityTimer() {
  clearTimeout(inactivityTimer);
  if (["start", "countdown", "finished", "name-entry", "leaderboard", "tutorial"].includes(phase) && !attractMode) {
    const timeout = phase === "tutorial" ? HOW_TO_PLAY_IDLE_MS : INACTIVITY_MS;
    inactivityTimer = window.setTimeout(handleInactivity, timeout);
  }
}

// After inactivity, cycle the menu's sample play and score list, or reset other screens.
function handleInactivity() {
  inactivityTimer = 0;
  if (phase === "tutorial") {
    returnToMenu();
    return;
  }
  if (phase === "start") {
    enterAttractMode();
    return;
  }
  if (["countdown", "finished", "name-entry", "leaderboard"].includes(phase)) {
    returnToMenu();
  }
}

function enterAttractMode() {
  if (phase !== "start" || attractMode) {
    return;
  }
  attractMode = true;
  boardFrame.classList.add("attracting");
  startScreen.classList.add("is-attracting");
  attractPrompt.hidden = false;
  startScreen.hidden = false;
  leaderboardScreen.hidden = true;
  attractTimer = window.setTimeout(showAttractLeaderboard, ATTRACT_SWAP_MS);
}

function showAttractLeaderboard() {
  if (!attractMode) {
    return;
  }
  renderLeaderboard();
  startScreen.hidden = true;
  leaderboardScreen.hidden = false;
  leaderboardBackButton.hidden = true;
  attractLeaderboardPrompt.hidden = false;
  attractTimer = window.setTimeout(showAttractSample, ATTRACT_SWAP_MS);
}

function showAttractSample() {
  if (!attractMode) {
    return;
  }
  leaderboardScreen.hidden = true;
  leaderboardBackButton.hidden = false;
  attractLeaderboardPrompt.hidden = true;
  startScreen.hidden = false;
  startScreen.classList.add("is-attracting");
  attractPrompt.hidden = false;
  attractTimer = window.setTimeout(showAttractLeaderboard, ATTRACT_SWAP_MS);
}

// Consume the first booth input so waking the attract screen never activates a game control.
function wakeFromAttract() {
  clearTimeout(attractTimer);
  attractMode = false;
  boardFrame.classList.remove("attracting");
  startScreen.classList.remove("is-attracting");
  startScreen.hidden = false;
  leaderboardScreen.hidden = true;
  leaderboardBackButton.hidden = false;
  attractPrompt.hidden = true;
  attractLeaderboardPrompt.hidden = true;
  phase = "start";
  armInactivityTimer();
}

// Ask staff to confirm before clearing the persistent scores.
function askToClearLeaderboard() {
  staffConfirmationTitle.textContent = "Clear leaderboard?";
  staffConfirmationMessage.textContent = "This removes all saved top-ten scores from this browser.";
  staffClearButton.hidden = false;
  staffCancelButton.textContent = "Cancel";
  staffConfirmation.hidden = false;
  staffCancelButton.focus();
}

function clearLeaderboard() {
  leaderboardEntries = [];
  highlightedEntryId = "";
  try {
    window.localStorage.removeItem(LEADERBOARD_STORAGE_KEY);
  } catch (error) {
    // The in-memory list is still cleared when browser storage is blocked.
  }
  renderLeaderboard();
  staffConfirmationTitle.textContent = "Leaderboard cleared";
  staffConfirmationMessage.textContent = "Saved scores have been removed from this browser.";
  staffClearButton.hidden = true;
  staffCancelButton.textContent = "Close";
}

function closeStaffConfirmation() {
  staffConfirmation.hidden = true;
}

// Start a clean game in the selected mode.
function startGame(mode = gameMode) {
  clearBoothTimers();
  clearTimeout(consumeWakeClickTimer);
  consumeWakeClick = false;
  attractMode = false;
  boardFrame.classList.remove("attracting");
  startScreen.classList.remove("is-attracting");
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  cancelAnimationFrame(countdownFrame);
  window.clearTimeout(nextRoundTimer);
  window.clearTimeout(soloFreezeTimer);
  phase = "start";
  prepareAudio();
  gameMode = mode;
  currentRound = 1;
  score = 0;
  correctCount = 0;
  answerTimes = [];
  roundResults = [];
  soloRoundRecords = [];
  soloTrickDeck = mode === "solo" ? shuffle(SOLO_TRICK_TYPES.filter((trick) => trick !== "Straight")) : [];
  soloSpeedMultiplier = 1;
  currentTrick = "";
  blackoutEndProgress = 0;
  duelScores = [0, 0];
  duelRoundResults = [[], []];
  soloStreak = 0;
  duelStreaks = [0, 0];
  roundStartedAt = 0;
  roundMovementMs = 0;
  roundCallValue = CALL_START_POINTS;
  displayedCallValue = CALL_START_POINTS;
  lastSoloMultiplier = 1;
  duelAnswers = [];
  targetZone = "";
  currentFakeZone = "";
  dots = [];
  answerGuess = "";
  earnedPoints = 0;
  feedbackProgress = 1;
  lastRouteProgress = null;
  highlightedEntryId = "";
  enterInitialsButton.hidden = true;
  boardFrame.classList.remove("sample-visible");
  boardFrame.classList.remove("round-transition");
  leaderboardScreen.hidden = true;
  nameEntryScreen.hidden = true;
  staffConfirmation.hidden = true;
  soloRoundHint.hidden = true;
  gameMessage.hidden = false;
  countdownOverlay.hidden = true;
  resultsScreen.hidden = true;
  soloResultsContent.hidden = false;
  duelResultsContent.hidden = true;
  startScreen.hidden = true;
  howToPlayScreen.hidden = true;
  gameScreen.hidden = false;
  callMeter.hidden = true;
  timerTrack.hidden = true;
  updateScoreboard();
  updateTouchControls();
  drawMap();
  startCountdown();
}

// Return to the title menu and resume its looping sample play.
function returnToMenu() {
  clearBoothTimers();
  clearTimeout(consumeWakeClickTimer);
  gameMessage.classList.remove("scouting-message");
  consumeWakeClick = false;
  attractMode = false;
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  cancelAnimationFrame(countdownFrame);
  window.clearTimeout(nextRoundTimer);
  window.clearTimeout(soloFreezeTimer);
  phase = "start";
  gameMode = "solo";
  currentRound = 1;
  score = 0;
  correctCount = 0;
  answerTimes = [];
  roundResults = [];
  soloRoundRecords = [];
  soloTrickDeck = [];
  soloSpeedMultiplier = 1;
  currentTrick = "";
  blackoutEndProgress = 0;
  targetZone = "";
  currentFakeZone = "";
  dots = [];
  answerDeadline = 0;
  answerGuess = "";
  duelAnswers = [];
  duelScores = [0, 0];
  duelRoundResults = [[], []];
  soloStreak = 0;
  duelStreaks = [0, 0];
  roundStartedAt = 0;
  roundMovementMs = 0;
  roundCallValue = CALL_START_POINTS;
  displayedCallValue = CALL_START_POINTS;
  lastSoloMultiplier = 1;
  earnedPoints = 0;
  feedbackProgress = 1;
  lastRouteProgress = null;
  enteredInitials = "";
  pendingHighScore = 0;
  highlightedEntryId = "";
  enterInitialsButton.hidden = true;
  boardFrame.classList.remove("attracting");
  startScreen.classList.remove("is-attracting");
  boardFrame.classList.add("sample-visible");
  boardFrame.classList.remove("round-transition");
  startScreen.hidden = false;
  howToPlayScreen.hidden = true;
  leaderboardScreen.hidden = true;
  leaderboardBackButton.hidden = false;
  leaderboardReturnScreen = "start";
  nameEntryScreen.hidden = true;
  attractPrompt.hidden = true;
  attractLeaderboardPrompt.hidden = true;
  staffConfirmation.hidden = true;
  countdownOverlay.hidden = true;
  callMeter.hidden = true;
  timerTrack.hidden = true;
  soloRoundHint.hidden = true;
  gameMessage.hidden = false;
  gameScreen.hidden = true;
  resultsScreen.hidden = true;
  soloResultsContent.hidden = false;
  duelResultsContent.hidden = true;
  updateScoreboard();
  finalScore.textContent = "0";
  finalCorrect.textContent = `0 out of ${TOTAL_ROUNDS} correct`;
  finalTitle.textContent = "Baited";
  averageAnswerTime.textContent = "Average answer time: —";
  roundMarks.replaceChildren();
  scoutingCallingStyle.textContent = "Calling style: —";
  scoutingBestRead.textContent = "Best read: —";
  scoutingWeakness.textContent = "Biggest weakness: —";
  scoutingSlowestZone.textContent = "Slowest zone: —";
  scoutingTip.textContent = "Tip: —";
  duelWinner.textContent = "Player 1 wins!";
  playerOneFinalScore.textContent = "0";
  playerTwoFinalScore.textContent = "0";
  playerOneRoundMarks.replaceChildren();
  playerTwoRoundMarks.replaceChildren();
  startSampleLoop();
  armInactivityTimer();
}

// Convert a pointer position into the original coordinates used by the game routes.
function getCanvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  const scaleX = canvasLayout.width / canvas.clientWidth;
  const scaleY = canvasLayout.height / canvas.clientHeight;
  return {
    x: (event.clientX - bounds.left - canvas.clientLeft) * scaleX,
    y: (event.clientY - bounds.top - canvas.clientTop) * scaleY
  };
}

// A single pointer press on the map submits a Solo answer without also creating a click.
canvas.addEventListener("pointerdown", (event) => {
  if (phase !== "guessing" || gameMode !== "solo" || !event.isPrimary) {
    return;
  }

  event.preventDefault();
  const point = getCanvasPoint(event);
  for (const zoneName of Object.keys(zones)) {
    const zone = projectMapPoint(zones[zoneName]);
    if (Math.hypot(point.x - zone.x, point.y - zone.y) <= getZoneRadius()) {
      answerRound(zoneName);
      return;
    }
  }
});

// Handle booth-wide shortcuts and inputs before the game sees them.
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "l") {
    event.preventDefault();
    event.stopImmediatePropagation();
    askToClearLeaderboard();
    return;
  }

  if (!staffConfirmation.hidden) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeStaffConfirmation();
    }
    event.stopImmediatePropagation();
    return;
  }

  if (attractMode) {
    event.preventDefault();
    event.stopImmediatePropagation();
    wakeFromAttract();
    return;
  }

  armInactivityTimer();
  if (phase !== "name-entry") {
    return;
  }

  if (/^[a-z]$/i.test(event.key)) {
    event.preventDefault();
    addInitial(event.key.toUpperCase());
  } else if (event.key === "Backspace") {
    event.preventDefault();
    deleteInitial();
  } else if (event.key === "Enter") {
    event.preventDefault();
    saveHighScore();
  } else if (event.key === "Escape") {
    event.preventDefault();
    returnToMenu();
  }
}, true);

// Touches and clicks wake attract mode without passing through to the screen below it.
document.addEventListener("pointerdown", (event) => {
  if (attractMode) {
    event.stopImmediatePropagation();
    wakeFromAttract();
    consumeWakeClick = true;
    clearTimeout(consumeWakeClickTimer);
    consumeWakeClickTimer = window.setTimeout(() => {
      consumeWakeClick = false;
    }, 1000);
    return;
  }
  armInactivityTimer();
}, true);

document.addEventListener("click", (event) => {
  if (consumeWakeClick) {
    event.preventDefault();
    event.stopImmediatePropagation();
    consumeWakeClick = false;
    clearTimeout(consumeWakeClickTimer);
    return;
  }
  if (attractMode) {
    event.preventDefault();
    event.stopImmediatePropagation();
    wakeFromAttract();
    return;
  }
  armInactivityTimer();
}, true);

// Keep each player's touch controls separate so two people can answer at once.
duelTouchButtons.forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    submitDuelAnswer(Number(button.dataset.player), button.dataset.zone);
  });
  // Keep keyboard activation available for players who tab to a touch control.
  button.addEventListener("click", (event) => {
    if (event.detail === 0) {
      submitDuelAnswer(Number(button.dataset.player), button.dataset.zone);
    }
  });
});

// The A, B, and C keys are quick alternatives to clicking the zones.
document.addEventListener("keydown", (event) => {
  if (event.repeat || phase !== "guessing") {
    return;
  }

  const guess = event.key.toUpperCase();
  if (gameMode === "duel") {
    for (let playerIndex = 0; playerIndex < DUEL_KEYS.length; playerIndex += 1) {
      const zoneName = Object.keys(DUEL_KEYS[playerIndex]).find((zone) => DUEL_KEYS[playerIndex][zone] === guess);
      if (zoneName) {
        event.preventDefault();
        submitDuelAnswer(playerIndex, zoneName);
        return;
      }
    }
    return;
  }

  if (Object.hasOwn(zones, guess)) {
    event.preventDefault();
    answerRound(guess);
  }
});

// Connect the menu and result controls to the matching game flow.
startButton.addEventListener("click", () => startGame("solo"));
duelButton.addEventListener("click", () => startGame("duel"));
howToPlayButton.addEventListener("click", showHowToPlay);
tutorialBackButton.addEventListener("click", () => changeTutorialCard(-1));
tutorialNextButton.addEventListener("click", () => changeTutorialCard(1));
tutorialPlayButton.addEventListener("click", returnToMenu);
leaderboardButton.addEventListener("click", () => showLeaderboard("start"));
resultsLeaderboardButton.addEventListener("click", () => showLeaderboard("results"));
enterInitialsButton.addEventListener("click", () => showNameEntry(score));
leaderboardBackButton.addEventListener("click", leaveLeaderboard);
initialsDeleteButton.addEventListener("click", deleteInitial);
initialsSaveButton.addEventListener("click", saveHighScore);
playAgainButton.addEventListener("click", () => startGame("solo"));
rematchButton.addEventListener("click", () => startGame("duel"));
mainMenuButton.addEventListener("click", returnToMenu);
staffClearButton.addEventListener("click", clearLeaderboard);
staffCancelButton.addEventListener("click", closeStaffConfirmation);
muteButton.addEventListener("click", () => {
  soundMuted = !soundMuted;
  updateMuteButton();
  if (!soundMuted) {
    prepareAudio();
    playTone(680, 0.1);
  }
});

function drawTutorialBackground() {
  const drawing = tutorialContext;
  drawing.fillStyle = "#f5f0df";
  drawing.fillRect(0, 0, 900, 360);
  drawing.strokeStyle = "rgba(91, 103, 91, 0.08)";
  drawing.lineWidth = 1;
  for (let x = 20; x < 900; x += 42) {
    drawing.beginPath();
    drawing.moveTo(x, 0);
    drawing.lineTo(x + 1, 360);
    drawing.stroke();
  }
  for (let y = 16; y < 360; y += 42) {
    drawing.beginPath();
    drawing.moveTo(0, y);
    drawing.lineTo(900, y - 1);
    drawing.stroke();
  }

  for (const [left, right] of [[325, 360], [585, 620]]) {
    drawing.beginPath();
    drawing.moveTo(left, 170);
    drawing.lineTo(right, 171);
    drawing.lineTo(right - 1, 260);
    drawing.lineTo(left + 2, 259);
    drawing.closePath();
    drawing.strokeStyle = "#56605b";
    drawing.lineWidth = 9;
    drawing.lineJoin = "round";
    drawing.stroke();
  }
}

function drawTutorialZone(name, x, y, highlighted = false) {
  const drawing = tutorialContext;
  drawing.beginPath();
  drawing.ellipse(x, y, 42, 34, -0.04, 0, Math.PI * 2);
  drawing.strokeStyle = highlighted ? "#25864e" : "#38594a";
  drawing.lineWidth = highlighted ? 6 : 4;
  drawing.stroke();
  drawing.beginPath();
  drawing.ellipse(x + 2, y - 1, 39, 32, 0.04, 0, Math.PI * 2);
  drawing.strokeStyle = highlighted ? "rgba(37, 134, 78, 0.45)" : "rgba(56, 89, 74, 0.4)";
  drawing.lineWidth = 2;
  drawing.stroke();
  drawing.fillStyle = "#203d34";
  drawing.font = 'bold 25px "Permanent Marker", system-ui, sans-serif';
  drawing.textAlign = "center";
  drawing.textBaseline = "middle";
  drawing.fillText(name, x, y);
}

function drawTutorialMagnet(x, y, radius = 11, color = "#d13a32") {
  const drawing = tutorialContext;
  drawing.save();
  drawing.shadowColor = "rgba(37, 36, 27, 0.32)";
  drawing.shadowBlur = 7;
  drawing.shadowOffsetY = 3;
  const magnet = drawing.createRadialGradient(x - radius * 0.35, y - radius * 0.4, radius * 0.12, x, y, radius);
  magnet.addColorStop(0, "#fff1d2");
  magnet.addColorStop(0.23, color);
  magnet.addColorStop(1, "#7b2525");
  drawing.beginPath();
  drawing.arc(x, y, radius, 0, Math.PI * 2);
  drawing.fillStyle = magnet;
  drawing.fill();
  drawing.restore();
}

function drawTutorialArrow(points, color = "#d13a32") {
  const drawing = tutorialContext;
  drawing.beginPath();
  drawing.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) {
    drawing.lineTo(points[index].x, points[index].y);
  }
  drawing.strokeStyle = color;
  drawing.lineWidth = 6;
  drawing.lineCap = "round";
  drawing.lineJoin = "round";
  drawing.stroke();
  const before = points[points.length - 2];
  const end = points[points.length - 1];
  const angle = Math.atan2(end.y - before.y, end.x - before.x);
  drawing.beginPath();
  drawing.moveTo(end.x, end.y);
  drawing.lineTo(end.x - 19 * Math.cos(angle - 0.55), end.y - 19 * Math.sin(angle - 0.55));
  drawing.lineTo(end.x - 19 * Math.cos(angle + 0.55), end.y - 19 * Math.sin(angle + 0.55));
  drawing.closePath();
  drawing.fillStyle = color;
  drawing.fill();
}

function drawTutorialBoardZones(highlightedZone = "") {
  drawTutorialZone("A", 175, 62, highlightedZone === "A");
  drawTutorialZone("B", 450, 62, highlightedZone === "B");
  drawTutorialZone("C", 725, 62, highlightedZone === "C");
}

function drawTutorialGoal(progress) {
  drawTutorialBoardZones("B");
  const targets = [
    { x: 420, y: 120 }, { x: 440, y: 120 }, { x: 460, y: 120 }, { x: 480, y: 120 }, { x: 725, y: 120 }
  ];
  targets.forEach((target, index) => {
    const start = { x: 410 + index * 20, y: 310 };
    drawTutorialArrow([start, { x: start.x, y: 210 }, target], "rgba(209, 58, 50, 0.28)");
    drawTutorialMagnet(
      start.x + (target.x - start.x) * progress,
      start.y + (target.y - start.y) * progress
    );
  });
  tutorialContext.fillStyle = "#25864e";
  tutorialContext.font = 'bold 20px "Permanent Marker", system-ui, sans-serif';
  tutorialContext.textAlign = "center";
  tutorialContext.fillText("MOST", 450, 175);
}

function drawTutorialCallEarly(progress) {
  drawTutorialBoardZones("B");
  const arrival = Math.min(1, progress * 1.65);
  for (let index = 0; index < 5; index += 1) {
    const start = { x: 410 + index * 20, y: 310 };
    const end = { x: 410 + index * 20, y: 120 };
    drawTutorialArrow([start, { x: start.x, y: 210 }, end], "rgba(209, 58, 50, 0.25)");
    drawTutorialMagnet(start.x + (end.x - start.x) * arrival, start.y + (end.y - start.y) * arrival);
  }

  const callValue = Math.round(200 - progress * 150);
  tutorialContext.fillStyle = "#203d34";
  tutorialContext.font = 'bold 22px "Permanent Marker", system-ui, sans-serif';
  tutorialContext.textAlign = "left";
  tutorialContext.fillText("CALL VALUE", 58, 265);
  tutorialContext.font = 'bold 38px "Permanent Marker", system-ui, sans-serif';
  tutorialContext.fillStyle = "#b94a27";
  tutorialContext.fillText(String(callValue), 58, 315);
  tutorialContext.strokeStyle = "#607367";
  tutorialContext.lineWidth = 12;
  tutorialContext.lineCap = "round";
  tutorialContext.beginPath();
  tutorialContext.moveTo(260, 302);
  tutorialContext.lineTo(825, 302);
  tutorialContext.stroke();
  tutorialContext.strokeStyle = "#e2a53a";
  tutorialContext.beginPath();
  tutorialContext.moveTo(260, 302);
  tutorialContext.lineTo(260 + 565 * (1 - progress * 0.75), 302);
  tutorialContext.stroke();
  tutorialContext.fillStyle = "#203d34";
  tutorialContext.font = "bold 18px system-ui, sans-serif";
  tutorialContext.textAlign = "right";
  tutorialContext.fillText("200 → 50", 825, 270);
}

function drawTutorialFake(progress) {
  drawTutorialBoardZones("C");
  const start = { x: 450, y: 310 };
  const fakeAim = { x: 175, y: 135 };
  const targetAim = { x: 725, y: 135 };
  drawTutorialArrow([start, { x: 175, y: 230 }, fakeAim], "rgba(133, 139, 137, 0.9)");
  drawTutorialArrow([fakeAim, targetAim], "#d13a32");
  tutorialContext.fillStyle = "#a5463b";
  tutorialContext.font = 'bold 22px "Permanent Marker", system-ui, sans-serif';
  tutorialContext.textAlign = "center";
  tutorialContext.fillText("FAKE", 175, 115);
  tutorialContext.fillStyle = "#25864e";
  tutorialContext.fillText("REAL", 725, 115);

  for (let index = 0; index < 4; index += 1) {
    const dotProgress = Math.max(0, Math.min(1, progress * 1.22 - index * 0.035));
    const position = dotProgress < 0.5
      ? {
          x: start.x + (fakeAim.x - start.x) * dotProgress * 2,
          y: start.y + (fakeAim.y - start.y) * dotProgress * 2
        }
      : {
          x: fakeAim.x + (targetAim.x - fakeAim.x) * (dotProgress - 0.5) * 2,
          y: fakeAim.y
        };
    drawTutorialMagnet(position.x, position.y);
  }
}

function drawTutorialKey(x, y, label, color) {
  const drawing = tutorialContext;
  const radius = 32;
  drawing.beginPath();
  drawing.roundRect(x - radius, y - radius, radius * 2, radius * 2, 10);
  drawing.fillStyle = "#fff9e9";
  drawing.fill();
  drawing.strokeStyle = color;
  drawing.lineWidth = 4;
  drawing.stroke();
  drawing.fillStyle = color;
  drawing.font = 'bold 30px "Permanent Marker", system-ui, sans-serif';
  drawing.textAlign = "center";
  drawing.textBaseline = "middle";
  drawing.fillText(label, x, y);
}

function drawTutorialControls() {
  const drawing = tutorialContext;
  drawing.fillStyle = "#203d34";
  drawing.font = 'bold 26px "Permanent Marker", system-ui, sans-serif';
  drawing.textAlign = "left";
  drawing.fillText("SOLO", 80, 68);
  drawing.fillText("DUEL", 490, 68);
  drawing.fillStyle = "#205fae";
  drawing.font = "bold 19px system-ui, sans-serif";
  drawing.fillText("PLAYER 1", 490, 108);
  drawing.fillStyle = "#aa5a17";
  drawing.fillText("PLAYER 2", 490, 208);
  ["A", "B", "C"].forEach((key, index) => drawTutorialKey(110 + index * 105, 165, key, "#315e4b"));
  ["A", "S", "D"].forEach((key, index) => drawTutorialKey(640 + index * 88, 125, key, "#205fae"));
  ["J", "K", "L"].forEach((key, index) => drawTutorialKey(640 + index * 88, 230, key, "#aa5a17"));
  drawing.fillStyle = "#496052";
  drawing.font = "bold 18px system-ui, sans-serif";
  drawing.textAlign = "left";
  drawing.fillText("TOUCH", 80, 285);
  ["A", "B", "C"].forEach((key, index) => {
    drawing.beginPath();
    drawing.roundRect(185 + index * 105, 265, 78, 56, 14);
    drawing.fillStyle = index === 0 ? "#315e4b" : "#426c56";
    drawing.fill();
    drawing.fillStyle = "#fff9e9";
    drawing.textAlign = "center";
    drawing.textBaseline = "middle";
    drawing.font = 'bold 22px "Permanent Marker", system-ui, sans-serif';
    drawing.fillText(key, 224 + index * 105, 293);
  });
}

function drawTutorialCard() {
  const drawing = tutorialContext;
  drawing.clearRect(0, 0, 900, 360);
  drawTutorialBackground();

  if (tutorialCardIndex === 0) {
    drawTutorialGoal(1);
  } else if (tutorialCardIndex === 1) {
    drawTutorialCallEarly(0.5);
  } else if (tutorialCardIndex === 2) {
    drawTutorialFake(1);
  } else {
    drawTutorialControls();
  }
}

function updateTutorialCard() {
  const card = TUTORIAL_CARDS[tutorialCardIndex];
  tutorialCardNumber.textContent = `Card ${tutorialCardIndex + 1} of ${TUTORIAL_CARDS.length}`;
  tutorialCardTitle.textContent = card.title;
  tutorialCardCopy.textContent = card.copy;
  tutorialCanvas.setAttribute("aria-label", card.label);
  tutorialBackButton.disabled = tutorialCardIndex === 0;
  tutorialNextButton.disabled = tutorialCardIndex === TUTORIAL_CARDS.length - 1;
}

function changeTutorialCard(amount) {
  tutorialCardIndex = Math.min(TUTORIAL_CARDS.length - 1, Math.max(0, tutorialCardIndex + amount));
  updateTutorialCard();
  drawTutorialCard();
}

function showHowToPlay() {
  clearBoothTimers();
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  phase = "tutorial";
  tutorialCardIndex = 0;
  boardFrame.classList.remove("sample-visible");
  startScreen.hidden = true;
  howToPlayScreen.hidden = false;
  gameScreen.hidden = true;
  resultsScreen.hidden = true;
  leaderboardScreen.hidden = true;
  nameEntryScreen.hidden = true;
  updateTutorialCard();
  resizeTutorialCanvas();
  armInactivityTimer();
}

// Loop an example team across the same board shown behind the start title.
function startSampleLoop() {
  boardFrame.classList.add("sample-visible");
  createTeam();
  let startedAt = null;
  let previousCycle = 0;

  function animateSample(timestamp) {
    if (phase !== "start") {
      return;
    }
    if (startedAt === null) {
      startedAt = timestamp;
    }

    const elapsed = timestamp - startedAt;
    const cycle = Math.floor(elapsed / SAMPLE_MS);
    if (cycle !== previousCycle) {
      previousCycle = cycle;
      createTeam();
    }
    drawMap((elapsed % SAMPLE_MS) / SAMPLE_MS);
    animationFrame = requestAnimationFrame(animateSample);
  }

  animationFrame = requestAnimationFrame(animateSample);
}

// Draw the board and start its sample play while the title screen is visible.
window.addEventListener("resize", resizeCanvas, { passive: true });
window.visualViewport?.addEventListener("resize", resizeCanvas, { passive: true });
const boardResizeObserver = new ResizeObserver(resizeCanvas);
boardResizeObserver.observe(boardFrame);
leaderboardEntries = readLeaderboard();
createInitialButtons();
renderLeaderboard();
resizeCanvas();
updateMuteButton();
drawMap();
updateTouchControls();
startSampleLoop();
armInactivityTimer();