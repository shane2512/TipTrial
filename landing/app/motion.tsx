"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function trail(canvas: HTMLCanvasElement, progress: number) {
  const ctx = canvas.getContext("2d")!;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.clearRect(0, 0, w, h);
  const zoom = Math.max(0, (progress - 0.74) / 0.26) ** 3;
  const x = w * ((w <= 650 ? 0.13 : 0.29) * (1 - zoom) + 0.5 * zoom);
  const unit = h / 30;
  for (let i = 0; i < 32; i++) {
    const y = i * unit - ((progress * 60) % 1) * unit;
    const depth = y / h;
    const index = i + Math.floor(progress * 60);
    const width = (w <= 650 ? 27 : 58) * (1 + zoom * depth ** 2 * 30);
    const weight = Math.min(1, Math.max(0, (progress - 0.14) * 9));
    const height = Math.max(2, unit * (0.42 * weight + zoom * depth * 0.4));
    ctx.globalAlpha =
      Math.max(0, Math.min(1, 1.35 - Math.abs(depth - 0.5) * 3.3)) *
      (1 - 0.65 * zoom);
    ctx.fillStyle = "#eee";
    const start = x - width / 2 + Math.cos(depth * 6) * w * 0.016;
    const end = start + width * (index % 9 === 0 && zoom < 0.01 ? 2 : 1);
    ctx.beginPath();
    for (let j = start; j < end; j += 4.5) {
      for (let k = 0; k < height; k += 4.5) {
        ctx.moveTo(j + 2, y + k);
        ctx.arc(j, y + k, 1 + weight, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    if (index % 9 === 0 && zoom < 0.01 && w > 650) {
      ctx.font = "10px Arial";
      ctx.fillText(
        "DAY " + String(index / 9 + 1).padStart(2, "0"),
        x - w * 0.16,
        y + 4,
      );
    }
  }
}

export default function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const main = document.querySelector("main")!;
    const video = document.querySelector("video")!;
    const canvas = document.querySelector("canvas")!;
    const menu = document.querySelector("details")!;
    const sound = document.querySelector("#sound")!;
    let audio: AudioContext | undefined;
    function beep() {
      if (!audio || sound.getAttribute("aria-pressed") !== "true") return;
      const tone = audio.createOscillator(),
        volume = audio.createGain();
      tone.connect(volume).connect(audio.destination);
      tone.frequency.value = 520;
      volume.gain.setValueAtTime(0.045, audio.currentTime);
      volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.1);
      tone.start();
      tone.stop(audio.currentTime + 0.11);
    }
    const click = (event: MouseEvent) => {
      const el = event.target as Element;
      if (!el.closest("summary")) menu.open = false;
      if (el.closest("#sound")) {
        audio ??= new AudioContext();
        sound.setAttribute(
          "aria-pressed",
          String(sound.getAttribute("aria-pressed") !== "true"),
        );
      }
      if (el.closest("a,button,summary")) beep();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") menu.open = false;
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      main.classList.add("motion");
      const pointer = document.querySelector(".pointer")!;
      const follow = (e: PointerEvent) =>
        gsap.set(pointer, { x: e.clientX - 14, y: e.clientY - 14 });
      window.addEventListener("pointermove", follow);
      gsap.set(pointer, {
        x: innerWidth * 0.49 - 14,
        y: innerHeight * 0.59 - 14,
      });
      gsap.to(video, {
        opacity: 0,
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom 60%",
          scrub: true,
        },
      });
      const lenis = new Lenis({
        lerp: 0.08,
        wheelMultiplier: 0.9,
        anchors: true,
        autoRaf: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      });
      observer.observe(video);
      gsap.to("h1 g", {
        y: -276,
        stagger: 0.065,
        ease: "power2.inOut",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom 24%",
          scrub: 0.4,
        },
      });
      gsap.to(".hero", {
        backgroundColor: "#191919",
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom 45%",
          scrub: true,
        },
      });
      gsap.to("#features", {
        backgroundImage: "linear-gradient(#191919,#171717)",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom 45%",
          scrub: true,
        },
      });
      const process = gsap.timeline({
        scrollTrigger: {
          trigger: "#process",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
          onRefresh: (self) => trail(canvas, self.progress),
        },
      });
      const clock = { p: 0 };
      process
        .to(
          clock,
          {
            p: 1,
            duration: 5,
            ease: "none",
            onUpdate: () => trail(canvas, clock.p),
          },
          0,
        )
        .to("#process .stage", { "--x": "20%", duration: 5 }, 0);
      gsap.utils.toArray<HTMLElement>(".scene").forEach((el, i) => {
        process
          .fromTo(
            el,
            { opacity: i ? 0 : 1, y: i ? 28 : 0 },
            { opacity: 1, y: 0, duration: 0.2 },
            i,
          )
          .to(el, { opacity: 0, y: -20, duration: 0.19 }, i + 0.8);
        const span = el.querySelector("span");
        if (span)
          process.fromTo(
            span,
            { opacity: 0.12 },
            { opacity: 1, duration: 0.42 },
            i + 0.24,
          );
      });
      const gallery = gsap.timeline({
        scrollTrigger: {
          trigger: ".gallery",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
        },
      });
      gallery
        .from(".gallery h2 span", { opacity: 0, duration: 0.6 }, 0)
        .to(".gallery h2", { opacity: 0, duration: 0.5 }, 1.45)
        .to(".gallery .stage", { "--x": "90%", duration: 6.8 }, 0);
      gsap.utils.toArray<HTMLElement>(".panel").forEach((el, i) => {
        const last = el.id === "download";
        gallery.fromTo(
          el,
          {
            xPercent: -130,
            yPercent: 24,
            rotationY: 74,
            rotationZ: -5,
            scale: 0.55,
            opacity: 0,
          },
          {
            xPercent: 0,
            yPercent: 0,
            rotationY: 0,
            rotationZ: last ? 0 : -4,
            scale: 1,
            opacity: 1,
            duration: 1.3,
            ease: "power1.in",
          },
          0.5 + i,
        );
        if (!last)
          gallery.to(
            el,
            {
              xPercent: i === 4 ? 106 : 132,
              yPercent: -32,
              rotationY: i === 4 ? -45 : -70,
              opacity: i === 4 ? 0.9 : 0,
              scale: i === 4 ? 0.86 : 0.55,
              duration: i === 4 ? 1.65 : 1.2,
              ease: "power1.out",
            },
            1.8 + i,
          );
      });
      ScrollTrigger.refresh();
      return () => {
        window.removeEventListener("pointermove", follow);
        observer.disconnect();
        video.pause();
        lenis.destroy();
        main.classList.remove("motion");
      };
    });
    const light = ScrollTrigger.create({
      trigger: ".gallery",
      start: "top 8%",
      end: "bottom top",
      toggleClass: { targets: main, className: "light" },
    });
    return () => {
      light.kill();
      mm.revert();
      void audio?.close();
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return null;
}
