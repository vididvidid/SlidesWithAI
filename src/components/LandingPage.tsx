import { useEffect, useRef, useState } from "react";

interface LandingPageProps {
  onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // FlowStream background animation
  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener("resize", resize);

    class FlowStream {
      x: number;
      y: number;
      width: number;
      length: number;
      height: number;
      opacity: number;
      hue: number;
      speed: number;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.width = 150 + Math.random() * 200;
        this.length = 300 + Math.random() * 400;
        this.height = 5 + Math.random() * 8;
        this.opacity = 0.08 + Math.random() * 0.15;
        this.hue = 30 + Math.random() * 25;
        this.speed = 0.3 + Math.random() * 0.7;
      }

      draw(ctx: CanvasRenderingContext2D, time: number) {
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.length, this.y);
        gradient.addColorStop(0, `hsla(${this.hue}, 60%, 85%, 0)`);
        gradient.addColorStop(0.5, `hsla(${this.hue}, 70%, 75%, ${this.opacity})`);
        gradient.addColorStop(1, `hsla(${this.hue}, 60%, 85%, 0)`);

        ctx.fillStyle = gradient;
        const wave = Math.sin(time * 0.002 + this.x * 0.01) * 20;
        ctx.fillRect(this.x, this.y + wave, this.length, this.height);

        this.x += this.speed;
        if (this.x > canvas.width + this.length) this.x = -this.length;
      }
    }

    const streams: FlowStream[] = Array.from({ length: window.innerWidth < 768 ? 6 : 10 }).map(
      () => new FlowStream()
    );

    const animate = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      streams.forEach((s) => s.draw(ctx, time));
      animationFrameId = requestAnimationFrame(animate);
    };

    animate(0);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Local button to avoid global CSS interference
  const LocalButton: React.FC<{
    onClick: () => void;
    children: React.ReactNode;
  }> = ({ onClick, children }) => {
    const [hover, setHover] = useState(false);
    const [focus, setFocus] = useState(false);

    const baseStyle: React.CSSProperties = {
      backgroundColor: "#d97706", // warm orange
      color: "#ffffff",
      padding: "18px 44px",
      fontSize: "1.125rem",
      borderRadius: 16,
      border: "none",
      cursor: "pointer",
      boxShadow: hover ? "0 18px 40px rgba(217,119,6,0.18)" : "0 8px 20px rgba(45,45,45,0.12)",
      transform: hover ? "translateY(-3px)" : "translateY(0)",
      transition: "all 220ms cubic-bezier(0.2,0.8,0.2,1)",
      fontFamily: "'Source Serif Pro', Georgia, serif",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 220,
    };

    const focusStyle: React.CSSProperties = focus
      ? {
          outline: "3px solid rgba(217,119,6,0.16)",
          outlineOffset: 4,
        }
      : {};

    return (
      <button
        type="button"
        aria-label={typeof children === "string" ? children : "Enter"}
        onClick={onClick}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        style={{ ...baseStyle, ...focusStyle }}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{ backgroundColor: "#fdfaf5" }}>
      {/* Canvas background */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Foreground */}
      <div className="relative z-10 text-center" style={{ padding: "3rem 2rem" }}>
        <h1
          className="text-5xl sm:text-6xl md:text-7xl font-semibold mb-12"
          style={{
            fontFamily: "'Crimson Text', Georgia, serif",
            color: "#1f2937", // explicit dark gray
            backgroundColor: "transparent",
            margin: 0,
          }}
        >
          Welcome
        </h1>

        <div style={{ marginTop: 8 }}>
          <LocalButton onClick={onGetStarted}>Let’s Enter Here</LocalButton>
        </div>
      </div>
    </div>
  );
}