// मैच स्टेट वेरिएबल्स (Cricket League 2 ओवर नियम)
let myRuns = 0, myWickets = 0, oppRuns = 0, oppWickets = 0;
let ballsBowled = 0;
let targetScore = 0;
let isBattingInnings = true;
let gameStarted = false;

// बॉल और शॉट फिजिक्स
let ballActive = false;
let ballStruck = false;
let swingingBat = false;
let shotAngle = 0;
let pitchAimX = 0;
let ballVelocity = { x: 0, y: 0, z: 0 };
let swingCurve = 0;

// हिंदी कमेंट्री आवाज
function commentate(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'hi-IN';
        utterance.rate = 1.1;
        window.speechSynthesis.speak(utterance);
    }
}

// 1. 3D सीन और दिन का ब्राइट स्टेडियम (Cricket League लुक)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x56ccf2); // साफ नीला आसमान
scene.fog = new THREE.Fog(0x56ccf2, 60, 160);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 4.0, 13.5);
camera.lookAt(0, 1.0, -5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('canvas-wrap').appendChild(renderer.domElement);

// सूरज की रोशनी (Daylight Shadows)
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x2e7d32, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffde7, 1.0);
sunLight.position.set(25, 45, 20);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
scene.add(sunLight);

// 2. स्टेडियम मैदान, घास की पट्टियां और दर्शक दीर्घा
const fieldGeo = new THREE.CircleGeometry(65, 64);
const fieldMat = new THREE.MeshLambertMaterial({ color: 0x2e8b57 });
const field = new THREE.Mesh(fieldGeo, fieldMat);
field.rotation.x = -Math.PI / 2;
field.receiveShadow = true;
scene.add(field);

// अंदरूनी 30-यार्ड सर्कल और बाउंड्री रोप
const innerCircleGeo = new THREE.RingGeometry(28, 28.2, 64);
const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
const innerCircle = new THREE.Mesh(innerCircleGeo, whiteMat);
innerCircle.rotation.x = -Math.PI / 2;
innerCircle.position.y = 0.02;
scene.add(innerCircle);

const boundaryGeo = new THREE.TorusGeometry(62, 0.35, 12, 64);
const boundaryMat = new THREE.MeshLambertMaterial({ color: 0xff3d00 });
const boundaryRope = new THREE.Mesh(boundaryGeo, boundaryMat);
boundaryRope.rotation.x = Math.PI / 2;
boundaryRope.position.y = 0.2;
scene.add(boundaryRope);

// 3D स्टेडियम स्टैंड्स (नीले और पीले रंग के)
const lowerStandGeo = new THREE.CylinderGeometry(72, 64, 10, 64, 1, true);
const lowerStandMat = new THREE.MeshLambertMaterial({ color: 0x1565c0, side: THREE.BackSide });
const lowerStand = new THREE.Mesh(lowerStandGeo, lowerStandMat);
lowerStand.position.y = 5;
scene.add(lowerStand);

const upperStandGeo = new THREE.CylinderGeometry(80, 72, 10, 64, 1, true);
const upperStandMat = new THREE.MeshLambertMaterial({ color: 0xffb300, side: THREE.BackSide });
const upperStand = new THREE.Mesh(upperStandGeo, upperStandMat);
upperStand.position.y = 14;
scene.add(upperStand);

// 3. असली क्रिकेट पिच और क्रीज लाइनें
const pitchGeo = new THREE.BoxGeometry(3.4, 0.06, 22.5);
const pitchMat = new THREE.MeshLambertMaterial({ color: 0xe0c097 });
const pitch = new THREE.Mesh(pitchGeo, pitchMat);
pitch.position.y = 0.03;
pitch.receiveShadow = true;
scene.add(pitch);

function addCreaseLine(z, width = 3.4) {
    const geo = new THREE.BoxGeometry(width, 0.07, 0.08);
    const mesh = new THREE.Mesh(geo, whiteMat);
    mesh.position.set(0, 0.04, z);
    scene.add(mesh);
}
addCreaseLine(8.5);
addCreaseLine(-8.5);

