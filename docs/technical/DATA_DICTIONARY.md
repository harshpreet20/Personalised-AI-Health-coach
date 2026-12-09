# Data Dictionary

| Field | Table | Unit | Type | Notes |
|---|---|---|---|---|
| weight_kg | body_measurements | kg | numeric | 20 to 500 |
| bmi | derived | kg/m2 | computed | weight / height^2, never stored |
| body_fat_pct | body_measurements | % | numeric | device estimate by default |
| visceral_fat | body_measurements | device rating | numeric | scale specific, not clinical |
| subcutaneous_fat_pct | body_measurements | % | numeric | device estimate |
| skeletal_muscle_pct | body_measurements | % | numeric | device estimate |
| body_balance | body_measurements | text | text | segmental balance note from device |
| total_body_water_pct | body_measurements | % | numeric | device estimate |
| body_protein_pct | body_measurements | % | numeric | device estimate |
| bone_mass_kg | body_measurements | kg | numeric | device estimate |
| metabolic_age | body_measurements | years | int | device estimate, not clinical |
| bmr_kcal | body_measurements | kcal/day | int | device or formula estimate |
| kcal, protein_g, carbs_g, fat_g, fiber_g | meal_items | kcal, g | numeric | per item as entered |
| amount_ml | water_logs | ml | int | per entry |
| steps, calories_burned_kcal | activity_days | count, kcal | int | per day |
| duration_min | exercise_sessions, sleep_logs | min | int | sleep duration computed from times if given |
| quality | sleep_logs | 1 to 5 | int | subjective |
| source | many | enum | manual, device_estimate, ai_estimate, clinician, import | attribution |
| verified | body_measurements, meal_items | bool | user confirmed |
