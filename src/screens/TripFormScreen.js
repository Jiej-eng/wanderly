import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppText from '../components/AppText';
import Chip from '../components/Chip';
import IconButton from '../components/IconButton';
import PressableScale from '../components/PressableScale';
import PrimaryButton from '../components/PrimaryButton';
import { useTrips } from '../context/TripsContext';
import { DESTINATIONS, getDestination } from '../data/destinations';
import { colors, fonts, radius, shadow } from '../theme';
import { endDateFor, formatDayMonth, formatRange, parseDateKey, upcomingDays } from '../utils/date';

const STATUS_OPTIONS = [
  { key: 'planned', label: 'Planned' },
  { key: 'ongoing', label: 'Travelling' },
  { key: 'completed', label: 'Completed' },
];

export default function TripFormScreen({ route, navigation }) {
  const { tripId, destinationId: presetDestination, nights: presetNights } = route.params || {};
  const { trips, addTrip, updateTrip } = useTrips();
  const existing = trips.find((trip) => trip.id === tripId);

  const days = useMemo(() => {
    const list = upcomingDays(21);
    // When editing a trip whose start date is already in the past, keep that
    // date in the strip so the selected value is always visible.
    if (existing?.startDate && !list.some((day) => day.key === existing.startDate)) {
      const date = parseDateKey(existing.startDate);
      list.unshift({
        key: existing.startDate,
        weekday: date.toLocaleDateString('en-GB', { weekday: 'short' }),
        day: date.getDate(),
        month: date.toLocaleDateString('en-GB', { month: 'short' }),
        isWeekend: [0, 6].includes(date.getDay()),
      });
    }
    return list;
  }, [existing]);
  const [destinationId, setDestinationId] = useState(
    existing?.destinationId || presetDestination || DESTINATIONS[0].id
  );
  const [startDate, setStartDate] = useState(existing?.startDate || days[0].key);
  const [nights, setNights] = useState(existing?.nights || presetNights || 3);
  const [status, setStatus] = useState(existing?.status || 'planned');
  const [notes, setNotes] = useState(existing?.notes || '');

  const destination = getDestination(destinationId);
  const isEditing = Boolean(existing);

  const changeNights = (delta) => {
    setNights((current) => Math.min(30, Math.max(1, Number(current) + delta)));
  };

  const save = () => {
    if (!destinationId) {
      Alert.alert('Choose a destination', 'Pick a place from the list before saving.');
      return;
    }
    const payload = { destinationId, startDate, nights, status, notes };
    if (isEditing) {
      updateTrip(existing.id, payload);
    } else {
      addTrip(payload);
    }
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <IconButton name="close" onPress={() => navigation.goBack()} accessibilityLabel="Cancel" />
        <View style={styles.headerCopy}>
          <AppText variant="label" color={colors.primary}>
            {isEditing ? 'Update' : 'New'}
          </AppText>
          <AppText variant="h2">{isEditing ? 'Edit trip' : 'Plan a trip'}</AppText>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={12}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <AppText variant="label" color={colors.muted}>
              Destination
            </AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.destinations}>
              {DESTINATIONS.map((item) => {
                const selected = item.id === destinationId;
                return (
                  <PressableScale
                    key={item.id}
                    onPress={() => setDestinationId(item.id)}
                    style={styles.destinationItem}
                    accessibilityLabel={`Choose ${item.name}`}
                  >
                    <View style={[styles.destinationImageWrap, selected && styles.destinationSelected]}>
                      <Image source={item.image} style={styles.destinationImage} contentFit="cover" transition={180} />
                      {selected ? (
                        <View style={styles.check}>
                          <Ionicons name="checkmark" size={12} color={colors.white} />
                        </View>
                      ) : null}
                    </View>
                    <AppText
                      variant="caption"
                      color={selected ? colors.primary : colors.muted}
                      numberOfLines={1}
                      style={styles.destinationLabel}
                    >
                      {item.name}
                    </AppText>
                  </PressableScale>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <View style={styles.labelRow}>
              <AppText variant="label" color={colors.muted}>
                Start date
              </AppText>
              <AppText variant="caption" color={colors.primary}>
                {formatRange(startDate, nights)}
              </AppText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days}>
              {days.map((day) => {
                const selected = day.key === startDate;
                return (
                  <PressableScale
                    key={day.key}
                    onPress={() => setStartDate(day.key)}
                    style={[styles.day, selected && styles.daySelected]}
                  >
                    <AppText
                      variant="caption"
                      color={selected ? 'rgba(255,255,255,0.7)' : colors.muted}
                    >
                      {day.weekday.toUpperCase()}
                    </AppText>
                    <AppText
                      variant="h2"
                      color={selected ? colors.white : colors.ink}
                      style={styles.dayNumber}
                    >
                      {day.day}
                    </AppText>
                    <AppText
                      variant="caption"
                      color={selected ? 'rgba(255,255,255,0.7)' : colors.faint}
                    >
                      {day.month.toUpperCase()}
                    </AppText>
                  </PressableScale>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <AppText variant="label" color={colors.muted}>
              Length of stay
            </AppText>
            <View style={styles.stepperRow}>
              <PressableScale
                onPress={() => changeNights(-1)}
                style={styles.stepperButton}
                accessibilityLabel="One night fewer"
              >
                <Ionicons name="remove" size={20} color={colors.primary} />
              </PressableScale>
              <View style={styles.stepperValue}>
                <AppText variant="title">{nights}</AppText>
                <AppText variant="caption" color={colors.muted}>
                  {nights === 1 ? 'NIGHT' : 'NIGHTS'}
                </AppText>
              </View>
              <PressableScale
                onPress={() => changeNights(1)}
                style={styles.stepperButton}
                accessibilityLabel="One night more"
              >
                <Ionicons name="add" size={20} color={colors.primary} />
              </PressableScale>
            </View>
            <AppText variant="small" color={colors.muted}>
              Returns {formatDayMonth(endDateFor(startDate, nights))}
            </AppText>
          </View>

          <View style={styles.section}>
            <AppText variant="label" color={colors.muted}>
              Status
            </AppText>
            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map((option) => (
                <Chip
                  key={option.key}
                  testID={`form-status-${option.key}`}
                  label={option.label}
                  selected={status === option.key}
                  onPress={() => setStatus(option.key)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="label" color={colors.muted}>
              Notes
            </AppText>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Who is coming, what you have booked, what you cannot miss..."
              placeholderTextColor={colors.faint}
              style={styles.notes}
              multiline
              textAlignVertical="top"
            />
          </View>

          {destination ? (
            <View style={styles.summary}>
              <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
              <AppText variant="caption" color={colors.inkSoft} style={styles.summaryText}>
                {destination.name} · {destination.bestSeason} · {destination.budget}
              </AppText>
            </View>
          ) : null}
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            testID="save-trip"
            title={isEditing ? 'Save changes' : 'Add trip'}
            icon={isEditing ? 'checkmark' : 'add'}
            onPress={save}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 12,
  },
  headerCopy: {
    flex: 1,
    alignItems: 'center',
  },
  headerSpacer: {
    width: 42,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 26,
  },
  section: {
    gap: 10,
  },
  destinations: {
    gap: 12,
    paddingVertical: 2,
  },
  destinationItem: {
    width: 74,
    alignItems: 'center',
    gap: 6,
  },
  destinationImageWrap: {
    width: 74,
    height: 90,
    borderRadius: radius.md,
    padding: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  destinationSelected: {
    borderColor: colors.primary,
  },
  destinationImage: {
    width: '100%',
    height: '100%',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
  },
  check: {
    position: 'absolute',
    right: 4,
    top: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  destinationLabel: {
    maxWidth: 74,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  days: {
    gap: 8,
    paddingVertical: 2,
  },
  day: {
    width: 56,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    gap: 2,
  },
  daySelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayNumber: {
    fontSize: 20,
    lineHeight: 24,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow.soft,
  },
  stepperButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  notes: {
    minHeight: 104,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  summaryText: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
});
