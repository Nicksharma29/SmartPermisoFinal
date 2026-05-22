// Calm, realistic SVG animations for educational scenarios.
// Uses React Native Animated API (zero extra dependencies).
// Each animation loop is intentionally slow (3-6s) for adult learning.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { G as SvgG } from 'react-native-svg';

const AnimatedG = Animated.createAnimatedComponent(SvgG);

interface MoveProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
  duration?: number;
  loop?: boolean;
  delay?: number;
  pause?: number;
  children: React.ReactNode;
}

/**
 * Smoothly translates SVG children from `from` to `to` on a loop.
 * Used to show calm, educational vehicle trajectories.
 */
export const SvgMove = ({ from, to, duration = 4000, loop = true, delay = 0, pause = 400, children }: MoveProps) => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(t, { toValue: 1, duration, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.delay(pause),
      Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]);
    const animation = loop ? Animated.loop(run) : run;
    animation.start();
    return () => animation.stop();
  }, [duration, loop, delay, pause, t]);

  const tx = t.interpolate({ inputRange: [0, 1], outputRange: [from.x, to.x] });
  const ty = t.interpolate({ inputRange: [0, 1], outputRange: [from.y, to.y] });
  return (
    <AnimatedG style={{ transform: [{ translateX: tx }, { translateY: ty }] as any }}>
      {children}
    </AnimatedG>
  );
};

/**
 * Blinking indicator/turn-signal: opacity 0 → 1 → 0 on a loop.
 */
export const SvgBlink = ({ duration = 700, children }: { duration?: number; children: React.ReactNode }) => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: duration/2, useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: duration/2, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [duration, t]);
  return <AnimatedG style={{ opacity: t }}>{children}</AnimatedG>;
};

/**
 * Headlight beam pulse — subtle widening for "lights on" feel.
 */
export const SvgPulse = ({ duration = 2500, minOpacity = 0.3, maxOpacity = 0.7, children }: { duration?: number; minOpacity?: number; maxOpacity?: number; children: React.ReactNode }) => {
  const t = useRef(new Animated.Value(minOpacity)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: maxOpacity, duration: duration/2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(t, { toValue: minOpacity, duration: duration/2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [duration, minOpacity, maxOpacity, t]);
  return <AnimatedG style={{ opacity: t }}>{children}</AnimatedG>;
};

/**
 * Rain — vertical streaks falling slowly.
 */
export const SvgRain = ({ children, duration = 1200 }: { children: React.ReactNode; duration?: number }) => {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    );
    anim.start();
    return () => anim.stop();
  }, [duration, t]);
  const ty = t.interpolate({ inputRange: [0, 1], outputRange: [0, 30] });
  return (
    <AnimatedG style={{ transform: [{ translateY: ty }] as any }}>
      {children}
    </AnimatedG>
  );
};
