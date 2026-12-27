# Agam Singh Bhatia, portfolio

**Live: https://agambhatia.vercel.app/**

A portfolio you can play with. Spin a 3D wheel to pick a project, scroll through the project cards, and try a small working demo of each one.

Built with Vite, Three.js, GSAP ScrollTrigger, Lenis and the View Transitions API. No framework.

## Run it

```
npm install
npm run dev
```

## Where things are

| What | File |
| --- | --- |
| Project text, facts, links, skills | `src/data.js` |
| 3D project wheel | `src/wheel.js` |
| Scroll scenes, project pages, wheel menu | `src/main.js` |
| The six small demos | `src/toys.js` |
| Hindi matrix rain | `src/rain.js` |
| Colours and layout | `src/style.css` |
| Screenshots and resumes | `public/` |

## Change the photo

Replace `public/img/agam-lit.webp` with another cut-out photo that has a transparent background.

## Accessibility

Everything works with a keyboard. With reduced motion turned on, the scroll scenes become a normal page. Without WebGL, the wheel is a flat drawing.

## Credits

Three.js and Lenis (MIT), GSAP (standard no-charge licence), Gabarito and Onest fonts (SIL Open Font License).
