// Keep the level numbers together so the game's difficulty is easy to adjust.
const TOTAL_ROUNDS = 8;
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
const ANSWER_TIME = 3000;
const OBSERVED_DISTANCE = 0.58;
const REPLAY_TIME = 1700;
const NEXT_ROUND_DELAY = 1500;
const TRANSITION_MS = 380;
const COUNTDOWN_MS = 3000;
const SAMPLE_MS = 3600;
// Solo movement gets a little faster after correct reads and slower after misses.
const SOLO_SPEED_STEP = 0.04;
const SOLO_MIN_SPEED = 0.84;
const SOLO_MAX_SPEED = 1.16;
const SOLO_POST_TURN_MS = 400;
const BLACKOUT_MS = 400;
const BLACKOUT_START_PROGRESS = 0.32;
const SOLO_TRICK_TYPES = ["Late Turn", "Decoy Turn", "Split", "Blackout", "Straight"];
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
const gameScreen = document.querySelector("#game-screen");
const resultsScreen = document.querySelector("#results-screen");
const startButton = document.querySelector("#start-button");
const duelButton = document.querySelector("#duel-button");
const playAgainButton = document.querySelector("#play-again-button");
const rematchButton = document.querySelector("#rematch-button");
const mainMenuButton = document.querySelector("#main-menu-button");
const muteButton = document.querySelector("#mute-button");
const gameMessage = document.querySelector("#game-message");
const roundLabel = document.querySelector("#round-label");
const scoreLabel = document.querySelector("#score-label");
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
const scoutingBestRead = document.querySelector("#scouting-best-read");
const scoutingWeakness = document.querySelector("#scouting-weakness");
const scoutingSlowestZone = document.querySelector("#scouting-slowest-zone");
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
let dots = [];
let answerDeadline = 0;
let animationFrame = 0;
let timerFrame = 0;
let countdownFrame = 0;
let nextRoundTimer = 0;
let answerGuess = "";
let duelAnswers = [];
let duelScores = [0, 0];
let duelRoundResults = [[], []];
let earnedPoints = 0;
let feedbackProgress = 1;
let audioContext = null;
let soundMuted = false;
let lastRouteProgress = null;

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

// Pick later tricks with a simple weighted count of misses and slow answers.
function chooseRivalTrick() {
  const previousRecords = soloRoundRecords;
  const slowestRecords = [...previousRecords]
    // A timeout is a miss taking the entire answer window, not a measured answer.
    .sort((first, second) => (second.answerTimeMs ?? ANSWER_TIME) - (first.answerTimeMs ?? ANSWER_TIME))
    .slice(0, 2);
  const flaggedTricks = new Set(slowestRecords.map((record) => record.trick));

  for (const record of previousRecords) {
    if (!record.correct) {
      flaggedTricks.add(record.trick);
    }
  }

  // Four tickets for a missed/slow trick and one for every other trick makes adaptation likely, not certain.
  const weightedTricks = SOLO_TRICK_TYPES.flatMap((trick) =>
    Array(flaggedTricks.has(trick) ? 4 : 1).fill(trick)
  );
  return chooseRandom(weightedTricks);
}

// Return the solo trick for this round; Duel keeps its original random setup.
function getSoloTrick() {
  if (currentRound <= 5) {
    return soloTrickDeck.shift();
  }
  return chooseRivalTrick();
}

// Keep Duel movement untouched while applying the current Solo speed adjustment.
function getMovementDuration(settings = getRoundSettings()) {
  const speed = gameMode === "solo" ? soloSpeedMultiplier : 1;
  return Math.round(settings.movementMs * speed);
}

