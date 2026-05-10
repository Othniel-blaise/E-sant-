// app/splash.tsx
import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const heartPulse = useRef(new Animated.Value(1)).current;
  const slideUp = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Animation du logo (fade + scale)
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Animation pulsation du cœur
    Animated.loop(
      Animated.sequence([
        Animated.timing(heartPulse, {
          toValue: 1.2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(heartPulse, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Animation du texte (slide up)
    Animated.timing(slideUp, {
      toValue: 0,
      duration: 1000,
      delay: 400,
      useNativeDriver: true,
    }).start();

    // Redirection vers onboarding après 2.5 secondes
    const timer = setTimeout(() => {
      router.replace('/onboarding');
    }, 2500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.container}>
      {/* Cercles décoratifs animés en arrière-plan */}
      <View style={styles.backgroundCircle1} />
      <View style={styles.backgroundCircle2} />
      <View style={styles.backgroundCircle3} />

      {/* Logo animé */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Icône cœur avec animation de pulsation */}
        <Animated.View
          style={[
            styles.heartIconContainer,
            {
              transform: [{ scale: heartPulse }],
            },
          ]}
        >
          <View style={styles.heartLeft} />
          <View style={styles.heartRight} />
        </Animated.View>

        {/* Badge "+ santé" */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>+ santé</Text>
        </View>
      </Animated.View>

      {/* Texte animé */}
      <Animated.View
        style={[
          styles.textContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideUp }],
          },
        ]}
      >
        <Text style={styles.title}>CARNET SANTÉ</Text>
        <Text style={styles.subtitle}>DIGITAL</Text>
        <View style={styles.divider} />
        <Text style={styles.tagline}>Votre santé, notre priorité 💚</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#17A2B8',
    position: 'relative',
  },
  // Cercles décoratifs colorés
  backgroundCircle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(32, 201, 151, 0.3)',
    top: -100,
    right: -100,
  },
  backgroundCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 217, 61, 0.2)',
    bottom: 100,
    left: -50,
  },
  backgroundCircle3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    top: height / 2,
    right: 30,
  },
  // Logo
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  heartIconContainer: {
    width: 120,
    height: 120,
    marginBottom: 20,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartLeft: {
    position: 'absolute',
    width: 70,
    height: 70,
    backgroundColor: '#FF6B6B',
    borderRadius: 40,
    top: 10,
    left: 10,
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
  },
  heartRight: {
    position: 'absolute',
    width: 70,
    height: 70,
    backgroundColor: '#FFFFFF',
    borderRadius: 40,
    top: 10,
    right: 10,
    transform: [{ rotate: '45deg' }],
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  badge: {
    backgroundColor: '#FFD93D',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#FFD93D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  badgeText: {
    color: '#2C3E50',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Texte
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 28,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 3,
    marginTop: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  divider: {
    width: 80,
    height: 3,
    backgroundColor: '#FFD93D',
    marginVertical: 15,
    borderRadius: 2,
  },
  tagline: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '500',
    opacity: 0.95,
    textAlign: 'center',
  },
});