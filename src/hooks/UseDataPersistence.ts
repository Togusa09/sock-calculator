import { parseImportedRecord } from "@/lib/validation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SetStateAction, useEffect, useState } from "react";
import { CalculatorRecord, DEFAULT_RECORD } from "../lib/domain";

const STORAGE_KEY_V1 = "sock-calculator-record-v1";
const STORAGE_KEY = "sock-calculator-record-v2";

function persistenceErrorMessage(error: unknown): string {
  const detail = error instanceof Error ? ` ${error.message}` : "";
  return `Saved data could not be loaded or migrated and has been preserved.${detail}`;
}

function persistenceSaveErrorMessage(error: unknown): string {
  const detail = error instanceof Error ? ` ${error.message}` : "";
  return `Changes could not be saved.${detail}`;
}

type Props = {
  initialValue: CalculatorRecord;
  storageKey: string;
};

export function useDataPersistence(
  { initialValue, storageKey }: Props = {
    initialValue: DEFAULT_RECORD,
    storageKey: STORAGE_KEY,
  },
) {
  const [record, setRecord] = useState<CalculatorRecord>(initialValue);
  const [hydrated, setHydrated] = useState(false);
  const [persistenceError, setPersistenceError] = useState<string | null>(null);

  useEffect(() => {
    const restore = async () => {
      try {
        const saved = await AsyncStorage.getItem(storageKey);
        if (saved) {
          setRecord(parseImportedRecord(saved));
        } else {
          const legacy = await AsyncStorage.getItem(STORAGE_KEY_V1);
          if (legacy) {
            const migrated = parseImportedRecord(legacy);
            await AsyncStorage.setItem(storageKey, JSON.stringify(migrated));
            setRecord(migrated);
            await AsyncStorage.removeItem(STORAGE_KEY_V1);
          }
        }
        setHydrated(true);
      } catch (error) {
        setPersistenceError(persistenceErrorMessage(error));
      }
    };
    const restoreId = window.setTimeout(restore, 0);
    return () => window.clearTimeout(restoreId);
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(storageKey, JSON.stringify(record)).catch((error) =>
      setPersistenceError(persistenceSaveErrorMessage(error)),
    );
  }, [hydrated, record, storageKey]);

  function setRecordFromExternal(
    value: SetStateAction<CalculatorRecord>,
  ): void {
    setPersistenceError(null);
    setHydrated(true);
    setRecord(value);
  }

  function updateRecord(update: Partial<CalculatorRecord>) {
    setPersistenceError(null);
    setHydrated(true);
    setRecord((current) => ({ ...current, ...update }));
  }

  function updateMeasurements(
    update: Partial<CalculatorRecord["measurements"]>,
  ) {
    setPersistenceError(null);
    setHydrated(true);
    setRecord((current) => ({
      ...current,
      measurements: { ...current.measurements, ...update },
    }));
  }

  function updateTension(update: Partial<CalculatorRecord["tension"]>) {
    setPersistenceError(null);
    setHydrated(true);
    setRecord((current) => ({
      ...current,
      tension: { ...current.tension, ...update },
    }));
  }

  function updateConstruction(
    update: Partial<CalculatorRecord["construction"]>,
  ) {
    setPersistenceError(null);
    setHydrated(true);
    setRecord((current) => ({
      ...current,
      construction: { ...current.construction, ...update },
    }));
  }

  return {
    record,
    persistenceError,
    setRecord: setRecordFromExternal,
    updateRecord,
    updateMeasurements,
    updateTension,
    updateConstruction,
  };
}