// 4. स्टंप्स और बेल्स
let stumpsBatsman = [];
function buildWickets(zPos, saveRef = false) {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0xd88c4a });
    const stumpGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.35, 12);

    [-0.26, 0, 0.26].forEach(x => {
        const s = new THREE.Mesh(stumpGeo, woodMat);
        s.position.set(x, 0.67, zPos);
        s.castShadow = true;
        group.add(s);
        if (saveRef) stumpsBatsman.push(s);
    });
    scene.add(group);
}
buildWickets(9.6, true);
buildWickets(-9.6, false);

// 5. बॉलिंग टप्पा मार्कर (Pitch Target Ring)
const markerGeo = new THREE.RingGeometry(0.25, 0.42, 32);
const markerMat = new THREE.MeshBasicMaterial({ color: 0xff1744, side: THREE.DoubleSide });
const pitchMarker = new THREE.Mesh(markerGeo, markerMat);
pitchMarker.rotation.x = -Math.PI / 2;
pitchMarker.position.set(0, 0.08, 5.5);
pitchMarker.visible = false;
scene.add(pitchMarker);

// 6. 3D खिलाड़ी मॉडल (बैट्समैन, बॉलर और विकेटकीपर)
function createCricketer(jerseyHex, helmetHex, x, z) {
    const group = new THREE.Group();

    // धड़ (Jersey)
    const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.28, 1.05, 16),
        new THREE.MeshLambertMaterial({ color: jerseyHex })
    );
    torso.position.y = 1.25;
    torso.castShadow = true;
    group.add(torso);

    // सिर और हेलमेट/कैप
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        new THREE.MeshLambertMaterial({ color: helmetHex })
    );
    head.position.y = 2.02;
    head.castShadow = true;
    group.add(head);

    // पैर (पैड्स के साथ)
    const padMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const legGeo = new THREE.CylinderGeometry(0.13, 0.11, 0.75, 12);
    const legL = new THREE.Mesh(legGeo, padMat);
    legL.position.set(-0.15, 0.38, 0);
    const legR = new THREE.Mesh(legGeo, padMat);
    legR.position.set(0.15, 0.38, 0);
    group.add(legL, legR);

    group.position.set(x, 0, z);
    scene.add(group);
    return group;
}

const striker = createCricketer(0x0277bd, 0x01579b, 0.65, 8.3); // नीली इंडिया जर्सी
const bowler = createCricketer(0xfbc02d, 0x2e7d32, -0.4, -12.0); // पीली ऑस्ट्रेलिया जर्सी
const keeper = createCricketer(0xfbc02d, 0x2e7d32, 0, 11.2); // विकेटकीपर

// 3D बैट
const batGroup = new THREE.Group();
const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 1.15, 0.1),
    new THREE.MeshLambertMaterial({ color: 0xd7a86e })
);
blade.position.y = -0.55;
const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.45, 12),
    new THREE.MeshLambertMaterial({ color: 0x212121 })
);
handle.position.y = 0.2;
batGroup.add(blade, handle);
batGroup.position.set(0.45, 1.35, 8.1);
scene.add(batGroup);

// क्रिकेट बॉल
const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 20, 20),
    new THREE.MeshLambertMaterial({ color: 0xffffff })
);
ball.castShadow = true;
scene.add(ball);

// मैच शुरू करना
function startMatch() {
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('top-hud').style.display = 'flex';
    document.getElementById('speed-gun').style.display = 'block';
    document.getElementById('batting-ui').style.display = 'flex';
    gameStarted = true;
    showFeedback("मैच शुरू! आपकी बैटिंग");
    setTimeout(() => startBowlerRunup('normal'), 1800);
}

