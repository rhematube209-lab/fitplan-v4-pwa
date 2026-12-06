-- Separate default provisioning for registered accounts vs FITPLAN owner account

alter table public.fitness_goals
  alter column target_weight_kg set default 70,
  alter column gym_days_per_week set default 3,
  alter column available_days set default '{0,2,4}',
  alter column program_weeks set default 12,
  alter column daily_calories set default 2000,
  alter column daily_protein_g set default 140,
  alter column daily_carbs_g set default 215,
  alter column daily_fat_g set default 65,
  alter column daily_water_ml set default 2500,
  alter column daily_steps_target set default 8000;

alter table public.user_preferences
  alter column meal_schedule_type set default 'three_meals',
  alter column meal_times set default '["08:00","13:00","19:00"]'::jsonb,
  alter column bed_time set default '23:00',
  alter column wake_time set default '07:00';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_is_owner boolean := lower(coalesce(new.email, '')) = 'tamerumengesha209@gmail.com';
  v_full_name text := nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), '');
begin
  if v_is_owner then
    insert into public.profiles (
      id, email, full_name, age, sex, height_cm,
      starting_weight_kg, current_weight_kg, onboarding_completed
    )
    values (
      new.id,
      new.email,
      coalesce(v_full_name, 'Tamer'),
      30,
      'male',
      188,
      102,
      102,
      true
    )
    on conflict (id) do nothing;

    insert into public.fitness_goals (
      user_id, objective, experience, activity_level,
      target_weight_kg, gym_days_per_week, available_days, program_weeks,
      daily_calories, daily_protein_g, daily_carbs_g, daily_fat_g,
      daily_water_ml, sleep_target_hours, daily_steps_target, manual_macro_override
    )
    values (
      new.id, 'recomposition', 'beginner', 'sedentary',
      95, 5, '{0,1,2,3,4}', 16,
      2450, 185, 259, 75,
      3000, 8.0, 6000, true
    )
    on conflict (user_id) do nothing;

    insert into public.user_preferences (
      user_id, meal_schedule_type, preferred_workout_time,
      meal_times, bed_time, wake_time, dietary_preferences
    )
    values (
      new.id, 'two_meals_shake', '18:00',
      '["12:00","20:00"]'::jsonb, '01:00', '09:00',
      array['Ethiopian staples', 'High protein']
    )
    on conflict (user_id) do nothing;
  else
    insert into public.profiles (
      id, email, full_name, onboarding_completed
    )
    values (
      new.id,
      new.email,
      coalesce(v_full_name, ''),
      false
    )
    on conflict (id) do nothing;

    insert into public.fitness_goals (
      user_id, objective, experience, activity_level,
      target_weight_kg, gym_days_per_week, available_days, program_weeks,
      daily_calories, daily_protein_g, daily_carbs_g, daily_fat_g,
      daily_water_ml, sleep_target_hours, daily_steps_target, manual_macro_override
    )
    values (
      new.id, 'lose_fat', 'beginner', 'lightly_active',
      70, 3, '{0,2,4}', 12,
      2000, 140, 215, 65,
      2500, 8.0, 8000, false
    )
    on conflict (user_id) do nothing;

    insert into public.user_preferences (
      user_id, meal_schedule_type, preferred_workout_time,
      meal_times, bed_time, wake_time, dietary_preferences
    )
    values (
      new.id, 'three_meals', '18:00',
      '["08:00","13:00","19:00"]'::jsonb, '23:00', '07:00',
      '{}'::text[]
    )
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
