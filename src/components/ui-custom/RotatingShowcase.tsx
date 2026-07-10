"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { LOGO_URL, PROFILE_URL } from "@/lib/site";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

type ShowcaseItem =
  | { id: "image"; type: "image"; content: string }
  | { id: "logo"; type: "logo"; content: string }
  | { id: "ai-agent"; type: "ai-agent"; emoji: string }
  | { id: "typing"; type: "typing"; emoji: string };

export function RotatingShowcase() {
  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () =>
      (await supabase.from("profiles").select("*").order("created_at").limit(1).maybeSingle()).data,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const showcaseItems: ShowcaseItem[] = [
    {
      id: "image",
      type: "image" as const,
      content: profile?.avatar_url ?? PROFILE_URL,
    },
    {
      id: "logo",
      type: "logo" as const,
      content: LOGO_URL,
    },
    {
      id: "ai-agent",
      type: "ai-agent" as const,
      emoji: "🤖",
    },
    {
      id: "typing",
      type: "typing" as const,
      emoji: "⌨️",
    },
  ];

  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (showcaseItems.length === 0) return;
    setCurrent((prev) => Math.min(prev, showcaseItems.length - 1));
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % showcaseItems.length);
      setDirection(1);
    }, 4000);
    return () => clearInterval(interval);
  }, [showcaseItems.length]);

  const item = showcaseItems[current] ?? showcaseItems[0];

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 100 : -100,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      zIndex: 0,
      x: dir > 0 ? -100 : 100,
      opacity: 0,
    }),
  };

  return (
    <div className="relative w-72 sm:w-80 aspect-square">
      {/* Animated background glow */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 10, -10, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          repeatType: "loop",
        }}
        className="absolute -inset-6 bg-gradient-to-br from-brand/30 via-brand-violet/30 to-transparent blur-3xl rounded-full"
      />

      <div className="relative w-full h-full overflow-hidden rounded-3xl ring-1 ring-brand/30 shadow-[var(--shadow-glow)] bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm">
        {/* Content area */}
        <div className="w-full h-full flex items-center justify-center relative">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            {item.type === "image" && item.content && (
              <motion.div
                key="image"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <motion.img
                  src={item.content}
                  alt="Profile"
                  className="h-56 w-56 rounded-full object-cover filter grayscale hover:grayscale-0 shadow-[var(--shadow-glow)] transition duration-300"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                  onError={(e) => {
                    console.error("Image failed to load:", item.content);
                  }}
                />
              </motion.div>
            )}

            {item.type === "logo" && (
              <motion.div
                key="logo"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-4"
              >
                <motion.img
                  src={item.content}
                  alt="Logo"
                  className="h-32 w-32 rounded-full object-cover shadow-[var(--shadow-glow)]"
                  animate={{
                    rotateY: [0, 360],
                    scale: [1, 1.05, 1],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    repeatType: "loop",
                  }}
                />
                <motion.p
                  className="text-sm font-medium text-muted-foreground text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  VinTechAI
                </motion.p>
              </motion.div>
            )}

            {item.type === "ai-agent" && (
              <motion.div
                key="ai-agent"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-8"
              >
                <motion.div
                  className="text-8xl"
                  animate={{
                    y: [0, -20, 0],
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "loop",
                  }}
                >
                  🤖
                </motion.div>
                <motion.div
                  className="flex gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="h-2 w-2 rounded-full bg-brand"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{
                        duration: 1.5,
                        delay: i * 0.2,
                        repeat: Infinity,
                      }}
                    />
                  ))}
                </motion.div>
              </motion.div>
            )}

            {item.type === "typing" && (
              <motion.div
                key="typing"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-6"
              >
                {/* Monitor screen */}
                <motion.div
                  className="w-56 h-32 rounded-lg border-4 border-brand/40 bg-black/40 flex items-center justify-center relative overflow-hidden"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {/* Typing text */}
                  <motion.div className="text-xs text-brand/80 font-mono text-center px-3">
                    <span className="text-green-400">$</span>{" "}
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{
                        duration: 0.05,
                        repeat: Infinity,
                        repeatType: "reverse",
                      }}
                    >
                      building amazing things...
                    </motion.span>
                  </motion.div>

                  {/* Blinking cursor */}
                  <motion.div
                    className="absolute bottom-2 right-2 w-2 h-4 bg-green-400"
                    animate={{ opacity: [1, 0] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                    }}
                  />
                </motion.div>

                {/* Keyboard */}
                <motion.div
                  className="flex gap-1 justify-center flex-wrap"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {["Q", "W", "E", "R", "T"].map((key, i) => (
                    <motion.div
                      key={key}
                      className="w-6 h-6 rounded border border-brand/30 bg-white/5 text-xs flex items-center justify-center font-mono text-brand/60 text-[10px]"
                      animate={{ y: [0, -4, 0] }}
                      transition={{
                        duration: 0.4,
                        delay: (i * 0.1) % 0.3,
                        repeat: Infinity,
                      }}
                    >
                      {key}
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom gradient - only show for non-image types */}
        {item.type !== "image" && (
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent pointer-events-none" />
        )}
      </div>

      {/* Indicators */}
      <motion.div
        className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        {showcaseItems.map((_, i) => (
          <motion.button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition ${i === current ? "bg-brand" : "bg-white/20"}`}
            animate={{
              width: i === current ? 24 : 8,
            }}
            transition={{ duration: 0.3 }}
          />
        ))}
      </motion.div>
    </div>
  );
}
