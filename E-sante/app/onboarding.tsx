// app/onboarding.tsx
import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    title: 'Bienvenue sur',
    subtitle: 'Carnet Santé Digital',
    description:
      'Gérez votre santé en toute simplicité avec une application intuitive et sécurisée',
    icon: 'heart',
    color: '#FF6B6B',
    backgroundColor: '#17A2B8',
  },
  {
    id: 2,
    title: 'Suivi médical',
    subtitle: 'Centralisé',
    description:
      'Consultez vos rendez-vous, ordonnances et résultats médicaux en un seul endroit',
    icon: 'document-text',
    color: '#FFD93D',
    backgroundColor: '#20C997',
  },
  {
    id: 3,
    title: 'Sécurisé et',
    subtitle: 'Confidentiel',
    description: 'Vos données de santé sont protégées et accessibles uniquement par vous',
    icon: 'shield-checkmark',
    color: '#17A2B8',
    backgroundColor: '#6C63FF',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / width);
        setCurrentIndex(index);
      },
    }
  );

  const scrollTo = (index: number) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: index * width, animated: true });
    }
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      scrollTo(currentIndex + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    router.replace('/auth/login')

  };

  return (
    <View style={styles.container}>
      {/* Bouton Skip */}
      <TouchableOpacity style={styles.skipButton} onPress={handleFinish}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Slides */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        bounces={false}
      >
        {slides.map((item) => (
          <View key={item.id} style={[styles.slide, { backgroundColor: item.backgroundColor }]}>
            {/* Cercles décoratifs */}
            <View style={[styles.circle, styles.circle1]} />
            <View style={[styles.circle, styles.circle2]} />

            {/* Contenu */}
            <View style={styles.content}>
              {/* Icône */}
              <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
                {/* <Ionicons name={item.icon} size={80} color="#FFFFFF" /> */}
              </View>

              {/* Texte */}
              <View style={styles.textContainer}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Pagination */}
        <View style={styles.pagination}>
          {slides.map((_, index) => {
            const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 30, 10],
              extrapolate: 'clamp',
            });

            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={index}
                style={[styles.dot, { width: dotWidth, opacity, backgroundColor: '#FFFFFF' }]}
              />
            );
          })}
        </View>

        {/* Bouton Suivant / Commencer */}
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          {currentIndex === slides.length - 1 ? (
            <Text style={styles.nextButtonText}>Commencer</Text>
          ) : (
            <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#17A2B8' },
  slide: { width, height, justifyContent: 'center', alignItems: 'center' },
  circle: { position: 'absolute', borderRadius: 1000, backgroundColor: 'rgba(255, 255, 255, 0.1)' },
  circle1: { width: 300, height: 300, top: -100, right: -100 },
  circle2: { width: 200, height: 200, bottom: 100, left: -50 },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  skipText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, paddingTop: 100 },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  textContainer: { alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center', marginBottom: 5 },
  subtitle: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center', marginBottom: 20 },
  description: { fontSize: 16, color: '#FFFFFF', textAlign: 'center', lineHeight: 24, opacity: 0.9, paddingHorizontal: 20 },
  footer: { position: 'absolute', bottom: 50, width: '100%', paddingHorizontal: 40 },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  dot: { height: 10, borderRadius: 5, marginHorizontal: 5 },
  nextButton: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  nextButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
