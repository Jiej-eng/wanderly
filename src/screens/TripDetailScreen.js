import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppText from '../components/AppText';
import Chip from '../components/Chip';
import IconButton from '../components/IconButton';
import PressableScale from '../components/PressableScale';
import PrimaryButton from '../components/PrimaryButton';
import StatusPill from '../components/StatusPill';
import { useTrips } from '../context/TripsContext';
import { getDestination } from '../data/destinations';
import { colors, fonts, radius, shadow } from '../theme';
import { formatLong, formatRange, endDateFor } from '../utils/date';

const STATUS_OPTIONS = [
  { key: 'planned', label: 'Planned' },
  { key: 'ongoing', label: 'Travelling' },
  { key: 'completed', label: 'Completed' },
];

export default function TripDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const { trips, updateTrip, deleteTrip, addPhoto, removePhoto } = useTrips();
  const trip = trips.find((item) => item.id === id);
  const destination = trip ? getDestination(trip.destinationId) : null;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [editingNotes, setEditingNotes] = useState(false);
  const [draftNotes, setDraftNotes] = useState(trip?.notes || '');

  if (!trip || !destination) {
    return (
      <View style={styles.missing}>
        <AppText variant="h2">This trip has been removed</AppText>
        <PrimaryButton title="Back to my trips" onPress={() => navigation.goBack()} style={{ marginTop: 16 }} />
      </View>
    );
  }

  const photoSize = (width - 40 - 16) / 3;

  const shareTrip = async () => {
    try {
      await Share.share({
        message: `${destination.name}, ${destination.country}\n${formatRange(
          trip.startDate,
          trip.nights
        )} · ${trip.nights} nights\n\nPlanned with Wanderly.`,
      });
    } catch (error) {
      console.warn('Share failed', error);
    }
  };

  const pickPhoto = async (source) => {
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            'Camera access needed',
            'Allow camera access in system settings to add a photo to this trip.'
          );
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          quality: 0.6,
          allowsEditing: true,
          aspect: [4, 3],
        });
        if (!result.canceled) addPhoto(trip.id, result.assets[0].uri);
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(
            'Photo library access needed',
            'Allow photo access in system settings to attach an existing picture.'
          );
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.6,
          allowsEditing: true,
          aspect: [4, 3],
        });
        if (!result.canceled) addPhoto(trip.id, result.assets[0].uri);
      }
    } catch (error) {
      console.warn('Image picker failed', error);
      Alert.alert('Something went wrong', 'The camera or library could not be opened.');
    }
  };

  const addPhotoFlow = () => {
    Alert.alert('Add a memory', 'Where should the photo come from?', [
      { text: 'Camera', onPress: () => pickPhoto('camera') },
      { text: 'Photo library', onPress: () => pickPhoto('library') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const saveNotes = () => {
    updateTrip(trip.id, { notes: draftNotes.trim() });
    setEditingNotes(false);
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete this trip?',
      'The dates, notes and photos will be removed from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTrip(trip.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const confirmRemovePhoto = (uri) => {
    Alert.alert('Remove this photo?', 'The image will be deleted from this trip.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removePhoto(trip.id, uri) },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Image source={destination.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={220} />
          <LinearGradient
            colors={['rgba(9,26,23,0.5)', 'rgba(9,26,23,0.05)', 'rgba(9,26,23,0.6)']}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.heroActions, { paddingTop: insets.top + 8 }]}>
            <IconButton name="arrow-back" variant="frost" onPress={() => navigation.goBack()} accessibilityLabel="Go back" />
            <IconButton name="share-outline" variant="frost" onPress={shareTrip} accessibilityLabel="Share this trip" />
          </View>
          <View style={styles.heroCopy}>
            <StatusPill status={trip.status} />
            <AppText variant="display" color={colors.white} style={styles.heroTitle}>
              {destination.name}
            </AppText>
            <AppText variant="small" color="rgba(255,255,255,0.85)">
              {destination.country} · {trip.nights} {trip.nights === 1 ? 'night' : 'nights'}
            </AppText>
          </View>
        </View>

        <View style={styles.sheet}>
          <View style={[styles.dateCard, shadow.soft]}>
            <View style={styles.dateBlock}>
              <AppText variant="caption" color={colors.muted}>
                DEPARTS
              </AppText>
              <AppText variant="smallStrong">{formatLong(trip.startDate)}</AppText>
            </View>
            <Ionicons name="arrow-forward" size={16} color={colors.faint} />
            <View style={styles.dateBlock}>
              <AppText variant="caption" color={colors.muted}>
                RETURNS
              </AppText>
              <AppText variant="smallStrong">{formatLong(endDateFor(trip.startDate, trip.nights))}</AppText>
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="h2">Status</AppText>
            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map((option) => (
                <Chip
                  key={option.key}
                  testID={`trip-status-${option.key}`}
                  label={option.label}
                  selected={trip.status === option.key}
                  onPress={() => updateTrip(trip.id, { status: option.key })}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppText variant="h2">Notes</AppText>
              {!editingNotes ? (
                <PressableScale
                  testID="edit-notes"
                  onPress={() => {
                    setDraftNotes(trip.notes || '');
                    setEditingNotes(true);
                  }}
                  style={styles.editLink}
                >
                  <Ionicons name="create-outline" size={15} color={colors.primary} />
                  <AppText variant="smallStrong" color={colors.primary}>
                    {trip.notes ? 'Edit' : 'Add'}
                  </AppText>
                </PressableScale>
              ) : null}
            </View>

            {editingNotes ? (
              <View style={styles.noteEditor}>
                <TextInput
                  value={draftNotes}
                  onChangeText={setDraftNotes}
                  placeholder="Flights, reservations, who you are travelling with..."
                  placeholderTextColor={colors.faint}
                  style={styles.noteInput}
                  multiline
                  autoFocus
                />
                <View style={styles.noteActions}>
                  <PrimaryButton
                    title="Cancel"
                    variant="secondary"
                    small
                    onPress={() => setEditingNotes(false)}
                    style={styles.noteButton}
                  />
                  <PrimaryButton title="Save note" small onPress={saveNotes} style={styles.noteButton} />
                </View>
              </View>
            ) : (
              <View style={styles.noteCard}>
                <AppText variant="body" color={trip.notes ? colors.inkSoft : colors.faint}>
                  {trip.notes || 'No notes yet. Add flight numbers, bookings or a reminder of why you picked this place.'}
                </AppText>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppText variant="h2">Photo memories</AppText>
              <AppText variant="caption" color={colors.muted}>
                {trip.photos?.length || 0} SAVED
              </AppText>
            </View>
            <View style={styles.photoGrid}>
              {(trip.photos || []).map((uri, index) => (
                <View key={uri} style={{ width: photoSize, height: photoSize }}>
                  <Image
                    source={{ uri }}
                    style={styles.photo}
                    contentFit="cover"
                    transition={180}
                    accessibilityLabel={`Trip photo ${index + 1}`}
                  />
                  <PressableScale
                    onPress={() => confirmRemovePhoto(uri)}
                    style={styles.photoRemove}
                    accessibilityLabel={`Remove photo ${index + 1}`}
                  >
                    <Ionicons name="close" size={13} color={colors.white} />
                  </PressableScale>
                </View>
              ))}
              <PressableScale
                onPress={addPhotoFlow}
                style={[styles.photoAdd, { width: photoSize, height: photoSize }]}
              >
                <Ionicons name="camera-outline" size={22} color={colors.primary} />
                <AppText variant="caption" color={colors.primary} align="center">
                  ADD PHOTO
                </AppText>
              </PressableScale>
            </View>
            <AppText variant="caption" color={colors.faint} style={styles.photoHint}>
              Photos are copied into the app's document directory, not just referenced from the
              camera cache.
            </AppText>
          </View>

          <View style={styles.section}>
            <AppText variant="h2">Danger zone</AppText>
            <PrimaryButton
              title="Delete this trip"
              icon="trash-outline"
              variant="danger"
              onPress={confirmDelete}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    paddingBottom: 40,
  },
  hero: {
    height: 330,
    justifyContent: 'space-between',
    backgroundColor: colors.primaryDark,
  },
  heroActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  heroCopy: {
    padding: 20,
    paddingBottom: 44,
    gap: 5,
  },
  heroTitle: {
    marginTop: 4,
  },
  sheet: {
    marginTop: -24,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: colors.bg,
    padding: 20,
    gap: 26,
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  dateBlock: {
    flex: 1,
    gap: 3,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  editLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  noteCard: {
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  noteEditor: {
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    gap: 12,
  },
  noteInput: {
    minHeight: 96,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  noteActions: {
    flexDirection: 'row',
    gap: 10,
  },
  noteButton: {
    flex: 1,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  photoRemove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(9,26,23,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoAdd: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    backgroundColor: 'rgba(227,239,234,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoHint: {
    lineHeight: 16,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    backgroundColor: colors.bg,
  },
});