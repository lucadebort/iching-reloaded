/**
 * Global animation synchronization for reading list items
 * Ensures all hexagram transitions animate together on the same timeline
 * Animation goes: current → future, then instantly resets to current (no reverse animation)
 */

import { Animated, Easing } from 'react-native';

// Animation timing constants
const SHOW_CURRENT_DURATION = 3000; // Time to show current state
const SHOW_FUTURE_DURATION = 2000; // Time to show future state
const TRANSITION_DURATION = 600; // Fade transition time (current → future only)
const TOTAL_CYCLE = SHOW_CURRENT_DURATION + TRANSITION_DURATION + SHOW_FUTURE_DURATION;

class AnimationSyncManager {
  private startTime: number;
  private globalAnimatedValue: Animated.Value;
  private isRunning = false;

  constructor() {
    this.startTime = Date.now();
    this.globalAnimatedValue = new Animated.Value(0);
  }

  /**
   * Get the global animated value that all components can use
   */
  getAnimatedValue(): Animated.Value {
    return this.globalAnimatedValue;
  }

  /**
   * Get the current animation progress (0 to 1) based on global time
   */
  getCurrentProgress(): number {
    const elapsed = (Date.now() - this.startTime) % TOTAL_CYCLE;
    
    if (elapsed < SHOW_CURRENT_DURATION) {
      // Showing current (value = 0)
      return 0;
    } else if (elapsed < SHOW_CURRENT_DURATION + TRANSITION_DURATION) {
      // Transitioning to future (0 -> 1)
      return (elapsed - SHOW_CURRENT_DURATION) / TRANSITION_DURATION;
    } else {
      // Showing future (value = 1)
      return 1;
    }
  }

  /**
   * Start the global animation loop
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    
    // Set initial value
    this.globalAnimatedValue.setValue(this.getCurrentProgress());
    
    this.runLoop();
  }

  private runLoop = () => {
    if (!this.isRunning) return;

    const elapsed = (Date.now() - this.startTime) % TOTAL_CYCLE;
    
    if (elapsed < SHOW_CURRENT_DURATION) {
      // Show current, then transition to future
      const delay = SHOW_CURRENT_DURATION - elapsed;
      setTimeout(() => {
        if (!this.isRunning) return;
        Animated.timing(this.globalAnimatedValue, {
          toValue: 1,
          duration: TRANSITION_DURATION,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }).start(() => this.runLoop());
      }, delay);
    } else if (elapsed < SHOW_CURRENT_DURATION + TRANSITION_DURATION) {
      // Mid-transition to future, complete it
      const remaining = SHOW_CURRENT_DURATION + TRANSITION_DURATION - elapsed;
      Animated.timing(this.globalAnimatedValue, {
        toValue: 1,
        duration: remaining,
        useNativeDriver: true,
        easing: Easing.inOut(Easing.ease),
      }).start(() => this.runLoop());
    } else {
      // Show future, then instantly reset to current (no animation)
      const delay = TOTAL_CYCLE - elapsed;
      setTimeout(() => {
        if (!this.isRunning) return;
        // Instant reset - no animation
        this.globalAnimatedValue.setValue(0);
        this.runLoop();
      }, delay);
    }
  };

  /**
   * Stop the animation
   */
  stop() {
    this.isRunning = false;
    this.globalAnimatedValue.stopAnimation();
  }

  /**
   * Reset the animation cycle
   */
  reset() {
    this.startTime = Date.now();
    this.globalAnimatedValue.setValue(0);
    if (this.isRunning) {
      this.globalAnimatedValue.stopAnimation();
      this.runLoop();
    }
  }
}

// Singleton instance
export const animationSync = new AnimationSyncManager();

// Auto-start the animation
animationSync.start();
