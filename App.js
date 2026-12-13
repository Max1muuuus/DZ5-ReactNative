import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const STORAGE_KEYS = {
  name: 'pet_name',
  food: 'pet_food',
  color: 'pet_color',
  visits: 'visits',
};

const DEFAULT_COLOR = '#FFF8E7';

const COLORS = [
  { label: 'Жовтий', value: '#FFF1A8' },
  { label: 'Блакитний', value: '#CDEEFF' },
  { label: 'Рожевий', value: '#FFD6E7' },
];

export default function App() {
  const [petName, setPetName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [food, setFood] = useState(0);
  const [selectedColor, setSelectedColor] = useState(DEFAULT_COLOR);
  const [visits, setVisits] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const foodRef = useRef(0);

  useEffect(() => {
    async function loadData() {
      try {
        const [storedName, storedFood, storedColor, storedVisits] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.name),
            AsyncStorage.getItem(STORAGE_KEYS.food),
            AsyncStorage.getItem(STORAGE_KEYS.color),
            AsyncStorage.getItem(STORAGE_KEYS.visits),
          ]);

        const loadedFood = storedFood === null ? 0 : Number(storedFood);
        const safeFood = Number.isFinite(loadedFood)
          ? Math.min(10, Math.max(0, loadedFood))
          : 0;
        const loadedVisits =
          storedVisits === null ? 0 : Number(storedVisits);
        const safeVisits =
          Number.isFinite(loadedVisits) && loadedVisits >= 0
            ? loadedVisits
            : 0;
        const nextVisits = safeVisits + 1;

        setPetName(storedName || '');
        setNameInput(storedName || '');
        setFood(safeFood);
        foodRef.current = safeFood;
        setSelectedColor(storedColor || DEFAULT_COLOR);
        setVisits(nextVisits);
        await AsyncStorage.setItem(STORAGE_KEYS.visits, String(nextVisits));
      } catch (error) {
        Alert.alert('Помилка', 'Не вдалося завантажити дані улюбленця.');
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  async function saveName() {
    const trimmedName = nameInput.trim();

    try {
      if (trimmedName) {
        await AsyncStorage.setItem(STORAGE_KEYS.name, trimmedName);
        setPetName(trimmedName);
        setNameInput(trimmedName);
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.name);
        setPetName('');
        setNameInput('');
      }
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося зберегти імʼя.');
    }
  }

  async function eraseName() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.name);
      setPetName('');
      setNameInput('');
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося видалити імʼя.');
    }
  }

  async function feedPet() {
    const nextFood = Math.min(foodRef.current + 1, 10);

    if (nextFood === foodRef.current) {
      return;
    }

    try {
      await AsyncStorage.setItem(STORAGE_KEYS.food, String(nextFood));
      foodRef.current = nextFood;
      setFood(nextFood);
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося зберегти ситість.');
    }
  }

  async function resetFood() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.food);
      foodRef.current = 0;
      setFood(0);
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося скинути ситість.');
    }
  }

  async function chooseColor(color) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.color, color);
      setSelectedColor(color);
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося зберегти колір.');
    }
  }

  async function resetAll() {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.name),
        AsyncStorage.removeItem(STORAGE_KEYS.food),
        AsyncStorage.removeItem(STORAGE_KEYS.color),
        AsyncStorage.removeItem(STORAGE_KEYS.visits),
      ]);

      foodRef.current = 0;
      setPetName('');
      setNameInput('');
      setFood(0);
      setSelectedColor(DEFAULT_COLOR);
      setVisits(0);
    } catch (error) {
      Alert.alert('Помилка', 'Не вдалося скинути дані.');
    }
  }

  function getCatEmoji() {
    if (food <= 2) {
      return '😿';
    }
    if (food <= 5) {
      return '😺';
    }
    return '😻';
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <Text style={styles.loadingText}>Завантаження...</Text>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: selectedColor }]}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Мій улюбленець</Text>
          <Text style={styles.visitText}>
            Ти навідуєш Мурчика вже {visits}-й раз
          </Text>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.catEmoji}>{getCatEmoji()}</Text>
          <Text style={styles.petNameText}>
            {petName
              ? `Мого улюбленця звати ${petName}`
              : 'У мене ще немає імені 😿'}
          </Text>
          {food === 10 && (
            <Text style={styles.fullText}>Я наївся! 🙀</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Як звати котика?</Text>
          <TextInput
            value={nameInput}
            onChangeText={setNameInput}
            placeholder="Введи імʼя"
            placeholderTextColor="#8A8291"
            style={styles.input}
          />
          <View style={styles.buttonRow}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              onPress={saveName}
            >
              <Text style={styles.primaryButtonText}>Дати імʼя</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
              onPress={eraseName}
            >
              <Text style={styles.secondaryButtonText}>Витерти гумкою</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Годування</Text>
          <Text style={styles.foodValue}>Ситість: {food}/10</Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${food * 10}%` },
              ]}
            />
          </View>
          <View style={styles.buttonRow}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              onPress={feedPet}
            >
              <Text style={styles.primaryButtonText}>🍖 Погодувати</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
              onPress={resetFood}
            >
              <Text style={styles.secondaryButtonText}>Почати з нуля</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Колір будиночка</Text>
          <View style={styles.colorRow}>
            {COLORS.map((item) => (
              <Pressable
                key={item.value}
                style={({ pressed }) => [
                  styles.colorButton,
                  { backgroundColor: item.value },
                  selectedColor === item.value && styles.selectedColor,
                  pressed && styles.pressed,
                ]}
                onPress={() => chooseColor(item.value)}
              >
                <Text style={styles.colorButtonText}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.resetButton,
            pressed && styles.pressed,
          ]}
          onPress={resetAll}
        >
          <Text style={styles.resetButtonText}>Скинути все</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DEFAULT_COLOR,
  },
  loadingText: {
    fontSize: 18,
    color: '#5A5161',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#4B4252',
    textAlign: 'center',
  },
  visitText: {
    marginTop: 6,
    fontSize: 16,
    color: '#6E6575',
    textAlign: 'center',
  },
  heroCard: {
    alignItems: 'center',
    borderRadius: 28,
    paddingVertical: 24,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
  },
  catEmoji: {
    fontSize: 92,
    lineHeight: 108,
  },
  petNameText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4B4252',
    textAlign: 'center',
  },
  fullText: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '700',
    color: '#B45168',
  },
  card: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  sectionTitle: {
    marginBottom: 14,
    fontSize: 20,
    fontWeight: '700',
    color: '#4B4252',
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#D8CFDA',
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    fontSize: 17,
    color: '#4B4252',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  primaryButton: {
    flexGrow: 1,
    minHeight: 52,
    minWidth: 140,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: '#6F63A5',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryButton: {
    flexGrow: 1,
    minHeight: 52,
    minWidth: 140,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: '#EEEAF2',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#5A5161',
  },
  foodValue: {
    marginBottom: 10,
    fontSize: 17,
    fontWeight: '600',
    color: '#5A5161',
  },
  progressTrack: {
    height: 14,
    overflow: 'hidden',
    borderRadius: 7,
    backgroundColor: '#E8E2EA',
  },
  progressFill: {
    height: '100%',
    borderRadius: 7,
    backgroundColor: '#77C9A4',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorButton: {
    flexGrow: 1,
    minWidth: 92,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#4B4252',
  },
  colorButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4B4252',
  },
  resetButton: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    paddingHorizontal: 18,
    backgroundColor: '#B45168',
  },
  resetButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.72,
  },
});
