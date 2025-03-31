import React, { useEffect } from "react";
import "@/styles/particles-canvas.css";

const Particles = () => {
  useEffect(() => {
    const canvas = document.getElementById("particles-canvas");
    const ctx = canvas.getContext("2d");

    const particles = [];
    let time = 0;

    const opt = {
      particles: window.innerWidth / 500 ? 1000 : 500,
      angle: Math.PI / 4, // 45 degrees in radians
      h1: Math.floor(Math.random() * 360),
      h2: Math.floor(Math.random() * 360),
      s1: Math.floor(Math.random() * (90 - 20) + 20),
      s2: Math.floor(Math.random() * (90 - 20) + 20),
      l1: Math.floor(Math.random() * (80 - 30) + 30),
      l2: Math.floor(Math.random() * (80 - 30) + 30),
      strokeWeight: 3,
      tail: 82,
      speed: 2,
    };

    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.lx = x;
        this.ly = y;
        this.hueSemen = Math.random();
        this.hue = this.hueSemen > 0.5 ? 20 + opt.h1 : 20 + opt.h2;
        this.sat = this.hueSemen > 0.5 ? opt.s1 : opt.s2;
        this.light = this.hueSemen > 0.5 ? opt.l1 : opt.l2;
      }

      randomize() {
        this.hueSemen = Math.random();
        this.hue = this.hueSemen > 0.5 ? 20 + opt.h1 : 20 + opt.h2;
        this.sat = this.hueSemen > 0.5 ? opt.s1 : opt.s2;
        this.light = this.hueSemen > 0.5 ? opt.l1 : opt.l2;
      }

      update() {
        this.vx = Math.cos(opt.angle) * opt.speed;
        this.vy = Math.sin(opt.angle) * opt.speed;

        this.x += this.vx;
        this.y += this.vy;

        this.edges();
      }

      updatePrev() {
        this.lx = this.x;
        this.ly = this.y;
      }

      edges() {
        if (this.x < 0) {
          this.x = canvas.width;
          this.updatePrev();
        }
        if (this.x > canvas.width) {
          this.x = 0;
          this.updatePrev();
        }
        if (this.y < 0) {
          this.y = canvas.height;
          this.updatePrev();
        }
        if (this.y > canvas.height) {
          this.y = 0;
          this.updatePrev();
        }
      }

      render() {
        ctx.strokeStyle = `hsla(${this.hue}, ${this.sat}%, ${this.light}%, 0.5)`;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.lx, this.ly);
        ctx.stroke();
        this.updatePrev();
      }
    }

    // Inicializálás
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Részecskék létrehozása vagy újrainicializálása
    function resetParticles() {
      particles.length = 0; // Töröljük a meglévő részecskéket
      const particleCount = window.innerWidth / 500 ? 1000 : 500;
      for (let i = 0; i < particleCount; i++) {
        particles.push(
          new Particle(
            Math.random() * canvas.width,
            Math.random() * canvas.height
          )
        );
      }
    }

    resetParticles();
    ctx.lineWidth = opt.strokeWeight;

    function draw() {
      time++;
      ctx.fillStyle = `rgba(0, 0, 0, ${100 - opt.tail}%)`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let p of particles) {
        p.update();
        p.render();
      }

      requestAnimationFrame(draw);
    }

    draw();

    // Átméretezés kezelése
    const handleResize = () => {
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;

      // Vászon frissítése
      canvas.width = newWidth;
      canvas.height = newHeight;

      // Részecskeszám frissítése
      opt.particles = newWidth / 500 ? 1000 : 500;

      // Részecskék újrainicializálása az új méretben
      resetParticles();
    };

    window.addEventListener("resize", handleResize);

    // Klikk esemény
    document.body.addEventListener("click", () => {
      opt.h1 = Math.floor(Math.random() * 360);
      opt.h2 = Math.floor(Math.random() * 360);
      opt.s1 = Math.floor(Math.random() * (90 - 20) + 20);
      opt.s2 = Math.floor(Math.random() * (90 - 20) + 20);
      opt.l1 = Math.floor(Math.random() * (80 - 30) + 30);
      opt.l2 = Math.floor(Math.random() * (80 - 30) + 30);

      for (let p of particles) {
        p.randomize();
      }
    });

    return () => {
      document.body.removeEventListener("click", () => {});
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas id="particles-canvas" />;
};

export default Particles;
