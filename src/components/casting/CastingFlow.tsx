/**
 * CastingFlow - Complete coin casting experience
 * Orchestrates 6 coin flips to generate a hexagram
 * 
 * Animation Philosophy (from Animation & Motion Director):
 * - Purposeful: Every animation guides attention to the emerging hexagram
 * - Natural: Easing feels physical, organic like breath
 * - 300-500ms for dramatic reveals, staggered for orchestration
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing, TextInput, Dimensions, Keyboard, TouchableWithoutFeedback, KeyboardAvoidingView, Platform, PanResponder, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme, withOpacity } from '../../design/theme';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { haptics } from '../../design/haptics';
import { HexagramVisual } from '../hexagram/HexagramVisual';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Custom easing curves for mystical feel
const EASE_EMERGENCE = Easing.bezier(0.33, 1, 0.68, 1); // ease-out for entering
const EASE_BREATH = Easing.bezier(0.4, 0, 0.2, 1); // smooth, polished
import {
  calculateHexagramNumber,
  calculateFutureHexagram,
  getChangingLines,
} from '../../lib/hexagram-calculator';
import { getHexagramFullData, type HexagramFullData } from '../../lib/hexagram-loader';

interface CastingFlowProps {
  onComplete: (result: CastingResult) => void;
  onCancel: () => void;
}

export interface CastingResult {
  lines: number[]; // Array of 6 values (6, 7, 8, or 9)
  hexagramNumber: number;
  changingLines: number[]; // 1-indexed positions of changing lines
  futureHexagram: number | null;
  question?: string;
}

type CastingState = 'ready' | 'breathing' | 'contemplate' | 'casting' | 'complete';

type BreathPhase = 'inhale' | 'hold' | 'exhale';

// Contemplation Circle - concentric rings with subtle glow
function ContemplationCircle() {
  const { theme: dynamicTheme } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.3)).current;
  
  useEffect(() => {
    // Gentle breathing pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 3000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const SIZE = Math.min(SCREEN_WIDTH * 0.4, 120);

  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      {/* Single subtle ring */}
      <Animated.View
        style={{
          position: 'absolute',
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
          borderWidth: 0.5,
          borderColor: dynamicTheme.colors.goldPrimary,
          opacity: pulseAnim.interpolate({
            inputRange: [0.3, 0.5],
            outputRange: [0.08, 0.15],
          }),
        }}
      />
      {/* Center dot - subtle focus point */}
      <Animated.View
        style={{
          width: 3,
          height: 3,
          borderRadius: 1.5,
          backgroundColor: dynamicTheme.colors.goldPrimary,
          opacity: pulseAnim.interpolate({
            inputRange: [0.3, 0.5],
            outputRange: [0.15, 0.3],
          }),
        }}
      />
    </View>
  );
}

