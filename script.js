
// ==========================================
// THE ALIF ARCHIVE — INTERACTIONS
// ==========================================


// 1. INTRO TYPING EFFECT
const introText = document.getElementById("introText");
const enterButton = document.getElementById("enterButton");
const introScreen = document.getElementById("introScreen");
const mainWebsite = document.getElementById("mainWebsite");

const introMessage = "Some people are worth documenting.\nThis one happens to be you.";

let introIndex = 0;

function typeIntro() {
    if (introIndex < introMessage.length) {
        const char = introMessage.charAt(introIndex);

        introText.innerHTML += char === "\n" ? "<br>" : char;
        introIndex++;

        setTimeout(typeIntro, 65);
    } else {
        if (enterButton) {
            enterButton.classList.add("visible");
        }
    }
}

if (introText) {
    typeIntro();
}

if (enterButton) {
    enterButton.addEventListener("click", () => {
        mainWebsite.classList.remove("hidden");
        introScreen.style.display = "none";

        window.scrollTo({
            top: 0,
            behavior: "instant"
        });

        document.querySelectorAll(".reveal-on-scroll").forEach((item) => {
            item.classList.add("visible");
        });
    });
}


// 2. REVEAL ELEMENTS WHEN SCROLLING
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, {
    threshold: 0.15
});

document.querySelectorAll(".reveal-on-scroll").forEach((element) => {
    revealObserver.observe(element);
});


// 3. ARCHIVE CARDS — HIDDEN MESSAGES
const archiveMessages = {
    "linkin-park": "A soundtrack for someone who probably has a song for every kind of mood.",
    "cars": "Classic cars. Old engines. Timeless taste. Some things just get better with age.",
    "motorcycles": "A little bit of noise, a little bit of freedom, and a whole lot of character.",
    "books": "For the endless curiosity and the random facts that somehow always find their way into conversations.",
    "jazz": "A reminder that not everything has to be loud to have character."
};

const hiddenMessage = document.getElementById("hiddenMessage");
const messageText = document.getElementById("messageText");
const closeMessage = document.getElementById("closeMessage");

document.querySelectorAll(".archive-card").forEach((card) => {
    card.addEventListener("click", () => {
        const message = card.dataset.message || archiveMessages[card.dataset.category];

        if (message && hiddenMessage && messageText) {
            messageText.textContent = message;
            hiddenMessage.classList.remove("hidden");
        }
    });
});

if (closeMessage) {
    closeMessage.addEventListener("click", () => {
        hiddenMessage.classList.add("hidden");
    });
}


// 4. MUSIC PLAYER
const musicPlayer = document.getElementById("musicPlayer");
const playMusic = document.getElementById("playMusic");
const musicStatus = document.getElementById("musicStatus");
const trackButtons = document.querySelectorAll(".track");

const tracks = [
    {
        name: "LINKIN PARK",
        src: "somewhere i belong.mp3"
    },
    {
        name: "THE OLDIES CORNER",
        src: "cant take my eyes off you.mp3"
    },
    {
        name: "TOM'S JAZZ LOUNGE",
        src: "Tom_s_Jazz_Lounge.mp3"
    }
];

let currentTrack = 2;

function loadTrack(index) {
    if (!musicPlayer) return;

    currentTrack = index;
    musicPlayer.src = tracks[index].src;

    const title = document.getElementById("nowPlayingTitle");

    if (title) {
        title.textContent = tracks[index].name;
    }

    if (musicStatus) {
        musicStatus.textContent = `${tracks[index].name} — READY`;
    }

    trackButtons.forEach((button) => {
        button.classList.toggle(
            "active",
            Number(button.dataset.track) === index
        );
    });
}

if (playMusic && musicPlayer) {
    playMusic.addEventListener("click", async () => {
        if (musicPlayer.paused) {
            try {
                await musicPlayer.play();

                playMusic.textContent = "Ⅱ PAUSE MUSIC";

                if (musicStatus) {
                    musicStatus.textContent = `NOW PLAYING: ${tracks[currentTrack].name}`;
                }

            } catch (error) {
                if (musicStatus) {
                    musicStatus.textContent = "MUSIC FILE NOT FOUND — CHECK YOUR FILE NAMES.";
                }
            }

        } else {
            musicPlayer.pause();
            playMusic.textContent = "▶ PLAY";

            if (musicStatus) {
                musicStatus.textContent = "MUSIC PAUSED";
            }
        }
    });
}

trackButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const index = Number(button.dataset.track);

        if (index >= 0 && index < tracks.length) {
            loadTrack(index);

            if (musicPlayer) {
                musicPlayer.pause();
                playMusic.textContent = "▶ PLAY";
            }
        }
    });
});

if (musicPlayer) {
    musicPlayer.addEventListener("ended", () => {
        playMusic.textContent = "▶ PLAY";

        if (musicStatus) {
            musicStatus.textContent = "TRACK FINISHED";
        }
    });

    musicPlayer.addEventListener("error", () => {
        if (musicStatus) {
            musicStatus.textContent = "MUSIC FILE NOT FOUND — CHECK YOUR FILE NAMES.";
        }
    });
}

loadTrack(2);


// 5. BIRTHDAY CANDLE
const flame = document.getElementById("flame");
const wishText = document.getElementById("wishText");
const blowButton = document.getElementById("blowButton");
const tapButton = document.getElementById("tapButton");
const birthdayReveal = document.getElementById("birthdayReveal");

