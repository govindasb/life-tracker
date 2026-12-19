import { Activity, CalendarRange, TrendingUp, Wine } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import type { NutritionInsightsDto } from '../types/food.types';

interface NutritionInsightsStripProps {
  insights: NutritionInsightsDto;
}

export function NutritionInsightsStrip({ insights }: NutritionInsightsStripProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>7-Day Avg Calories</span>
          <TrendingUp className="h-4 w-4 text-emerald-400" />
        </div>
        <p className="mt-2 text-2xl font-bold text-white">
          {insights.rolling7DayAvgCalories.toLocaleString()}{' '}
          <span className="text-xs font-normal text-slate-400">kcal/day</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">Across logged days in the last 7 days</p>
      </Card>

      <Card>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Eating Frequency</span>
          <Activity className="h-4 w-4 text-sky-400" />
        </div>
        <p className="mt-2 text-2xl font-bold text-white">
          {insights.rolling7DayAvgEntriesPerDay.toFixed(1)}{' '}
          <span className="text-xs font-normal text-slate-400">logs/day</span>
        </p>
        <p className="mt-1 text-xs text-slate-500">Rolling 7-day meal &amp; snack cadence</p>
      </Card>

      <Card>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Alcohol (Last 7 Days)</span>
          <Wine className="h-4 w-4 text-amber-400" />
        </div>
        <p className="mt-2 text-2xl font-bold text-white">
          {insights.weeklyAlcoholDrinks}{' '}
          <span className="text-xs font-normal text-slate-400">
            {insights.weeklyAlcoholDrinks === 1 ? 'drink' : 'drinks'}
          </span>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {insights.weeklyAlcoholEntries} log(s) • {insights.weeklyAlcoholCalories.toLocaleString()} kcal
        </p>
      </Card>

      <Card>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Alcohol (This Month)</span>
          <CalendarRange className="h-4 w-4 text-orange-400" />
        </div>
        <p className="mt-2 text-2xl font-bold text-white">
          {insights.monthlyAlcoholDrinks}{' '}
          <span className="text-xs font-normal text-slate-400">
            {insights.monthlyAlcoholDrinks === 1 ? 'drink' : 'drinks'}
          </span>
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {insights.monthlyAlcoholEntries} log(s) • {insights.monthlyAlcoholCalories.toLocaleString()} kcal
        </p>
      </Card>
    </div>
  );
}
