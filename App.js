import { StyleSheet, View, TextInput, Button, Alert } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { useEffect, useState } from "react";

const API_KEY = process.env.EXPO_PUBLIC_API_KEY;

export default function App() {
  const [address, setAddress] = useState("");
  const [region, setRegion] = useState(null);
  const [marker, setMarker] = useState(null);

  useEffect(() => {
    const getLocation = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("No permission to get location");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});

      setRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0322,
        longitudeDelta: 0.0221,
      });

      setMarker({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    };

    getLocation();
  }, []);

  const getCoordinates = async () => {
    if (!address) {
      Alert.alert("Please enter address");
      return;
    }

    try {
      const response = await fetch(
        `https://geocode.maps.co/search?q=${encodeURIComponent(address)}&api_key=${API_KEY}`,
      );

      const data = await response.json();
      console.log("API data:", data);

      if (data.length === 0) {
        Alert.alert("Address not found");
        return;
      }

      const latitude = parseFloat(data[0].lat);
      const longitude = parseFloat(data[0].lon);

      console.log("Coordinates:", latitude, longitude);

      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      setMarker({ latitude, longitude });
    } catch (error) {
      Alert.alert("Error fetching location");
    }
  };

  if (!region) {
    return null;
  }

  const zoomIn = () => {
    setRegion({
      ...region,
      latitudeDelta: region.latitudeDelta * 0.5,
      longitudeDelta: region.longitudeDelta * 0.5,
    });
  };

  const zoomOut = () => {
    setRegion({
      ...region,
      latitudeDelta: region.latitudeDelta * 2,
      longitudeDelta: region.longitudeDelta * 2,
    });
  };

  return (
    <View style={styles.container}>
      <MapView style={styles.map} region={region}>
        {marker && (
          <Marker
            coordinate={{
              latitude: region.latitude,
              longitude: region.longitude,
            }}
          />
        )}
      </MapView>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter address"
          value={address}
          onChangeText={setAddress}
        />
        <View style={styles.row}>
          <Button title="+" onPress={zoomIn} />
          <Button title="Show" onPress={getCoordinates} />
          <Button title="-" onPress={zoomOut} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchContainer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 10,
    borderRadius: 0,
    height: 120,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
    width: "100%",
    paddingHorizontal: 10,
  },
  input: {
    borderWidth: 1,
    padding: 8,
    backgroundColor: "white",
    borderRadius: 5,
    width: "100%",
  },
  map: { flex: 1 },
});