// Return the settings for the round that is currently being played.
function getRoundSettings() {
  return DIFFICULTY.find((level) => currentRound >= level.firstRound && currentRound <= level.lastRound);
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

// Pick the part of a route that matches the current movement time.
function getRoutePart(dot, progress) {
  if (dot.splitPath) {
    if (progress <= dot.splitProgress) {
      return { points: dot.splitPath, progress: progress / dot.splitProgress, completedPath: [] };
    }
    return {
      points: dot.afterSplitPath,
      progress: (progress - dot.splitProgress) / (1 - dot.splitProgress),
      completedPath: dot.splitPath
    };
  }

  if (dot.preTurnPath && progress > dot.turnProgress) {
    return {
      points: dot.postTurnPath,
      progress: (progress - dot.turnProgress) / (1 - dot.turnProgress),
      completedPath: dot.preTurnPath
    };
  }

  if (dot.preTurnPath) {
    return { points: dot.preTurnPath, progress: progress / dot.turnProgress, completedPath: [] };
  }

  return { points: dot.path, progress, completedPath: [] };
}

// Find a point, the visible trail, and its direction along a polyline route.
function getPathSection(points, progress) {
  const lengths = [];
  let totalLength = 0;
  for (let index = 0; index < points.length - 1; index += 1) {
    const length = Math.hypot(points[index + 1].x - points[index].x, points[index + 1].y - points[index].y);
    lengths.push(length);
    totalLength += length;
  }

  let remaining = Math.min(1, Math.max(0, progress)) * totalLength;
  const visiblePoints = [points[0]];
  for (let index = 0; index < lengths.length; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    const length = lengths[index];
    if (remaining >= length && index < lengths.length - 1) {
      visiblePoints.push(end);
      remaining -= length;
      continue;
    }

    const sectionProgress = length === 0 ? 1 : Math.min(1, remaining / length);
    const position = {
      x: start.x + (end.x - start.x) * sectionProgress,
      y: start.y + (end.y - start.y) * sectionProgress
    };
    if (visiblePoints[visiblePoints.length - 1] !== position) {
      visiblePoints.push(position);
    }
    return { position, visiblePoints, direction: { x: end.x - start.x, y: end.y - start.y } };
  }

  const finalPoint = points[points.length - 1];
  return {
    position: finalPoint,
    visiblePoints,
    direction: { x: finalPoint.x - points[points.length - 2].x, y: finalPoint.y - points[points.length - 2].y }
  };
}

// Find where a dot is on its path, including its late fake turn when present.
function getDotPosition(dot, progress) {
  const route = getRoutePart(dot, progress);
  return getPathSection(route.points, route.progress).position;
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
  const route = getRoutePart(dot, progress);
  const points = route.points.map(projectMapPoint);
  const pathSection = getPathSection(points, route.progress);
  const visiblePoints = route.completedPath.length
    ? route.completedPath.map(projectMapPoint).concat(pathSection.visiblePoints.slice(1))
    : pathSection.visiblePoints;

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

  const arrowPosition = visiblePoints[visiblePoints.length - 1] || points[0];
  drawMarkerArrow(dot, arrowPosition, pathSection.direction);
}

// Draw glossy magnets and their full colored paths during the replay.
function drawDots(routeProgress, showPaths = false) {
  const movingDots = dots.map((dot) => {
    const position = projectMapPoint(getDotPosition(dot, routeProgress));
    return { dot, position };
  });
  const isBlackout = phase === "observing" && currentTrick === "Blackout"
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

// Choose destinations first, then route each magnet through a clear central lane.
function createTeam() {
  const settings = getRoundSettings();
  const zoneNames = Object.keys(zones);
  targetZone = chooseRandom(zoneNames);

  const otherZones = zoneNames.filter((zoneName) => zoneName !== targetZone);
  let destinations;
  let turnType = "none";
  currentTrick = phase === "start" || gameMode === "duel" ? "" : getSoloTrick();
  blackoutEndProgress = currentTrick === "Blackout"
    ? BLACKOUT_START_PROGRESS + OBSERVED_DISTANCE * BLACKOUT_MS / getMovementDuration(settings)
    : 0;

  if (currentTrick === "Late Turn") {
    turnType = "attackers";
  } else if (currentTrick === "Decoy Turn") {
    turnType = "decoys";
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

    if (gameMode === "duel" && settings.turnTypes) {
      turnType = chooseRandom(settings.turnTypes);
    }
  } else {
    // Keep the original one-decoy-zone setup for rounds 1-3.
    const decoyZone = chooseRandom(otherZones);
    const decoyCount = chooseRandom(settings.decoys);
    destinations = Array.from({ length: settings.dotCount }, (_, index) => ({
      zoneName: index < decoyCount ? decoyZone : targetZone,
      isDecoy: index < decoyCount
    }));
  }

  // Keep the starting order the same as the destinations so lane paths do not cross.
  destinations.sort((first, second) => zones[first.zoneName].x - zones[second.zoneName].x);

  // Two Solo groups swap starting lanes; each zone crosses at its own height below the walls.
  if (currentTrick === "Split") {
    const crossingZone = chooseRandom(otherZones.filter((zoneName) =>
      destinations.some((destination) => destination.zoneName === zoneName)
    ));
    for (const destination of destinations) {
      destination.splitStartZone = destination.zoneName === targetZone
        ? crossingZone
        : destination.zoneName === crossingZone ? targetZone : destination.zoneName;
      destination.splitStartY = { A: 520, B: 485, C: 450 }[destination.zoneName];
    }
  }

  const groupSizes = {};
  for (const { zoneName } of destinations) {
    groupSizes[zoneName] = (groupSizes[zoneName] || 0) + 1;
  }

  const groupPositions = {};
  const turnProgress = turnType !== "none"
    ? OBSERVED_DISTANCE * (1 - (settings.minimumPostTurnTravelMs || SOLO_POST_TURN_MS) / getMovementDuration(settings))
    : 0;
  const fakeZone = turnType === "attackers"
    ? chooseRandom(otherZones)
    : targetZone;
  const turningDots = destinations.filter(({ isDecoy }) => turnType === "decoys" ? isDecoy : !isDecoy);
  const turningGroupPositions = new Map();
  for (const destination of turningDots) {
    const key = destination.isDecoy ? destination.zoneName : fakeZone;
    const position = turningGroupPositions.get(key) || 0;
    turningGroupPositions.set(key, position + 1);
    destination.turnPosition = position;
    destination.turnGroupSize = turningDots.filter((dot) =>
      (dot.isDecoy ? dot.zoneName : fakeZone) === key
    ).length;
  }

  dots = destinations.map((destination) => {
    const { zoneName, isDecoy } = destination;
    const zone = zones[zoneName];
    const positionInGroup = groupPositions[zoneName] || 0;
    groupPositions[zoneName] = positionInGroup + 1;

    const endX = zone.x + (positionInGroup - (groupSizes[zoneName] - 1) / 2) * 22;
    const laneX = LANE_CENTERS[zoneName] + (positionInGroup - (groupSizes[zoneName] - 1) / 2) * 20;
    const startX = destination.splitStartZone
      ? LANE_CENTERS[destination.splitStartZone] + (positionInGroup - (groupSizes[zoneName] - 1) / 2) * 20
      : laneX;
    const start = { x: startX, y: destination.splitStartY || 500 };
    const end = { x: endX, y: zone.y + 30 };
    const laneEntry = { x: laneX, y: 430 };
    const laneExit = { x: laneX, y: 245 };
    const dot = {
      startX: start.x,
      startY: start.y,
      endX: end.x,
      endY: end.y,
      isDecoy,
      trick: currentTrick
    };

    const shouldTurn = turnType === "attackers" ? !isDecoy : turnType === "decoys" && isDecoy;
    if (currentTrick === "Split") {
      const crossingEnd = { x: laneX, y: start.y };
      dot.splitPath = [start, crossingEnd];
      dot.afterSplitPath = [crossingEnd, laneExit, end];
      dot.splitProgress = OBSERVED_DISTANCE * 0.35;
      dot.path = dot.splitPath.concat(dot.afterSplitPath.slice(1));
    } else if (shouldTurn) {
      let fakeAimX;
      if (turnType === "attackers") {
        const targetSide = Math.sign(zones[fakeZone].x - zones[targetZone].x);
        const fakeCenter = LANE_CENTERS[fakeZone] + targetSide * 70;
        fakeAimX = fakeCenter + (destination.turnPosition - (destination.turnGroupSize - 1) / 2) * 20;
      } else {
        const targetCenter = LANE_CENTERS[targetZone];
        const decoySide = Math.sign(LANE_CENTERS[zoneName] - targetCenter);
        const sameSideDecoys = turningDots.filter((dot) =>
          dot.isDecoy && Math.sign(LANE_CENTERS[dot.zoneName] - targetCenter) === decoySide
        );
        const sidePosition = sameSideDecoys.findIndex((dot) =>
          dot.zoneName === zoneName && dot.turnPosition === destination.turnPosition
        );
        const sideCount = sameSideDecoys.length;
        fakeAimX = decoySide < 0
          ? targetCenter - 70 - (sideCount - 1 - sidePosition) * 20
          : targetCenter + 70 + sidePosition * 20;
      }
      const fakeAim = { x: fakeAimX, y: 230 };
      dot.preTurnPath = [start, laneEntry, laneExit, fakeAim];
      dot.postTurnPath = [fakeAim, end];
      dot.turnProgress = turnProgress;
      dot.path = dot.preTurnPath.concat(dot.postTurnPath.slice(1));
    } else {
      dot.path = [start, laneEntry, laneExit, end];
    }

    return dot;
  });
}

// Update the visible score and round label together.
function updateScoreboard() {
  roundLabel.textContent = `Round ${currentRound} of ${TOTAL_ROUNDS}`;
  scoreLabel.textContent = score;
  soloScore.hidden = gameMode !== "solo";
  playerOneScore.hidden = gameMode !== "duel";
  playerTwoScore.hidden = gameMode !== "duel";
  playerOneScoreLabel.textContent = duelScores[0].toLocaleString();
  playerTwoScoreLabel.textContent = duelScores[1].toLocaleString();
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

// Start the round's movement and stop partway through so the answer stays hidden.
function startRound() {
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  boardFrame.classList.remove("round-transition");
  countdownOverlay.hidden = true;
  phase = "observing";
  answerGuess = "";
  earnedPoints = 0;
  feedbackProgress = 1;
  duelAnswers = [
    { guess: "", answeredAt: null, locked: false, correct: false, points: 0 },
    { guess: "", answeredAt: null, locked: false, correct: false, points: 0 }
  ];
  timerTrack.hidden = true;
  timerFill.style.transform = "scaleX(1)";
  updateScoreboard();
  keyboardHint.textContent = gameMode === "duel"
    ? "Player 1 (blue): A/S/D · Player 2 (orange): J/K/L — zones A/B/C"
    : "Click a zone or press A, B, or C to answer.";
  updateTouchControls();
  gameMessage.textContent = "Watch the movement...";
  createTeam();

  const settings = getRoundSettings();
  const movementMs = getMovementDuration(settings);
  let startedAt = null;

  function observe(timestamp) {
    if (startedAt === null) {
      startedAt = timestamp;
    }

    const elapsed = timestamp - startedAt;
    const timeProgress = Math.min(elapsed / movementMs, 1);
    drawMap(timeProgress * OBSERVED_DISTANCE);

    if (timeProgress < 1) {
      animationFrame = requestAnimationFrame(observe);
    } else {
      beginGuess(timestamp);
    }
  }

  animationFrame = requestAnimationFrame(observe);
}

// Start the three-second answer window and keep its shrinking bar in sync.
function beginGuess(timestamp) {
  phase = "guessing";
  answerDeadline = timestamp + ANSWER_TIME;
  timerTrack.hidden = false;
  gameMessage.textContent = "Where are they attacking?";
  drawMap();
  updateTouchControls();

  function updateTimer(now) {
    if (phase !== "guessing") {
      return;
    }

    const remaining = Math.max(0, answerDeadline - now);
    const fraction = remaining / ANSWER_TIME;
    timerFill.style.transform = `scaleX(${fraction})`;
    timerTrack.setAttribute("aria-valuenow", Math.ceil(remaining));

    if (remaining === 0) {
      if (gameMode === "duel") {
        finishDuelRound(now);
      } else {
        answerRound("");
      }
    } else {
      timerFrame = requestAnimationFrame(updateTimer);
    }
  }

  timerFrame = requestAnimationFrame(updateTimer);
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
    points: 0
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

  cancelAnimationFrame(timerFrame);
  phase = "reveal";
  updateTouchControls();
  feedbackProgress = 0;
  timerTrack.hidden = true;

  duelAnswers.forEach((answer, index) => {
    if (!answer.locked) {
      answer.guess = "";
      answer.answeredAt = answerDeadline;
    }
    answer.correct = answer.guess === targetZone;
    answer.points = answer.correct
      ? 100 + Math.round((Math.max(0, answerDeadline - answer.answeredAt) / ANSWER_TIME) * 100)
      : 0;
    duelScores[index] += answer.points;
    duelRoundResults[index].push(answer.correct);
  });
  updateScoreboard();

  const answerSummary = duelAnswers.map((answer, index) =>
    `Player ${index + 1}: ${answer.guess || "—"} (+${answer.points})`
  ).join(" · ");
  gameMessage.textContent = `${answerSummary}. Target: ${targetZone}.`;
  playResultSound(duelAnswers.some((answer) => answer.correct) ? "correct" : "wrong");
  startReplay();
}

// Resolve a click, key press, or timeout once and award points only for a correct guess.
function answerRound(guess) {
  if (phase !== "guessing" || gameMode !== "solo") {
    return;
  }

  const now = performance.now();
  if (now >= answerDeadline) {
    guess = "";
  }

  cancelAnimationFrame(timerFrame);
  phase = "reveal";
  updateTouchControls();
  answerGuess = guess;
  feedbackProgress = 0;
  timerTrack.hidden = true;

  const wasCorrect = guess === targetZone;
  const answerTimeMs = guess === ""
    ? null
    : Math.min(ANSWER_TIME, Math.max(0, now - (answerDeadline - ANSWER_TIME)));
  roundResults.push(wasCorrect);
  if (guess !== "") {
    answerTimes.push(answerTimeMs);
  }
  soloRoundRecords.push({
    round: currentRound,
    trick: currentTrick,
    correct: wasCorrect,
    answerTimeMs,
    targetZone
  });
  soloSpeedMultiplier = Math.min(
    SOLO_MAX_SPEED,
    Math.max(SOLO_MIN_SPEED, soloSpeedMultiplier + (wasCorrect ? -SOLO_SPEED_STEP : SOLO_SPEED_STEP))
  );
  let pointsEarned = 0;
  if (wasCorrect) {
    const timeLeft = Math.max(0, answerDeadline - now);
    pointsEarned = 100 + Math.round((timeLeft / ANSWER_TIME) * 100);
    score += pointsEarned;
    correctCount += 1;
  }
  earnedPoints = pointsEarned;
  updateScoreboard();

  playResultSound(guess === "" && now >= answerDeadline ? "timeout" : wasCorrect ? "correct" : "wrong");

  if (guess === "" && now >= answerDeadline) {
    gameMessage.textContent = `Time's up! The target was zone ${targetZone}.`;
  } else if (wasCorrect) {
    gameMessage.textContent = `Correct! +${pointsEarned} points. The target was zone ${targetZone}.`;
  } else {
    gameMessage.textContent = `Wrong! The target was zone ${targetZone}.`;
  }

  startReplay();
}

// Replay the same movement, then keep the answer drawing visible during the intermission.
function startReplay() {
  const startedAt = performance.now();
  function replay(timestamp) {
    const progress = Math.min((timestamp - startedAt) / REPLAY_TIME, 1);
    feedbackProgress = progress;
    drawMap(progress);

    if (progress < 1) {
      animationFrame = requestAnimationFrame(replay);
    } else {
      phase = "intermission";
      feedbackProgress = 1;
      drawMap(1);
      if (gameMode === "solo" && currentRound === 5) {
        gameMessage.textContent = "The rival coach has scouted you.";
      }
      nextRoundTimer = window.setTimeout(() => {
        boardFrame.classList.add("round-transition");
        nextRoundTimer = window.setTimeout(advanceGame, TRANSITION_MS);
      }, NEXT_ROUND_DELAY);
    }
  }

  animationFrame = requestAnimationFrame(replay);
}

// Move to the next round after the reveal, or show the final score after round eight.
function advanceGame() {
  if (currentRound === TOTAL_ROUNDS) {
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
    playAgainButton.focus();
    return;
  }

  currentRound += 1;
  startRound();
}

// Build the eight correct/incorrect marks shown at the end of a game.
function showRoundMarks(list, results) {
  list.replaceChildren();
  results.forEach((wasCorrect, index) => {
    const mark = document.createElement("li");
    mark.className = wasCorrect ? "round-mark correct" : "round-mark incorrect";
    mark.textContent = wasCorrect ? "✓" : "×";
    mark.setAttribute("aria-label", `Round ${index + 1}: ${wasCorrect ? "correct" : "incorrect"}`);
    list.append(mark);
  });
}

// Summarize only this Solo game's actual reads with transparent counts and averages.
function updateScoutingReport() {
  const trickStats = SOLO_TRICK_TYPES.map((trick) => {
    const records = soloRoundRecords.filter((record) => record.trick === trick);
    const correct = records.filter((record) => record.correct).length;
    // For ranking only, a timeout is slower than any answer; it is not an answer time.
    const averageTime = records.length
      ? records.reduce((total, record) => total + (record.answerTimeMs ?? ANSWER_TIME), 0) / records.length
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
}

// Start a clean game in the selected mode.
function startGame(mode = gameMode) {
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  cancelAnimationFrame(countdownFrame);
  window.clearTimeout(nextRoundTimer);
  phase = "start";
  prepareAudio();
  gameMode = mode;
  currentRound = 1;
  score = 0;
  correctCount = 0;
  answerTimes = [];
  roundResults = [];
  soloRoundRecords = [];
  soloTrickDeck = mode === "solo" ? shuffle(SOLO_TRICK_TYPES) : [];
  soloSpeedMultiplier = 1;
  currentTrick = "";
  blackoutEndProgress = 0;
  duelScores = [0, 0];
  duelRoundResults = [[], []];
  duelAnswers = [];
  targetZone = "";
  dots = [];
  answerGuess = "";
  earnedPoints = 0;
  feedbackProgress = 1;
  lastRouteProgress = null;
  boardFrame.classList.remove("sample-visible");
  boardFrame.classList.remove("round-transition");
  countdownOverlay.hidden = true;
  resultsScreen.hidden = true;
  soloResultsContent.hidden = false;
  duelResultsContent.hidden = true;
  startScreen.hidden = true;
  gameScreen.hidden = false;
  timerTrack.hidden = true;
  updateScoreboard();
  updateTouchControls();
  drawMap();
  startCountdown();
}

// Return to the title menu and resume its looping sample play.
function returnToMenu() {
  cancelAnimationFrame(animationFrame);
  cancelAnimationFrame(timerFrame);
  cancelAnimationFrame(countdownFrame);
  window.clearTimeout(nextRoundTimer);
  phase = "start";
  gameMode = "solo";
  currentRound = 1;
  lastRouteProgress = null;
  boardFrame.classList.add("sample-visible");
  boardFrame.classList.remove("round-transition");
  countdownOverlay.hidden = true;
  timerTrack.hidden = true;
  gameScreen.hidden = true;
  resultsScreen.hidden = true;
  soloResultsContent.hidden = false;
  duelResultsContent.hidden = true;
  startScreen.hidden = false;
  updateScoreboard();
  startSampleLoop();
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

// Keep each player's touch controls separate so two people can answer at once.
duelTouchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    submitDuelAnswer(Number(button.dataset.player), button.dataset.zone);
  });
});

// The A, B, and C keys are quick alternatives to clicking the zones.
document.addEventListener("keydown", (event) => {
  if (phase !== "guessing") {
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

// Connect the start and replay controls to a fresh eight-round game.
startButton.addEventListener("click", () => startGame("solo"));
duelButton.addEventListener("click", () => startGame("duel"));
playAgainButton.addEventListener("click", () => startGame("solo"));
rematchButton.addEventListener("click", () => startGame("duel"));
mainMenuButton.addEventListener("click", returnToMenu);
muteButton.addEventListener("click", () => {
  soundMuted = !soundMuted;
  updateMuteButton();
  if (!soundMuted) {
    prepareAudio();
    playTone(680, 0.1);
  }
});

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
resizeCanvas();
updateMuteButton();
drawMap();
updateTouchControls();
startSampleLoop();