# Common Anti-patterns & Fixes

## Re-render Anti-patterns

### Inline Functions in Props
```typescript
// ❌ Anti-pattern: Creates new function every render
<TouchableOpacity onPress={() => navigation.navigate('Details', { id: item.id })}>

// ✅ Fix: Memoize with useCallback
const handlePress = useCallback(() => {
  navigation.navigate('Details', { id: item.id });
}, [item.id, navigation]);

<TouchableOpacity onPress={handlePress}>
```

### Inline Style Objects
```typescript
// ❌ Anti-pattern: New object every render
<View style={{ flex: 1, padding: 16, backgroundColor: theme.background }}>

// ✅ Fix: Use StyleSheet or useMemo for dynamic styles
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 }
});

// For dynamic values:
const dynamicStyle = useMemo(() => ({
  backgroundColor: theme.background
}), [theme.background]);

<View style={[styles.container, dynamicStyle]}>
```

### Context Causing Global Re-renders
```typescript
// ❌ Anti-pattern: Everything re-renders on any change
const AppContext = createContext({ user: null, theme: 'light', settings: {} });

function App() {
  const [state, setState] = useState({ user: null, theme: 'light', settings: {} });
  return (
    <AppContext.Provider value={state}>
      <Everything />
    </AppContext.Provider>
  );
}

// ✅ Fix: Split contexts by update frequency
const UserContext = createContext(null);
const ThemeContext = createContext('light');
const SettingsContext = createContext({});

// Or use Zustand with selectors:
const useTheme = () => useStore(state => state.theme);
```

## List Anti-patterns

### No Virtualization
```typescript
// ❌ Anti-pattern: Renders ALL items immediately
<ScrollView>
  {items.map(item => <ItemCard key={item.id} item={item} />)}
</ScrollView>

// ✅ Fix: Use FlatList or FlashList
<FlatList
  data={items}
  keyExtractor={item => item.id}
  renderItem={({ item }) => <ItemCard item={item} />}
/>

// Even better for large lists:
import { FlashList } from '@shopify/flash-list';
<FlashList
  data={items}
  estimatedItemSize={80}
  renderItem={({ item }) => <ItemCard item={item} />}
/>
```

### Index as Key
```typescript
// ❌ Anti-pattern: Breaks reconciliation on reorder
{items.map((item, index) => <Item key={index} data={item} />)}

// ✅ Fix: Use stable unique identifier
{items.map(item => <Item key={item.id} data={item} />)}
```

### Heavy renderItem
```typescript
// ❌ Anti-pattern: Complex component in render prop
<FlatList
  data={data}
  renderItem={({ item }) => (
    <View>
      <Image source={{ uri: item.image }} />
      <Text>{formatDate(item.date)}</Text>
      <TouchableOpacity onPress={() => handleAction(item)}>
        <Text>Action</Text>
      </TouchableOpacity>
    </View>
  )}
/>

// ✅ Fix: Extract and memoize
const MemoizedItem = React.memo(({ item, onAction }) => (
  <View>
    <Image source={{ uri: item.image }} />
    <Text>{formatDate(item.date)}</Text>
    <TouchableOpacity onPress={onAction}>
      <Text>Action</Text>
    </TouchableOpacity>
  </View>
));

const renderItem = useCallback(({ item }) => (
  <MemoizedItem item={item} onAction={() => handleAction(item)} />
), [handleAction]);

<FlatList data={data} renderItem={renderItem} />
```

## Animation Anti-patterns

### JS Thread Animations
```typescript
// ❌ Anti-pattern: Animation runs on JS thread
Animated.timing(opacity, {
  toValue: 1,
  duration: 300,
}).start();

// ✅ Fix: Use native driver
Animated.timing(opacity, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true,  // Required for performance
}).start();
```

### No Animation Cleanup
```typescript
// ❌ Anti-pattern: Animation continues after unmount
useEffect(() => {
  const animation = Animated.loop(
    Animated.timing(rotation, { toValue: 1, duration: 1000, useNativeDriver: true })
  );
  animation.start();
}, []);

// ✅ Fix: Stop animation on cleanup
useEffect(() => {
  const animation = Animated.loop(
    Animated.timing(rotation, { toValue: 1, duration: 1000, useNativeDriver: true })
  );
  animation.start();
  
  return () => animation.stop();
}, []);
```

## Memory Leak Anti-patterns

### Missing useEffect Cleanup
```typescript
// ❌ Anti-pattern: Listeners accumulate
useEffect(() => {
  const subscription = AppState.addEventListener('change', handleAppState);
}, []);

// ✅ Fix: Return cleanup function
useEffect(() => {
  const subscription = AppState.addEventListener('change', handleAppState);
  return () => subscription.remove();
}, []);
```

### Timer Leaks
```typescript
// ❌ Anti-pattern: Interval keeps running
useEffect(() => {
  setInterval(() => {
    fetchData();
  }, 5000);
}, []);

// ✅ Fix: Clear interval
useEffect(() => {
  const interval = setInterval(() => {
    fetchData();
  }, 5000);
  
  return () => clearInterval(interval);
}, []);
```

### Async Operations After Unmount
```typescript
// ❌ Anti-pattern: State update on unmounted component
useEffect(() => {
  fetchData().then(data => setData(data));  // Component might be unmounted
}, []);

// ✅ Fix: Check mounted state or use abort controller
useEffect(() => {
  let mounted = true;
  
  fetchData().then(data => {
    if (mounted) setData(data);
  });
  
  return () => { mounted = false; };
}, []);

// Or with AbortController:
useEffect(() => {
  const controller = new AbortController();
  
  fetch(url, { signal: controller.signal })
    .then(res => res.json())
    .then(setData);
  
  return () => controller.abort();
}, [url]);
```

## Navigation Anti-patterns

### Expensive Screen Mounting
```typescript
// ❌ Anti-pattern: Heavy work on mount
function ProfileScreen() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetchUserData().then(setData);  // Runs even when screen not visible
  }, []);
}

// ✅ Fix: Use useFocusEffect
import { useFocusEffect } from '@react-navigation/native';

function ProfileScreen() {
  const [data, setData] = useState(null);
  
  useFocusEffect(
    useCallback(() => {
      fetchUserData().then(setData);
    }, [])
  );
}
```

### All Tabs Mounting Immediately
```typescript
// ❌ Anti-pattern: All tab screens mount at once
<Tab.Navigator>
  <Tab.Screen name="Home" component={HomeScreen} />
  <Tab.Screen name="Search" component={SearchScreen} />
  <Tab.Screen name="Profile" component={ProfileScreen} />
</Tab.Navigator>

// ✅ Fix: Enable lazy loading
<Tab.Navigator screenOptions={{ lazy: true }}>
  <Tab.Screen name="Home" component={HomeScreen} />
  <Tab.Screen name="Search" component={SearchScreen} />
  <Tab.Screen name="Profile" component={ProfileScreen} />
</Tab.Navigator>
```

## State Management Anti-patterns

### Storing Derived State
```typescript
// ❌ Anti-pattern: Storing computed values
const [items, setItems] = useState([]);
const [filteredItems, setFilteredItems] = useState([]);  // Derived!
const [itemCount, setItemCount] = useState(0);  // Derived!

useEffect(() => {
  setFilteredItems(items.filter(i => i.active));
  setItemCount(items.length);
}, [items]);

// ✅ Fix: Compute on render with useMemo
const [items, setItems] = useState([]);
const filteredItems = useMemo(() => items.filter(i => i.active), [items]);
const itemCount = items.length;  // No memo needed for simple operations
```