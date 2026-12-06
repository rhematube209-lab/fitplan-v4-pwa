"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Download,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  Shield,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { useFitplan } from "@/components/providers/FitplanProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/progress";
import { getLocalDateKey } from "@/data/defaults";
import { exportDatasetToCsv } from "@/lib/backup";
import {
  fromInputWeight,
  toDisplayWeight,
} from "@/lib/nutrition";
import { isOwnerEmail } from "@/lib/owner";
import { downloadFile } from "@/lib/utils";
import type {
  FitplanDataset,
  FitnessGoals,
  LengthUnit,
  MealScheduleType,
  ThemePreference,
  UserPreferences,
  UserProfile,
  VolumeUnit,
  WeightUnit,
} from "@/types/fitplan";

export default function ProfilePage() {
  const router = useRouter();
  const {
    dataset,
    user,
    supabaseConfigured,
    pendingSyncCount,
    setTheme,
    updateProfileAndGoals,
    importV4DefaultProgram,
    importBackupJson,
    syncNow,
    signOut,
    resetAllLocalData,
    showToast,
  } = useFitplan();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleToggleNotificationSetting = async (
    key: keyof typeof dataset.preferences.notificationSettings
  ) => {
    const current = dataset.preferences.notificationSettings;
    const nextVal = !current[key];
    if (nextVal && typeof Notification !== "undefined") {
      if (Notification.permission === "default") {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          showToast(
            "Browser notification permission was not granted",
            "info"
          );
          return;
        }
      } else if (Notification.permission === "denied") {
        showToast(
          "Notifications are blocked in your browser settings",
          "error"
        );
        return;
      }
    }
    updateProfileAndGoals(undefined, undefined, {
      notificationSettings: {
        ...current,
        [key]: nextVal,
        enabled: key === "enabled" ? nextVal : current.enabled || nextVal,
      },
    });
  };

  const handleExportJson = () => {
    const payload = dataset.preferences.includePhotosInBackups
      ? dataset
      : { ...dataset, progressPhotos: [] };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `fitplan-backup-${getLocalDateKey()}.json`,
      "application/json"
    );
    showToast("JSON backup exported");
  };

  const handleExportCsv = () => {
    const csv = exportDatasetToCsv(dataset);
    downloadFile(
      csv,
      `fitplan-records-${getLocalDateKey()}.csv`,
      "text/csv"
    );
    showToast("CSV export downloaded");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      importBackupJson(parsed);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not import backup JSON",
        "error"
      );
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Profile</h1>
          <p className="text-xs text-[var(--fp-muted)]">
            Targets, appearance, notifications, backup & account
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/onboarding">
            <Button size="sm" variant="secondary">
              Onboarding Wizard
            </Button>
          </Link>
          {(user?.isLocalMode || isOwnerEmail(user?.email)) && (
            <Button size="sm" variant="outline" onClick={importV4DefaultProgram}>
              <Sparkles className="h-3.5 w-3.5" /> Load V4 Plan
            </Button>
          )}
        </div>
      </div>

      {/* Appearance */}
      <Card accentTop>
        <CardHeader className="mb-2">
          <div>
            <CardTitle>Appearance</CardTitle>
            <p className="text-xs text-[var(--fp-muted)]">
              Saved to your profile across sessions.
            </p>
          </div>
          <Badge>{dataset.preferences.theme}</Badge>
        </CardHeader>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["light", "Light", Sun],
              ["dark", "Dark", Moon],
              ["system", "System", Monitor],
            ] as const
          ).map(([mode, label, Icon]) => {
            const active = dataset.preferences.theme === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode as ThemePreference)}
                className={`flex items-center justify-center gap-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer ${
                  active
                    ? "bg-[var(--fp-accent)] text-[var(--fp-accent-fg)] border-transparent"
                    : "bg-[var(--fp-card2)] text-[var(--fp-text)] border-[var(--fp-line)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Personal info, targets, units & schedules */}
      <ProfileSettingsForm
        key={`${dataset.profile.updatedAt}-${dataset.goals.updatedAt}-${dataset.preferences.updatedAt}`}
        dataset={dataset}
        onSave={(p, g, pr) => {
          updateProfileAndGoals(p, g, pr);
          showToast("Profile & settings saved");
        }}
      />

      {/* Reminders & Notifications */}
      <Card>
        <CardHeader className="mb-2">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[var(--fp-accent)]" /> Reminders &
            Notifications
          </CardTitle>
        </CardHeader>
        <p className="text-xs text-[var(--fp-muted)] mb-3">
          Browser notification permission is requested only when you enable a
          reminder.
        </p>
        <div className="divide-y divide-[var(--fp-line)] text-xs">
          {(
            [
              ["workoutReminder", "Workout reminders"],
              ["mealReminder", "Meal logging reminders"],
              ["waterReminder", "Water intake reminders"],
              ["sleepReminder", "Sleep schedule reminders"],
              ["weeklyReport", "Weekly progress summary reminders"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="py-2.5 flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="font-medium">{label}</span>
              <input
                type="checkbox"
                checked={dataset.preferences.notificationSettings[key]}
                onChange={() => handleToggleNotificationSetting(key)}
                className="h-4 w-4 accent-[var(--fp-accent)]"
              />
            </label>
          ))}
        </div>
      </Card>

      {/* Backup, V3/V4 Import, Export & Privacy */}
      <Card className="space-y-3">
        <CardHeader className="mb-1">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--fp-accent)]" /> Backup,
            Import & Privacy
          </CardTitle>
        </CardHeader>
        <p className="text-xs text-[var(--fp-muted)]">
          Supports importing legacy <strong>FITPLAN V3 / V4 JSON</strong>{" "}
          backups as well as exporting your full records as JSON or CSV.
        </p>

        <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={dataset.preferences.includePhotosInBackups}
            onChange={(e) =>
              updateProfileAndGoals(undefined, undefined, {
                includePhotosInBackups: e.target.checked,
              })
            }
            className="h-4 w-4 accent-[var(--fp-accent)]"
          />
          Include private progress photos in JSON export
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Button variant="secondary" onClick={handleExportJson}>
            <Download className="h-4 w-4" /> Export JSON
          </Button>
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" /> Import V3/V4 JSON
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={handleImportFile}
          />
        </div>
      </Card>

      {/* Sync & Account */}
      <Card className="space-y-3">
        <CardHeader className="mb-1">
          <CardTitle>Account & Cloud Sync</CardTitle>
          <Badge variant={supabaseConfigured ? "accent" : "muted"}>
            {supabaseConfigured ? "Supabase Configured" : "Local Offline Mode"}
          </Badge>
        </CardHeader>

        <div className="text-xs text-[var(--fp-muted)] space-y-1">
          <div>
            Account:{" "}
            <strong className="text-[var(--fp-text)]">
              {user?.email || "Local device profile"}
            </strong>
          </div>
          <div>
            Pending offline sync items:{" "}
            <strong className="text-[var(--fp-text)]">
              {pendingSyncCount}
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Button variant="secondary" onClick={syncNow}>
            <RefreshCw className="h-4 w-4" /> Sync Now
          </Button>
          {user && !user.isLocalMode ? (
            <Button
              variant="outline"
              onClick={async () => {
                await signOut();
                router.push("/auth/login");
                router.refresh();
              }}
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          ) : (
            <Link href="/auth/login">
              <Button variant="outline" className="w-full">
                Sign In / Cloud Account
              </Button>
            </Link>
          )}
          <Button
            variant="destructive"
            onClick={async () => {
              if (
                !window.confirm(
                  "Delete or reset your FITPLAN account and local data? Export a backup first if you want to preserve records."
                )
              ) {
                return;
              }
              if (user && !user.isLocalMode) {
                const res = await fetch("/api/account/delete", {
                  method: "POST",
                });
                const json = await res.json().catch(() => ({}));
                if (!res.ok) {
                  showToast(
                    json.error || "Could not delete remote account",
                    "error"
                  );
                  return;
                }
                await signOut();
              }
              await resetAllLocalData();
            }}
          >
            <Trash2 className="h-4 w-4" />{" "}
            {user && !user.isLocalMode ? "Delete Account" : "Reset Local Data"}
          </Button>
        </div>
      </Card>

      {/* PWA Installation Guidance */}
      <Card className="space-y-2">
        <CardHeader className="mb-1">
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-[var(--fp-accent)]" /> Install
            FITPLAN on Your Phone
          </CardTitle>
        </CardHeader>
        <div className="text-xs text-[var(--fp-muted)] space-y-1.5 leading-relaxed">
          <p>
            <strong>Android / Desktop Chrome / Edge:</strong> Open your browser
            menu and select <em>Install app</em> or <em>Add to Home screen</em>.
          </p>
          <p>
            <strong>iPhone / iPad (Safari):</strong> Tap the{" "}
            <em>Share</em> button at the bottom of Safari, then select{" "}
            <em>Add to Home Screen</em> for full-screen standalone mode.
          </p>
        </div>
      </Card>
    </div>
  );
}

function ProfileSettingsForm({
  dataset,
  onSave,
}: {
  dataset: FitplanDataset;
  onSave: (
    profile: Partial<UserProfile>,
    goals: Partial<FitnessGoals>,
    preferences: Partial<UserPreferences>
  ) => void;
}) {
  const [fullName, setFullName] = useState(dataset.profile.fullName);
  const [age, setAge] = useState(String(dataset.profile.age));
  const [heightCm, setHeightCm] = useState(String(dataset.profile.heightCm));
  const [cal, setCal] = useState(String(dataset.goals.dailyCalories));
  const [protein, setProtein] = useState(String(dataset.goals.dailyProteinG));
  const [carbs, setCarbs] = useState(String(dataset.goals.dailyCarbsG));
  const [fat, setFat] = useState(String(dataset.goals.dailyFatG));
  const [targetWeight, setTargetWeight] = useState(
    String(
      toDisplayWeight(
        dataset.goals.targetWeightKg,
        dataset.preferences.weightUnit
      )
    )
  );
  const [waterMl, setWaterMl] = useState(String(dataset.goals.dailyWaterMl));
  const [sleepHours, setSleepHours] = useState(
    String(dataset.goals.sleepTargetHours)
  );
  const [stepsTarget, setStepsTarget] = useState(
    String(dataset.goals.dailyStepsTarget)
  );
  const [gymTime, setGymTime] = useState(
    dataset.preferences.preferredWorkoutTime
  );
  const [meal1, setMeal1] = useState(
    dataset.preferences.mealTimes[0] ?? "12:00"
  );
  const [meal2, setMeal2] = useState(
    dataset.preferences.mealTimes[1] ?? "20:00"
  );
  const [bedTime, setBedTime] = useState(dataset.preferences.bedTime);
  const [wakeTime, setWakeTime] = useState(dataset.preferences.wakeTime);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    dataset.preferences.weightUnit
  );
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>(
    dataset.preferences.lengthUnit
  );
  const [volumeUnit, setVolumeUnit] = useState<VolumeUnit>(
    dataset.preferences.volumeUnit
  );
  const [mealSchedule, setMealSchedule] = useState<MealScheduleType>(
    dataset.preferences.mealScheduleType
  );

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        fullName: fullName.trim() || "FITPLAN Athlete",
        age: Number(age) || 30,
        heightCm: Number(heightCm) || 188,
      },
      {
        dailyCalories: Number(cal) || 2450,
        dailyProteinG: Number(protein) || 185,
        dailyCarbsG: Number(carbs) || 259,
        dailyFatG: Number(fat) || 75,
        targetWeightKg: fromInputWeight(
          Number(targetWeight) || 95,
          weightUnit
        ),
        dailyWaterMl: Number(waterMl) || 3000,
        sleepTargetHours: Number(sleepHours) || 8,
        dailyStepsTarget: Number(stepsTarget) || 6000,
        manualMacroOverride: true,
      },
      {
        weightUnit,
        lengthUnit,
        volumeUnit,
        mealScheduleType: mealSchedule,
        preferredWorkoutTime: gymTime,
        mealTimes: [meal1, meal2],
        bedTime,
        wakeTime,
      }
    );
  };

  return (
    <Card>
      <form onSubmit={handleSaveSettings} className="space-y-4">
        <CardHeader className="mb-1">
          <CardTitle>Personal targets & schedules</CardTitle>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Name
            </label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Age
            </label>
            <Input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Height (cm)
            </label>
            <Input
              type="number"
              step="0.1"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Calories (kcal)
            </label>
            <Input
              type="number"
              value={cal}
              onChange={(e) => setCal(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Protein (g)
            </label>
            <Input
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Carbs (g)
            </label>
            <Input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Fat (g)
            </label>
            <Input
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Target weight ({weightUnit})
            </label>
            <Input
              type="number"
              step="0.1"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Water (ml)
            </label>
            <Input
              type="number"
              value={waterMl}
              onChange={(e) => setWaterMl(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Sleep goal (h)
            </label>
            <Input
              type="number"
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Daily steps
            </label>
            <Input
              type="number"
              value={stepsTarget}
              onChange={(e) => setStepsTarget(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Meal 1
            </label>
            <Input
              type="time"
              value={meal1}
              onChange={(e) => setMeal1(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Meal 2
            </label>
            <Input
              type="time"
              value={meal2}
              onChange={(e) => setMeal2(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Gym time
            </label>
            <Input
              type="time"
              value={gymTime}
              onChange={(e) => setGymTime(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Meal schedule
            </label>
            <Select
              value={mealSchedule}
              onChange={(e) =>
                setMealSchedule(e.target.value as MealScheduleType)
              }
            >
              <option value="two_meals_shake">2 meals + shake</option>
              <option value="two_meals">2 meals</option>
              <option value="three_meals">3 meals</option>
              <option value="four_meals">4 meals</option>
              <option value="custom">Custom</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Bedtime
            </label>
            <Input
              type="time"
              value={bedTime}
              onChange={(e) => setBedTime(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Wake time
            </label>
            <Input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Weight unit
            </label>
            <Select
              value={weightUnit}
              onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
            >
              <option value="kg">kg</option>
              <option value="lb">lb</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Length unit
            </label>
            <Select
              value={lengthUnit}
              onChange={(e) => setLengthUnit(e.target.value as LengthUnit)}
            >
              <option value="cm">cm</option>
              <option value="in">in</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--fp-muted)] mb-1">
              Water unit
            </label>
            <Select
              value={volumeUnit}
              onChange={(e) => setVolumeUnit(e.target.value as VolumeUnit)}
            >
              <option value="ml">ml</option>
              <option value="oz">oz</option>
            </Select>
          </div>
        </div>

        <Button type="submit" className="w-full">
          Save Profile & Targets
        </Button>
      </form>
    </Card>
  );
}