let candleBlown = false;
let audioStream = null;
let audioContext = null;

function extinguishCandle() {
    if (candleBlown) return;

    candleBlown = true;

    if (flame) {
        flame.classList.add("out");
    }

    if (wishText) {
        wishText.textContent = "Wish made. Here's to another chapter.";
    }

    if (birthdayReveal) {
        birthdayReveal.classList.remove("hidden");

        birthdayReveal.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    createConfetti();

    if (audioStream) {
        audioStream.getTracks().forEach((track) => track.stop());
        audioStream = null;
    }

    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }
}


// Tap fallback
if (tapButton) {
    tapButton.addEventListener("click", extinguishCandle);
}


// Microphone blow detection
if (blowButton) {
    blowButton.addEventListener("click", async () => {
        if (candleBlown) return;

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            if (wishText) {
                wishText.textContent = "Microphone unavailable. Tap the candle instead!";
            }
            return;
        }

        try {
            audioStream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            audioContext = new AudioContext();

            const microphone = audioContext.createMediaStreamSource(audioStream);
            const analyser = audioContext.createAnalyser();

            analyser.fftSize = 1024;
            microphone.connect(analyser);

            const data = new Uint8Array(analyser.fftSize);
            let blowDuration = 0;

            if (wishText) {
                wishText.textContent = "Now blow into your microphone...";
            }

            function detectBlow() {
                if (candleBlown) return;

                analyser.getByteTimeDomainData(data);

                let sum = 0;

                for (let i = 0; i < data.length; i++) {
                    const normalized = (data[i] - 128) / 128;
                    sum += normalized * normalized;
                }

                const volume = Math.sqrt(sum / data.length);

                if (volume > 0.12) {
                    blowDuration++;
                } else {
                    blowDuration = Math.max(0, blowDuration - 1);
                }

                if (blowDuration > 18) {
                    extinguishCandle();
                    return;
                }

                requestAnimationFrame(detectBlow);
            }

            detectBlow();

        } catch (error) {
            if (wishText) {
                wishText.textContent = "Microphone access denied. Tap the candle instead!";
            }
        }
    });
}


// 6. CONFETTI EFFECT
function createConfetti() {
    const colors = ["#7b2638", "#d4b48c", "#26221f", "#a58b6b", "#e8dfcf"];

    for (let i = 0; i < 70; i++) {
        const confetti = document.createElement("div");

        confetti.classList.add("confetti");
        confetti.style.left = Math.random() * 100 + "vw";

        confetti.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        confetti.style.animationDuration = (2 + Math.random() * 3) + "s";
        confetti.style.animationDelay = Math.random() * 1.5 + "s";

        document.body.appendChild(confetti);

        setTimeout(() => {
            confetti.remove();
        }, 6000);
    }
}


// 7. OPEN THE LETTER
const envelope = document.getElementById("envelope");
const openLetter = document.getElementById("openLetter");
const letterContent = document.getElementById("letterContent");

if (openLetter) {
    openLetter.addEventListener("click", () => {
        if (openLetter.disabled) return;

        if (envelope) {
            envelope.classList.toggle("opened");
        }

        if (letterContent) {
            letterContent.classList.toggle("hidden");
        }

        openLetter.textContent =
            letterContent && !letterContent.classList.contains("hidden")
                ? "CLOSE LETTER"
                : "OPEN LETTER";
    });
}


// 8. CLOSE HIDDEN MESSAGE WHEN CLICKING OUTSIDE
if (hiddenMessage) {
    hiddenMessage.addEventListener("click", (event) => {
        if (event.target === hiddenMessage) {
            hiddenMessage.classList.add("hidden");
        }
    });
}


// 9. CURRENT YEAR
const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


// ==========================================
// 10. PERSONAL LETTER — SOUNDTRACK
// ==========================================

const letterMusic = document.getElementById("letterMusic");
const playLetterMusic = document.getElementById("playLetterMusic");
const letterMusicStatus = document.getElementById("letterMusicStatus");
const openLetterButton = document.getElementById("openLetter");
const letterHint = document.getElementById("letterHint");

if (letterMusic && playLetterMusic && openLetterButton) {

    letterMusic.loop = true;
    openLetterButton.disabled = true;

    playLetterMusic.addEventListener("click", async () => {

        if (letterMusic.paused) {
            try {
                await letterMusic.play();

                playLetterMusic.textContent = "Ⅱ PAUSE MUSIC";

                if (letterMusicStatus) {
                    letterMusicStatus.textContent = "NOW PLAYING — SEMPURNA";
                }

                openLetterButton.disabled = false;

                if (letterHint) {
                    letterHint.textContent =
                        "THE MUSIC IS PLAYING. OPEN YOUR LETTER WHEN READY.";
                }

            } catch (error) {
                if (letterMusicStatus) {
                    letterMusicStatus.textContent =
                        "COULDN'T PLAY — PLEASE TRY AGAIN.";
                }
            }

        } else {
            letterMusic.pause();

            playLetterMusic.textContent = "▶ RESUME MUSIC";

            if (letterMusicStatus) {
                letterMusicStatus.textContent = "MUSIC PAUSED";
            }
        }
    });
}


console.log("THE ALIF ARCHIVE is ready.");
