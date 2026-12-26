# Animation Vocabulary: Name the Effect

Use when the owner or a client describes motion loosely ("yang mantul pas
muncul", "geser ke samping lalu hilang") and the work needs the exact term for
a brief, prompt, review, or library search. This file only names effects;
whether to animate and the numbers live in [motion-craft.md](motion-craft.md),
Motion API in [motion-library.md](motion-library.md), GSAP API in the `gsap-*`
skills.

Term set curated from Emil Kowalski's `animation-vocabulary` skill (MIT,
`emilkowalski/skills`, 2026-12-17) and rewritten; Indonesian cues added.

## How to answer

Lead with the term and one line of meaning. If two terms compete, give the
best match first and one alternate with the difference. If nothing fits, say
it is an approximation and describe it with these terms ("a stagger of scale-in
entrances"); do not invent a name. Name only; do not start designing.

## Reverse lookup

| Described as | Term | Not to confuse with |
| --- | --- | --- |
| muncul pelan, memudar masuk/keluar | **Fade in / out** (opacity) | Crossfade: two elements swap in one spot |
| meluncur masuk dari tepi | **Slide in** | Direction-aware transition: direction follows navigation |
| membesar dari kecil saat muncul | **Scale in** (from slightly smaller, never zero) | Pop in: adds one slight overshoot |
| mantul sedikit pas muncul | **Pop in** (one slight overshoot, then rest) | Bounce: repeated rebounds before settling |
| terbuka pelan seperti tirai | **Reveal** (clip-path or mask) | Accordion: height changes |
| muncul satu per satu berurutan | **Stagger** | Orchestration: several different animations timed as one |
| tumbuh dari tombol yang diklik | **Origin-aware animation** (`transform-origin` at the trigger) | Scale in from center, the CSS default |
| gambar/bentuk berubah jadi bentuk lain | **Morph** | Shared element transition: an element travels to a new place |
| thumbnail melebar jadi halaman detail | **Shared element transition** (`layoutId`, View Transition name) | Layout animation: same element, new size or position |
| ukuran/posisi berubah halus, tidak loncat | **Layout animation** | Snap: instant change |
| panel buka-tutup ke bawah | **Accordion / collapse** | Reveal |
| maju geser kiri, mundur geser kanan | **Direction-aware transition** | Page transition: any route change animation |
| ikut bergerak saat scroll | **Scroll-driven animation** | Scroll reveal: plays once on entering view |
| muncul saat elemen masuk layar | **Scroll reveal** | Parallax: layers move at different speeds |
| latar dan depan beda kecepatan scroll | **Parallax** (multi-layer depth case of scroll-driven animation) | Scroll-driven animation: any animation scrubbed by scroll |
| tombol mengecil sedikit saat ditekan | **Press / tap feedback** (subtle scale-down) | Ripple: circle spreading from the tap point |
| tahan tombol sampai penuh baru jalan | **Hold to confirm** | Long-press menu |
| tarik kartu untuk menutup | **Swipe to dismiss** | Drag to reorder |
| ditarik melewati batas lalu memantul balik | **Rubber-banding** | Bounce easing |
| geser kiri-kanan cepat saat salah | **Shake / wiggle** (error) | Pulse: repeating attention cue |
| bisa dibalik di tengah jalan tanpa loncat | **Interruptible animation** (transition or spring) | Keyframes: restart from the first frame |
| terlempar tetap meluncur sebentar | **Momentum** (carries velocity) | Inertia/decay: the deceleration model |
| terasa berat / ringan / kenyal | **Spring** with stiffness, damping, mass | Easing curve with fixed duration |
| cepat di awal, pelan di akhir | **Ease-out** (UI default) | Ease-in: slow start, feels laggy |
| pelan-cepat-pelan saat pindah posisi | **Ease-in-out** | Linear: spinners, progress, marquees only |
| teks berjalan terus | **Marquee** | Ticker: digits rolling to a value |
| angka bergulir menuju nilai | **Number ticker** (with **tabular numbers**) | Text morph: characters change one by one |
| teks berubah per huruf | **Text morph** | Typewriter: characters appear one at a time |
| kotak abu berkilau saat loading | **Skeleton / shimmer** | Spinner |
| garis SVG tergambar sendiri | **Line drawing** (stroke dash) | Reveal |
| geser pembatas membandingkan dua foto | **Before / after slider** (clip-path) | Crossfade |
| melayang naik-turun pelan terus | **Float** (vertical bobbing loop) | Idle animation: any subtle ambient loop |
| membesar-kecil pelan berulang, menenangkan | **Breathing** (slow ambient scale/opacity loop) | Pulse: rhythmic cue drawing attention to status |
| berdenyut untuk menarik perhatian | **Pulse** (attention or status cue) | Breathing: calm, decorative |
| bolak-balik maju lalu mundur | **Alternate (yoyo)** loop | Loop restarting from the start |
| patah-patah, tersendat | **Jank / dropped frames** | Stepped animation, which is intentional |

## Concepts worth naming in a review

- **Frequency of use:** the more often it plays, the shorter and quieter it is.
- **Spatial consistency:** an element keeps its identity across states.
- **Perceived performance:** motion that makes waiting feel shorter.
- **Anticipation / follow-through / squash and stretch:** classic principles;
  in UI, use them only with a playful personality (`motion-craft.md` §4).
- **Compositing / layout thrashing / will-change:** see `motion-craft.md` §8
  and [motion-library.md](motion-library.md) Performance.