// शॉट की दिशा चुनना
function aimShot(angle, btn) {
    shotAngle = angle;
    document.querySelectorAll('#batting-ui .pad-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

// बॉलिंग टप्पा खिसकाना
function moveMarker(deltaX) {
    if (deltaX === 0) {
        pitchAimX = 0;
    } else {
        pitchAimX = Math.max(-0.8, Math.min(0.8, pitchAimX + deltaX));
    }
    pitchMarker.position.x = pitchAimX;
}

function showFeedback(text, speak = true) {
    const banner = document.getElementById('feedback-banner');
    banner.innerText = text;
    banner.style.transform = "scale(1.15)";
    setTimeout(() => banner.style.transform = "scale(1)", 250);
    if (speak) commentate(text);
}

function addBallDot(label, color) {
    const history = document.getElementById('ball-history');
    if (history.children.length >= 6) history.innerHTML = '';
    const dot = document.createElement('div');
    dot.className = 'dot';
    dot.style.background = color;
    dot.style.color = '#fff';
    dot.innerText = label;
    history.appendChild(dot);
}

// बॉलर रन-अप और डिलीवरी
function startBowlerRunup(deliveryType) {
    if (ballActive) return;
    resetStumps();
    bowler.position.z = -13.5;

    const runInterval = setInterval(() => {
        bowler.position.z += 0.45;
        if (bowler.position.z >= -8.6) {
            clearInterval(runInterval);
            releaseDelivery(deliveryType);
        }
    }, 25);
}

function deliverBall(type) {
    if (ballActive || isBattingInnings) return;
    startBowlerRunup(type);
}

function releaseDelivery(type) {
    ball.position.set(-0.3, 1.9, -8.5);
    ballActive = true;
    ballStruck = false;
    document.getElementById('feedback-banner').innerText = "";

    let zSpeed = 0.30 + Math.random() * 0.06;
    let kmh = Math.floor(128 + Math.random() * 18);
    swingCurve = 0;

    if (type === 'yorker') { zSpeed = 0.39; kmh = 148; }
    if (type === 'inswing') { swingCurve = 0.0045; kmh = 136; }
    if (type === 'outswing') { swingCurve = -0.0045; kmh = 134; }

    document.getElementById('ball-speed').innerText = kmh;

    let targetX = isBattingInnings ? (Math.random() - 0.5) * 0.5 : pitchAimX;
    ballVelocity = {
        x: (targetX - ball.position.x) * 0.035,
        y: -0.055,
        z: zSpeed
    };
}

// बैटिंग शॉट खेलना
function playShot(isLoft) {
    if (swingingBat || !isBattingInnings) return;
    swingingBat = true;
    batGroup.rotation.x = -Math.PI / 1.8;
    batGroup.rotation.z = shotAngle * 0.8;

    // टाइमिंग चेक (बॉल बैट के ज़ोन में है या नहीं)
    if (ballActive && !ballStruck && ball.position.z > 6.6 && ball.position.z < 8.7) {
        ballStruck = true;
        let diff = Math.abs(ball.position.z - 7.8);

        ballVelocity.z = isLoft ? -0.65 : -0.52;
        ballVelocity.y = isLoft ? 0.34 : 0.12;
        ballVelocity.x = shotAngle * 0.65 + (Math.random() - 0.5) * 0.15;

        if (diff < 0.25 && isLoft) {
            recordRuns(6, "परफेक्ट टाइमिंग! छक्का 6 रन!", "#ff3d00");
        } else if (diff < 0.55) {
            recordRuns(4, "शानदार शॉट! चौका 4 रन!", "#00c853");
        } else {
            recordRuns(2, "अच्छा शॉट! 2 रन", "#0288d1");
        }
    }

    setTimeout(() => {
        batGroup.rotation.x = 0;
        batGroup.rotation.z = 0;
        swingingBat = false;
    }, 350);
}

function recordRuns(r, msg, dotColor) {
    if (isBattingInnings) {
        myRuns += r;
        document.getElementById('my-score').innerText = `${myRuns}/${myWickets}`;
    } else {
        oppRuns += r;
        document.getElementById('opp-score').innerText = `${oppRuns}/${oppWickets} (लक्ष्य ${targetScore})`;
    }
    addBallDot(r, dotColor);
    showFeedback(msg);
}

function resetStumps() {
    stumpsBatsman.forEach(s => {
        s.rotation.set(0, 0, 0);
        s.position.y = 0.67;
    });
}

function shatterStumps() {
    stumpsBatsman.forEach((s, idx) => {
        s.rotation.x = (idx - 1) * 0.6;
        s.rotation.z = (idx === 1) ? 0.8 : -0.5;
        s.position.y = 0.3;
    });
}

// हर गेंद के बाद ओवर और पारी का हिसाब
function completeBall() {
    ballActive = false;
    ballsBowled++;
    let ov = Math.floor(ballsBowled / 6) + "." + (ballsBowled % 6);
    document.getElementById('overs-display').innerText = `ओवर: ${ov} / 2.0`;

    // अगर दूसरी पारी में लक्ष्य हासिल हो गया
    if (!isBattingInnings && oppRuns >= targetScore) {
        showFeedback("विरोधी टीम जीत गई!");
        setTimeout(() => location.reload(), 4000);
        return;
    }

    // 2 ओवर (12 गेंदें) या 2 विकेट पूरे होने पर पारी खत्म
    if (ballsBowled >= 12 || (isBattingInnings && myWickets >= 2) || (!isBattingInnings && oppWickets >= 2)) {
        if (isBattingInnings) {
            isBattingInnings = false;
            targetScore = myRuns + 1;
            ballsBowled = 0;
            document.getElementById('ball-history').innerHTML = '';
            document.getElementById('status-display').innerText = "2nd पारी - बॉलिंग";
            document.getElementById('opp-score').innerText = `0/0 (लक्ष्य ${targetScore})`;
            document.getElementById('batting-ui').style.display = 'none';
            document.getElementById('bowling-ui').style.display = 'flex';
            pitchMarker.visible = true;

            // कैमरा बॉलिंग एंड पर शिफ्ट करें
            camera.position.set(0, 4.8, -14.5);
            camera.lookAt(0, 1.0, 6);
            showFeedback(`पारी समाप्त! लक्ष्य: ${targetScore} रन`);
        } else {
            if (oppRuns < targetScore - 1) {
                showFeedback("बधाई हो! आप मैच जीत गए! 🏆");
            } else {
                showFeedback("मैच टाई हो गया!");
            }
            setTimeout(() => location.reload(), 4500);
        }
        return;
    }

    if (isBattingInnings) {
        setTimeout(() => startBowlerRunup('normal'), 2000);
    }
}

// मुख्य 3D एनिमेशन लूप
function animate() {
    requestAnimationFrame(animate);

    if (ballActive) {
        ball.position.z += ballVelocity.z;
        ball.position.y += ballVelocity.y;
        ball.position.x += ballVelocity.x;

        if (!ballStruck) {
            ballVelocity.x += swingCurve;
        }

        // पिच पर टप्पा और बाउंस
        if (ball.position.y <= 0.16) {
            ball.position.y = 0.16;
            ballVelocity.y = Math.abs(ballVelocity.y) * 0.72;
        } else {
            ballVelocity.y -= 0.0065;
        }

        // विरोधी AI बैट्समैन का शॉट (जब आपकी बॉलिंग हो)
        if (!isBattingInnings && !ballStruck && ball.position.z > 7.4 && ball.position.z < 8.2) {
            if (Math.abs(ball.position.x) > 0.32 && Math.random() > 0.25) {
                ballStruck = true;
                ballVelocity.z = -0.45;
                ballVelocity.y = 0.18;
                ballVelocity.x = (Math.random() - 0.5) * 0.6;
                let aiScore = Math.random() > 0.7 ? 4 : 1;
                recordRuns(aiScore, aiScore === 4 ? "विरोधी का चौका!" : "1 रन लिया", aiScore === 4 ? "#00c853" : "#0288d1");
            }
        }

        // विकेट या डॉट बॉल चेक
        if (ball.position.z > 9.6 && !ballStruck) {
            if (Math.abs(ball.position.x) < 0.34) {
                shatterStumps();
                if (isBattingInnings) {
                    myWickets++;
                    document.getElementById('my-score').innerText = `${myRuns}/${myWickets}`;
                } else {
                    oppWickets++;
                    document.getElementById('opp-score').innerText = `${oppRuns}/${oppWickets} (लक्ष्य ${targetScore})`;
                }
                addBallDot("W", "#d50000");
                showFeedback("क्लीन बोल्ड! आउट!");
            } else {
                addBallDot("0", "#616161");
                showFeedback("डॉट बॉल!");
            }
            completeBall();
        }

        // बाउंड्री की तरफ शॉट जाने पर अगली गेंद
        if (ballStruck && (ball.position.z < -32 || Math.abs(ball.position.x) > 32)) {
            completeBall();
        }
    }

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
