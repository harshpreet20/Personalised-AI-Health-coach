import type { HealthData } from "../health/aggregate";
import type { Condition, Medication } from "../health/types";
import type { Repo } from "../data/repo";

export type FullData = HealthData & { conditions: Condition[]; medications: Medication[] };

export async function loadHealthData(repo: Repo, from: string, to: string): Promise<FullData> {
  const [profile, body, meals, water, activity, exercise, sleep, conditions, medications] = await Promise.all([
    repo.getProfile(), repo.listBody(from, to), repo.listMeals(from, to), repo.listWater(from, to), repo.listActivity(from, to),
    repo.listExercise(from, to), repo.listSleep(from, to), repo.listConditions(), repo.listMedications(),
  ]);
  return { profile, body, meals, water, activity, exercise, sleep, conditions, medications };
}