// Breathing Sphere - the glowing mist that breathes
function BreathingSphere({ phase }: { phase: BreathPhase }) {
  const { theme: dynamicTheme } = useTheme();
  const breathScale = useRef(new Animated.Value(0.7)).current;
  const glowIntensity = useRef(new Animated.Value(0.3)).current;
  const holdAnimation = useRef<Animated.CompositeAnimation | null>(null);
  
  useEffect(() => {
    // Stop any running hold animation first
    if (holdAnimation.current) {
      holdAnimation.current.stop();
      holdAnimation.current = null;
    }
    
    // Breathing animation cycle synced with phase
    if (phase === 'inhale') {
      // Expand (4 seconds)
      Animated.parallel([
        Animated.timing(breathScale, {
          toValue: 1.2,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowIntensity, {
          toValue: 0.8,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (phase === 'hold') {
      // Gentle, slow pulse during hold - no flickering
      holdAnimation.current = Animated.loop(
        Animated.sequence([
          Animated.timing(glowIntensity, {
            toValue: 0.85,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowIntensity, {
            toValue: 0.75,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      holdAnimation.current.start();
    } else if (phase === 'exhale') {
      // Contract (4 seconds)
      Animated.parallel([
        Animated.timing(breathScale, {
          toValue: 0.7,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowIntensity, {
          toValue: 0.3,
          duration: 4000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [phase]);

  const SIZE = 180;

  return (
    <View style={{ width: SIZE * 2, height: SIZE * 2, alignItems: 'center', justifyContent: 'center' }}>
      {/* Outermost glow - very diffuse */}
      <Animated.View
        style={{
          position: 'absolute',
          width: SIZE * 1.8,
          height: SIZE * 1.8,
          borderRadius: SIZE * 0.9,
          backgroundColor: dynamicTheme.colors.goldPrimary,
          opacity: glowIntensity.interpolate({
            inputRange: [0.3, 0.9],
            outputRange: [0.05, 0.15],
          }),
          transform: [{ scale: breathScale }],
        }}
      />
      {/* Outer glow */}
      <Animated.View
        style={{
          position: 'absolute',
          width: SIZE * 1.4,
          height: SIZE * 1.4,
          borderRadius: SIZE * 0.7,
          backgroundColor: dynamicTheme.colors.goldPrimary,
          opacity: glowIntensity.interpolate({
            inputRange: [0.3, 0.9],
            outputRange: [0.08, 0.2],
          }),
          transform: [{ scale: breathScale }],
        }}
      />
      {/* Middle glow */}
      <Animated.View
        style={{
          position: 'absolute',
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
          backgroundColor: dynamicTheme.colors.goldPrimary,
          opacity: glowIntensity.interpolate({
            inputRange: [0.3, 0.9],
            outputRange: [0.15, 0.35],
          }),
          transform: [{ scale: breathScale }],
        }}
      />
      {/* Inner core - brightest */}
      <Animated.View
        style={{
          position: 'absolute',
          width: SIZE * 0.6,
          height: SIZE * 0.6,
          borderRadius: SIZE * 0.3,
          backgroundColor: dynamicTheme.colors.goldPrimary,
          opacity: glowIntensity.interpolate({
            inputRange: [0.3, 0.9],
            outputRange: [0.25, 0.5],
          }),
          transform: [{ scale: breathScale }],
        }}
      />
    </View>
  );
}

// Progress indicator for the steps
function StepIndicator({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) {
  const { theme: dynamicTheme } = useTheme();
  
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      {Array.from({ length: totalSteps }).map((_, index) => (
        <View
          key={index}
          style={{
            width: index === currentStep - 1 ? 40 : 24,
            height: 2,
            backgroundColor: dynamicTheme.colors.goldPrimary,
            opacity: index === currentStep - 1 ? 1 : 0.3,
          }}
        />
      ))}
    </View>
  );
}

// Animated Divined Line - reveals with mystical emergence
function DivinedLine({ 
  isYang, 
  isChanging, 
  isRevealing 
}: { 
  isYang: boolean; 
  isChanging: boolean;
  isRevealing: boolean;
}) {
  const { theme: dynamicTheme } = useTheme();
  const revealAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const changingPulse = useRef(new Animated.Value(0.8)).current;
  
  useEffect(() => {
    if (isRevealing) {
      // Line emergence animation - fade + scale from center
      Animated.parallel([
        Animated.timing(revealAnim, {
          toValue: 1,
          duration: 500,
          easing: EASE_EMERGENCE,
          useNativeDriver: true,
        }),
        // Glow pulse on reveal - peaks then settles
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 300,
            easing: EASE_EMERGENCE,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.4,
            duration: 400,
            easing: EASE_BREATH,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [isRevealing]);

  // Changing line continuous subtle pulse
  useEffect(() => {
    if (isChanging && isRevealing) {
      // Start pulsing after reveal completes
      const timeout = setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(changingPulse, {
              toValue: 1,
              duration: 1200,
              easing: EASE_BREATH,
              useNativeDriver: true,
            }),
            Animated.timing(changingPulse, {
              toValue: 0.7,
              duration: 1200,
              easing: EASE_BREATH,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [isChanging, isRevealing]);

  const lineOpacity = revealAnim;
  const translateY = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0],
  });

  const LINE_WIDTH = 160;
  const LINE_HEIGHT = 5;

  if (isYang) {
    // Yang (solid line) — flat rectangle, no borderRadius to avoid iOS aliasing
    return (
      <Animated.View style={{
        width: LINE_WIDTH,
        height: LINE_HEIGHT,
        justifyContent: 'center',
        opacity: lineOpacity,
        transform: [{ translateY }],
      }}>
        {/* Glow layer */}
        <View
          style={{
            position: 'absolute',
            width: LINE_WIDTH,
            height: LINE_HEIGHT + 4,
            backgroundColor: dynamicTheme.colors.goldPrimary,
            opacity: 0.15,
            top: -2,
          }}
        />
        {/* Solid line */}
        <View
          style={{
            width: LINE_WIDTH,
            height: LINE_HEIGHT,
            backgroundColor: dynamicTheme.colors.goldPrimary,
          }}
        />
      </Animated.View>
    );
  } else {
    // Yin (broken line) — flat rectangles, no borderRadius
    const GAP = 26;
    const HALF_WIDTH = (LINE_WIDTH - GAP) / 2; // 67px each, clean integer

    return (
      <Animated.View style={{
        width: LINE_WIDTH,
        height: LINE_HEIGHT,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        opacity: lineOpacity,
        transform: [{ translateY }],
      }}>
        {/* Left half with glow */}
        <View style={{ width: HALF_WIDTH, height: LINE_HEIGHT }}>
          <View
            style={{
              position: 'absolute',
              width: HALF_WIDTH,
              height: LINE_HEIGHT + 4,
              backgroundColor: dynamicTheme.colors.goldPrimary,
              opacity: 0.15,
              top: -2,
            }}
          />
          <View
            style={{
              width: HALF_WIDTH,
              height: LINE_HEIGHT,
              backgroundColor: dynamicTheme.colors.goldPrimary,
            }}
          />
        </View>
        {/* Right half with glow */}
        <View style={{ width: HALF_WIDTH, height: LINE_HEIGHT }}>
          <View
            style={{
              position: 'absolute',
              width: HALF_WIDTH,
              height: LINE_HEIGHT + 4,
              backgroundColor: dynamicTheme.colors.goldPrimary,
              opacity: 0.15,
              top: -2,
            }}
          />
          <View
            style={{
              width: HALF_WIDTH,
              height: LINE_HEIGHT,
              backgroundColor: dynamicTheme.colors.goldPrimary,
            }}
          />
        </View>
      </Animated.View>
    );
  }
}

// Animated Changing Dot - pulses with gentle glow
function ChangingDot({ isVisible }: { isVisible: boolean }) {
  const { theme: dynamicTheme } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.8)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (isVisible) {
      // Entrance animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          easing: EASE_EMERGENCE,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 100,
          useNativeDriver: true,
        }),
      ]).start();

      // Start pulsing after entrance
      const timeout = setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1500,
              easing: EASE_BREATH,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 0.6,
              duration: 1500,
              easing: EASE_BREATH,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }, 400);
      return () => clearTimeout(timeout);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        right: -18,
        top: 1,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: dynamicTheme.colors.goldPrimary,
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }],
      }}
    />
  );
}

// Pulsing dashed placeholder for line being cast
function CastingPlaceholder() {
  const { theme: dynamicTheme } = useTheme();
  const pulseAnim = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 1000,
          easing: EASE_BREATH,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.2,
          duration: 1000,
          easing: EASE_BREATH,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Create dashed line with many small segments
  const DASH_COUNT = 14;
  const LINE_WIDTH = 160;
  const DASH_WIDTH = LINE_WIDTH / (DASH_COUNT * 2 - 1);

  return (
    <Animated.View style={{ 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      width: LINE_WIDTH,
      opacity: pulseAnim,
    }}>
      {Array.from({ length: DASH_COUNT }).map((_, i) => (
        <View
          key={i}
          style={{
            width: DASH_WIDTH,
            height: 2,
            backgroundColor: dynamicTheme.colors.textTertiary,
            borderRadius: 1,
          }}
        />
      ))}
    </Animated.View>
  );
}

// Static dashed placeholder for lines not yet being cast
function StaticPlaceholder() {
  const { theme: dynamicTheme } = useTheme();
  
  // Create dashed line with many small segments
  const DASH_COUNT = 14;
  const LINE_WIDTH = 160;
  const DASH_WIDTH = LINE_WIDTH / (DASH_COUNT * 2 - 1);
  
  return (
    <View style={{ 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      width: LINE_WIDTH, 
      opacity: 0.12,
    }}>
      {Array.from({ length: DASH_COUNT }).map((_, i) => (
        <View
          key={i}
          style={{
            width: DASH_WIDTH,
            height: 1,
            backgroundColor: dynamicTheme.colors.textTertiary,
            borderRadius: 0.5,
          }}
        />
      ))}
    </View>
  );
}

export function CastingFlow({ onComplete, onCancel }: CastingFlowProps) {
  const { t } = useTranslation();
  const { theme: dynamicTheme } = useTheme();
  const [state, setState] = useState<CastingState>('ready');
  const stateRef = useRef<CastingState>('ready');
  const [currentLine, setCurrentLine] = useState(0);
  const [coinFlipTrigger, setCoinFlipTrigger] = useState(0);
  const [lineValues, setLineValues] = useState<number[]>([]);
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('inhale');
  const [breathCycles, setBreathCycles] = useState(0);
  const breathTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [question, setQuestion] = useState('');
  
  // Hexagram data for complete screen (using full data for name consistency)
  const [hexagramData, setHexagramData] = useState<HexagramFullData | null>(null);
  const [futureHexagramData, setFutureHexagramData] = useState<HexagramFullData | null>(null);

  // Keep stateRef in sync
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Staggered fade-in animations for initiation screen
  const dividerOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  
  // Breathing screen fade-in animations
  const breathingContentOpacity = useRef(new Animated.Value(0)).current;
  
  // Complete screen fade-in
  const completeOpacity = useRef(new Animated.Value(0)).current;
  const completeScale = useRef(new Animated.Value(0.9)).current;
  
  // Casting screen fade-in
  const castingOpacity = useRef(new Animated.Value(0)).current;

  // Run staggered animations on mount
  useEffect(() => {
    if (state === 'ready') {
      // Staggered fade-in following Animation Director guidelines (200-300ms each, staggered)
      Animated.stagger(150, [
        Animated.timing(dividerOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(subtitleOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(buttonOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else if (state === 'breathing') {
      // Fade in breathing content
      Animated.timing(breathingContentOpacity, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
      
      // Start breathing cycle
      startBreathingCycle();
    } else if (state === 'casting') {
      // Fade in the casting screen
      Animated.timing(castingOpacity, {
        toValue: 1,
        duration: 500,
        easing: EASE_EMERGENCE,
        useNativeDriver: true,
      }).start();
    } else if (state === 'complete') {
      // Mystical reveal of the complete hexagram
      Animated.parallel([
        Animated.timing(completeOpacity, {
          toValue: 1,
          duration: 600,
          easing: EASE_EMERGENCE,
          useNativeDriver: true,
        }),
        Animated.spring(completeScale, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [state]);

  // Clear all breathing timeouts
  const clearBreathTimeouts = () => {
    breathTimeoutsRef.current.forEach(clearTimeout);
    breathTimeoutsRef.current = [];
  };

  // Breathing cycle logic
  const startBreathingCycle = () => {
    clearBreathTimeouts();
    setBreathPhase('inhale');

    // Inhale for 4 seconds
    const t1 = setTimeout(() => {
      setBreathPhase('hold');

      // Hold for 2 seconds
      const t2 = setTimeout(() => {
        setBreathPhase('exhale');

        // Exhale for 4 seconds, then check if we need another cycle
        const t3 = setTimeout(() => {
          setBreathCycles(prev => prev + 1);
        }, 4000);
        breathTimeoutsRef.current.push(t3);
      }, 2000);
      breathTimeoutsRef.current.push(t2);
    }, 4000);
    breathTimeoutsRef.current.push(t1);
  };

  // Handle breath cycle completion
  useEffect(() => {
    if (breathCycles > 0 && breathCycles < 2) {
      // Do another cycle (2 total breath cycles)
      startBreathingCycle();
    }
  }, [breathCycles]);

  // Clean up breathing timeouts on unmount or state change
  useEffect(() => {
    return () => clearBreathTimeouts();
  }, []);

  // Swipe navigation between preparation screens
  const SWIPE_THRESHOLD = 50;
  const prepScreens: CastingState[] = ['ready', 'breathing', 'contemplate'];
  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to horizontal swipes
        return Math.abs(gestureState.dx) > 15 && Math.abs(gestureState.dy) < 40;
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (_, gestureState) => {
        const currentState = stateRef.current;
        const currentIndex = prepScreens.indexOf(currentState);
        if (currentIndex === -1) return; // Not on a prep screen
        
        if (gestureState.dx < -SWIPE_THRESHOLD && currentIndex < prepScreens.length - 1) {
          // Swipe left - go forward
          haptics.selection();
          setState(prepScreens[currentIndex + 1]);
        } else if (gestureState.dx > SWIPE_THRESHOLD && currentIndex > 0) {
          // Swipe right - go back
          haptics.selection();
          setState(prepScreens[currentIndex - 1]);
        }
      },
    })
  ).current;

  const handleContinueToBreathing = () => {
    haptics.medium();
    setState('breathing');
  };

  const handleContinueToContemplate = () => {
    haptics.medium();
    setState('contemplate');
  };

  const handleContinueToCasting = () => {
    haptics.medium();
    setState('casting');
    // Don't set currentLine yet - wait until casting actually starts
    // Start the auto-casting sequence after a meditative pause
    setTimeout(() => {
      setCurrentLine(1);
      castNextLine([], 1);
    }, 1200);
  };

  // Auto-cast a line and schedule the next one
  const castNextLine = (currentLines: number[], lineNumber: number) => {
    // Generate random line value using I Ching probabilities
    // Simulating 3 coins: each coin is heads (3) or tails (2)
    const coin1 = Math.random() < 0.5 ? 3 : 2;
    const coin2 = Math.random() < 0.5 ? 3 : 2;
    const coin3 = Math.random() < 0.5 ? 3 : 2;
    const total = coin1 + coin2 + coin3; // 6, 7, 8, or 9
    
    const newLines = [...currentLines, total];
    setLineValues(newLines);
    setCurrentLine(lineNumber);
    haptics.medium();

    if (newLines.length === 6) {
      // All lines cast - pause before completing
      setTimeout(() => {
        finishCasting(newLines);
      }, 1500);
    } else {
      // Schedule next line cast - slower for gravitas
      setTimeout(() => {
        castNextLine(newLines, lineNumber + 1);
      }, 900);
    }
  };

  const handleStartCasting = () => {
    haptics.medium();
    setState('casting');
    setCurrentLine(1);
    setTimeout(() => {
      castNextLine([], 1);
    }, 800);
  };

  // Keep for backward compatibility but not used in new flow
  const startNextThrow = () => {
    haptics.selection();
    setCoinFlipTrigger((prev) => prev + 1);
  };

  const handleThreeCoinsResult = (results: ['heads' | 'tails', 'heads' | 'tails', 'heads' | 'tails']) => {
    // Calculate line value from 3 coin results
    const headsCount = results.filter((r) => r === 'heads').length;

    // I Ching coin method: heads=3, tails=2
    // 3 heads (9) = Old Yang (changing)
    // 2 heads, 1 tail (8) = Young Yin (stable)
    // 1 head, 2 tails (7) = Young Yang (stable)
    // 3 tails (6) = Old Yin (changing)
    const lineValue = headsCount === 3 ? 9 :
                     headsCount === 2 ? 8 :
                     headsCount === 1 ? 7 : 6;

    const newLineValues = [...lineValues, lineValue];
    setLineValues(newLineValues);

    haptics.medium();

    // Check if we've completed all 6 lines
    if (newLineValues.length === 6) {
      finishCasting(newLineValues);
    } else {
      // Move to next line after brief delay (600ms total: 550ms animation + 50ms pause)
      setTimeout(() => {
        setCurrentLine((prev) => prev + 1);
        startNextThrow();
      }, 600);
    }
  };

  const finishCasting = async (lines: number[]) => {
    setState('complete');
    haptics.success();
    
    // Load hexagram data for complete screen (same source as reading screen)
    const hexNum = calculateHexagramNumber(lines);
    const futureHex = calculateFutureHexagram(lines);
    
    const [hexData, futureData] = await Promise.all([
      getHexagramFullData(hexNum),
      futureHex ? getHexagramFullData(futureHex) : Promise.resolve(null)
    ]);
    
    setHexagramData(hexData ?? null);
    setFutureHexagramData(futureData ?? null);
  };

  const styles = useMemo(() => createStyles(dynamicTheme), [dynamicTheme]);

  return (
    <SafeAreaView 
      style={styles.container} 
      edges={['top', 'bottom']}
    >
      {state === 'ready' && (
        <View style={styles.readyState} {...panResponder.panHandlers}>
          {/* Step indicator */}
          <View style={styles.stepIndicatorContainer}>
            <Animated.View style={{ opacity: dividerOpacity }}>
              <StepIndicator currentStep={1} totalSteps={3} />
            </Animated.View>
          </View>

          {/* Header */}
          <View style={styles.breathingHeader}>
            <Animated.Text style={[styles.oracleAwaits, { opacity: titleOpacity }]}>{t('casting.step1Header')}</Animated.Text>
            <Animated.Text style={[styles.initiationTitle, { opacity: subtitleOpacity }]}>{t('casting.step1Title')}</Animated.Text>
            <Animated.Text style={[styles.initiationText, { opacity: textOpacity }]}>
              {t('casting.step1Desc')}
            </Animated.Text>
          </View>

          {/* Main content area - empty for initiation, just spacer */}
          <View style={styles.mainContentContainer} />

          {/* Buttons */}
          <Animated.View style={[styles.buttonContainer, { opacity: buttonOpacity }]}>
            <TouchableOpacity
              style={styles.beginButton}
              onPress={handleContinueToBreathing}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.continueToBreathing')}
            >
              <Text style={styles.beginButtonText}>{t('common.continue').toUpperCase()}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.ghostButton}
              onPress={onCancel}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.cancelCasting')}
            >
              <Text style={styles.ghostButtonText}>{t('casting.step1Cancel')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}

      {state === 'breathing' && (
        <Animated.View 
          style={[styles.breathingState, { opacity: breathingContentOpacity }]}
          {...panResponder.panHandlers}
        >
          {/* Step indicator */}
          <View style={styles.stepIndicatorContainer}>
            <StepIndicator currentStep={2} totalSteps={3} />
          </View>

          {/* Header */}
          <View style={styles.breathingHeader}>
            <Text style={styles.oracleAwaits}>{t('casting.step2Header')}</Text>
            <Text style={styles.initiationTitle}>{t('casting.step2Title')}</Text>
            <Text style={styles.initiationText}>
              {t('casting.step2Desc')}
            </Text>
          </View>

          {/* Main content - Breathing sphere with instruction */}
          <View style={styles.mainContentContainer}>
            <BreathingSphere phase={breathPhase} />
          </View>

          {/* Breath instruction - positioned between sphere and buttons */}
          <View style={styles.breathInstructionContainer}>
            <Text style={styles.breathInstructionText}>
              {breathPhase === 'inhale' && t('casting.breatheIn')}
              {breathPhase === 'hold' && t('casting.hold')}
              {breathPhase === 'exhale' && t('casting.breatheOut')}
            </Text>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.beginButton}
              onPress={handleContinueToContemplate}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.continueToContemplation')}
            >
              <Text style={styles.beginButtonText}>{t('common.continue').toUpperCase()}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.ghostButton}
              onPress={onCancel}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.cancelCasting')}
            >
              <Text style={styles.ghostButtonText}>{t('casting.step2Cancel')}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {state === 'contemplate' && (
        <KeyboardAvoidingView
          style={styles.contemplateState}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
        >
          <ScrollView
            contentContainerStyle={styles.contemplateScrollContent}
            keyboardShouldPersistTaps="handled"
            bounces={false}
            showsVerticalScrollIndicator={false}
            {...panResponder.panHandlers}
          >
            {/* Step indicator */}
            <View style={styles.stepIndicatorContainer}>
              <StepIndicator currentStep={3} totalSteps={3} />
            </View>

            {/* Header */}
            <View style={styles.breathingHeader}>
              <Text style={styles.oracleAwaits}>{t('casting.step3Header')}</Text>
              <Text style={styles.initiationTitle}>{t('casting.step3Title')}</Text>
            </View>

            {/* Question input */}
            <View style={styles.questionInputContainer}>
              <TextInput
                style={styles.questionInput}
                value={question}
                onChangeText={setQuestion}
                placeholder={t('casting.questionPlaceholder')}
                placeholderTextColor={dynamicTheme.colors.textTertiary}
                multiline
                maxLength={200}
                textAlignVertical="center"
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={Keyboard.dismiss}
                accessibilityLabel={t('accessibility.enterYourQuestion')}
              />
              <Text style={styles.questionHint}>{t('casting.questionOptional')}</Text>
            </View>

            {/* Contemplation circle */}
            <View style={styles.contemplationCircleContainer}>
              <ContemplationCircle />
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.beginButton}
                onPress={handleContinueToCasting}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.castTheCoins')}
              >
                <Text style={styles.beginButtonText} numberOfLines={1} adjustsFontSizeToFit>{t('casting.castCoins')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ghostButton}
                onPress={onCancel}
                activeOpacity={0.6}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.cancelCasting')}
              >
                <Text style={styles.ghostButtonText}>{t('casting.step3Cancel')}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {state === 'casting' && (
        <Animated.View style={[styles.castingState, { opacity: castingOpacity }]}>
          {/* Title - subtle header */}
          <View style={styles.diviningHeader}>
            <Text style={styles.diviningSubtitle}>{t('casting.diviningHeader')}</Text>
          </View>

          {/* Hexagram building area - all 6 positions visible */}
          <View style={styles.hexagramBuildingArea}>
            {[6, 5, 4, 3, 2, 1].map((linePosition) => {
              const lineIndex = linePosition - 1; // 0-indexed
              const lineValue = lineValues[lineIndex]; // undefined if not cast yet
              const isCast = lineValue !== undefined;
              const isYang = lineValue === 7 || lineValue === 9;
              const isChanging = lineValue === 6 || lineValue === 9;
              const isCurrentlyCasting = currentLine === linePosition && !isCast;
              
              return (
                <View key={linePosition} style={styles.lineRow}>
                  {/* Line number - absolutely positioned to not affect centering */}
                  <Text style={[
                    styles.linePositionNumber,
                    isCast && styles.linePositionNumberActive,
                    isCurrentlyCasting && styles.linePositionNumberCasting,
                  ]}>
                    {linePosition}
                  </Text>
                  
                  {/* Line visual - animated reveal or placeholder */}
                  <View style={styles.lineVisualContainer}>
                    {isCast ? (
                      <DivinedLine 
                        isYang={isYang} 
                        isChanging={isChanging} 
                        isRevealing={true} 
                      />
                    ) : isCurrentlyCasting ? (
                      <CastingPlaceholder />
                    ) : (
                      <StaticPlaceholder />
                    )}
                    {/* Changing line indicator (animated dot) - positioned within container */}
                    <ChangingDot isVisible={isCast && isChanging} />
                  </View>
                </View>
              );
            })}
          </View>
          
          {/* Subtle footer text */}
          <View style={styles.diviningFooter}>
            <Text style={styles.diviningFooterText}>
              {lineValues.length === 0 && t('casting.coinsAreFalling')}
              {lineValues.length > 0 && lineValues.length < 6 && t('casting.lineRevealed', { number: lineValues.length })}
              {lineValues.length === 6 && t('casting.hexagramEmerges')}
            </Text>
          </View>
        </Animated.View>
      )}

      {state === 'complete' && (() => {
        const hexNum = calculateHexagramNumber(lineValues);
        const changingLines = getChangingLines(lineValues);
        const futureHex = changingLines.length > 0 ? calculateFutureHexagram(lineValues) : null;
        
        return (
          <Animated.View 
            style={[
              styles.completeState, 
              { 
                opacity: completeOpacity,
                transform: [{ scale: completeScale }],
              }
            ]}
          >
            {/* Hexagram number - small, subtle */}
            <Animated.Text style={styles.hexagramNumber}>
              {hexNum}
            </Animated.Text>
            
            {/* Hexagram visual - prominent */}
            <View style={styles.hexagramDisplay}>
              <HexagramVisual
                hexagramNumber={hexNum}
                size="large"
                changingLines={changingLines}
                showChangingDots={changingLines.length > 0}
              />
            </View>
            
            {/* Hexagram name - the revelation */}
            <Animated.Text style={styles.hexagramName} maxFontSizeMultiplier={1.3} adjustsFontSizeToFit numberOfLines={2}>
              {hexagramData?.name || t('casting.unknownHexagram')}
            </Animated.Text>

            {/* Chinese character · Pinyin */}
            <Animated.Text style={styles.hexagramChinese} maxFontSizeMultiplier={1.2}>
              {hexagramData?.chinese || ''} · {hexagramData?.pinyin || ''}
            </Animated.Text>
            
            {/* Transformation indicator if changing lines exist */}
            {futureHex && futureHexagramData && (
              <Animated.View style={styles.transformationContainer}>
                <Text style={styles.transformsTo}>{t('casting.transformsTo')}</Text>
                
                {/* Future hexagram number */}
                <Text style={styles.futureHexagramNumber}>
                  {futureHex}
                </Text>
                
                {/* Future hexagram visual - smaller, with transformed lines colored */}
                <View style={styles.futureHexagramDisplay}>
                  <HexagramVisual
                    hexagramNumber={futureHex}
                    size="small"
                    changingLines={changingLines}
                    showChangingDots={false}
                  />
                </View>
                
                {/* Future hexagram name */}
                <Text style={styles.futureHexagramName} maxFontSizeMultiplier={1.3}>
                  {futureHexagramData.name}
                </Text>

                {/* Future Chinese · Pinyin */}
                <Text style={styles.futureHexagramChinese} maxFontSizeMultiplier={1.2}>
                  {futureHexagramData.chinese} · {futureHexagramData.pinyin}
                </Text>
              </Animated.View>
            )}
            
            {/* CTA to read */}
            <Animated.View style={styles.revealButtonContainer}>
              <TouchableOpacity
                style={styles.revealButton}
                onPress={() => {
                  haptics.medium();
                  onComplete({
                    lines: lineValues,
                    hexagramNumber: hexNum,
                    changingLines,
                    futureHexagram: futureHex,
                    question: question.trim() || undefined,
                  });
                }}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.revealTheReading')}
              >
                <Text style={styles.revealButtonText} numberOfLines={1} adjustsFontSizeToFit>{t('casting.revealReading')}</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        );
      })()}
    </SafeAreaView>
  );
}

const createStyles = (theme: typeof import('../../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Dark background for the void
  },
  readyState: {
    flex: 1,
    paddingHorizontal: theme.spacing.relaxed,
  },
  closeButton: {
    position: 'absolute',
    top: theme.spacing.default,
    left: theme.spacing.default,
    padding: theme.spacing.compact,
    zIndex: 10,
  },
  readyContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.default,
  },
  dividerLine: {
    width: 80,
    height: 1,
    backgroundColor: theme.colors.goldPrimary,
    marginBottom: theme.spacing.vast,
    opacity: 0.3,
  },
  oracleAwaits: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    letterSpacing: theme.typography.letterSpacing.widest,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.spacious,
  },
  initiationTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.vast,

  },
  initiationText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
    textAlign: 'center',
    maxWidth: 400,
    fontWeight: theme.typography.fontWeight.light,
  },
  readyTitle: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.default,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  readySubtitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyL,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.spacious,
    textAlign: 'center',
  },
  readyInstructions: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textTertiary,
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
    textAlign: 'center',
    maxWidth: 320,
  },
  beginButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.goldPrimary,
    paddingVertical: theme.spacing.default,
    paddingHorizontal: theme.spacing.vast,
    borderRadius: theme.radius.subtle,
    alignItems: 'center',
    marginBottom: theme.spacing.default,
  },
  beginButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.goldPrimary,
    letterSpacing: theme.typography.letterSpacing.widest,
  },
  cancelButton: {
    paddingVertical: theme.spacing.default,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
  },
  // Breathing screen styles
  breathingState: {
    flex: 1,
    paddingHorizontal: theme.spacing.relaxed,
  },
  // Contemplate screen styles
  contemplateState: {
    flex: 1,
    paddingHorizontal: theme.spacing.relaxed,
  },
  contemplateScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  contemplationCircleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: theme.spacing.compact,
  },
  questionInputContainer: {
    marginTop: theme.spacing.spacious,
    marginBottom: theme.spacing.default,
    width: '100%',
    paddingHorizontal: theme.spacing.compact,
  },
  questionInput: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyL,
    color: '#e8e6e3',
    textAlign: 'center',

    minHeight: 100,
    borderWidth: 1,
    borderColor: withOpacity(theme.colors.goldPrimary, theme.opacity.moderate),
    borderRadius: 12,
    paddingHorizontal: theme.spacing.default,
    paddingVertical: theme.spacing.default,
    backgroundColor: withOpacity(theme.colors.goldPrimary, theme.opacity.faint),
  },
  questionHint: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    textAlign: 'center',
    marginTop: theme.spacing.tight,
  },
  buttonContainer: {
    alignItems: 'center',
    paddingBottom: theme.spacing.spacious,
    paddingTop: theme.spacing.default,
  },
  ghostButton: {
    paddingVertical: theme.spacing.default,
    paddingHorizontal: theme.spacing.spacious,
  },
  ghostButtonText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,

  },
  stepIndicatorContainer: {
    alignItems: 'center',
    paddingTop: theme.spacing.spacious,
    marginBottom: theme.spacing.spacious,
  },
  breathingHeader: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.default,
  },
  mainContentContainer: {
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
  },
  breathInstructionContainer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.default,
  },
  breathInstructionText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldPrimary,

  },
  // Casting/Divining screen styles
  castingState: {
    flex: 1,
    paddingHorizontal: theme.spacing.relaxed,
    justifyContent: 'center',
  },
  diviningHeader: {
    alignItems: 'center',
    marginBottom: theme.spacing.vast,
  },
  diviningSubtitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    letterSpacing: theme.typography.letterSpacing.widest,
    textTransform: 'uppercase',
  },
  hexagramBuildingArea: {
    alignItems: 'center',
    gap: theme.spacing.compact,
  },
  diviningFooter: {
    alignItems: 'center',
    marginTop: theme.spacing.spacious,
    paddingTop: theme.spacing.default,
  },
  diviningFooterText: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,

    opacity: 0.6,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 28,
    position: 'relative',
    width: '100%',
  },
  linePositionNumber: {
    position: 'absolute',
    left: '50%',
    marginLeft: -120,
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textTertiary,
    width: 20,
    textAlign: 'right',
    opacity: 0.25,
  },
  linePositionNumberActive: {
    color: theme.colors.goldMuted,
    opacity: 0.5,
  },
  linePositionNumberCasting: {
    color: theme.colors.goldMuted,
    opacity: 0.4,
  },
  lineVisualContainer: {
    width: 160,
    height: 10,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  divinedLine: {
    height: 6,
    backgroundColor: theme.colors.goldPrimary,
    borderRadius: 3,
  },
  divinedLineSolid: {
    width: '100%',
  },
  divinedLineBroken: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  divinedLineHalf: {
    width: '42%',
  },
  linePlaceholder: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    opacity: 0.15,
  },
  linePlaceholderDash: {
    width: '28%',
    height: 2,
    backgroundColor: theme.colors.textTertiary,
    borderRadius: 1,
  },
  changingIndicatorContainer: {
    width: 32,
    marginLeft: theme.spacing.default,
    alignItems: 'flex-start',
  },
  changingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.goldPrimary,
    opacity: 0.9,
  },
  completeState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.relaxed,
    paddingVertical: theme.spacing.spacious,
  },
  hexagramNumber: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    letterSpacing: theme.typography.letterSpacing.widest,
    marginBottom: theme.spacing.compact,
    opacity: 0.5,
  },
  hexagramDisplay: {
    paddingVertical: theme.spacing.default,
  },
  hexagramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineL,
    color: theme.colors.goldPrimary,
    marginTop: theme.spacing.default,
    letterSpacing: theme.typography.letterSpacing.wide,
    textAlign: 'center',
  },
  hexagramChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.tight,
    opacity: 0.6,
  },
  transformationContainer: {
    alignItems: 'center',
    marginTop: theme.spacing.spacious,
    paddingTop: theme.spacing.default,
    borderTopWidth: 1,
    borderTopColor: withOpacity(theme.colors.goldPrimary, theme.opacity.light),
  },
  transformsTo: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,

    marginBottom: theme.spacing.default,
  },
  futureHexagramNumber: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textTertiary,
    opacity: 0.5,
    marginBottom: theme.spacing.tight,
  },
  futureHexagramDisplay: {
    marginBottom: theme.spacing.tight,
  },
  futureHexagramName: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.goldMuted,
    letterSpacing: theme.typography.letterSpacing.wide,
    marginTop: theme.spacing.tight,
  },
  futureHexagramChinese: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textTertiary,
    marginTop: theme.spacing.tight,
    opacity: 0.6,
  },
  revealButtonContainer: {
    marginTop: theme.spacing.vast,
    paddingTop: theme.spacing.spacious,
  },
  revealButton: {
    backgroundColor: theme.colors.goldPrimary,
    paddingVertical: theme.spacing.default,
    paddingHorizontal: theme.spacing.vast,
    borderRadius: theme.radius.subtle,
  },
  revealButtonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.background,
    letterSpacing: theme.typography.letterSpacing.widest,
  },
});
