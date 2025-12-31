import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import RiskScoreGauge from './RiskScoreGauge';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

interface HealthInsightsCardProps {
  riskScore: number;
  chronicConditionsData: { month: string; diabetes: number; hypertension: number; copd: number }[];
  riskDistributionData: { ageGroup: string; low: number; moderate: number; high: number }[];
}

export default function HealthInsightsCard({
  riskScore,
  chronicConditionsData,
  riskDistributionData,
}: HealthInsightsCardProps) {
  return (
    <Card className="hospi-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-base sm:text-lg font-display">Health Insights & Risk Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Risk Score Gauge */}
        <div className="bg-muted/30 rounded-xl p-4">
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 text-center">Claims Risk Score</p>
          <div className="flex justify-center">
            <RiskScoreGauge score={riskScore} />
          </div>
        </div>

        {/* Chronic Conditions Trends */}
        <div className="bg-muted/30 rounded-xl p-4">
          <p className="text-xs sm:text-sm font-medium mb-4">Chronic Conditions Trends</p>
          <div className="h-36 sm:h-40 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chronicConditionsData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  width={30}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '11px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="diabetes" 
                  stroke="hsl(217, 91%, 60%)" 
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'hsl(217, 91%, 60%)' }}
                  activeDot={{ r: 5 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="hypertension" 
                  stroke="hsl(45, 93%, 47%)" 
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'hsl(45, 93%, 47%)' }}
                  activeDot={{ r: 5 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="copd" 
                  stroke="hsl(142, 71%, 45%)" 
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'hsl(142, 71%, 45%)' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[hsl(217,91%,60%)]" />
              Diabetes
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[hsl(45,93%,47%)]" />
              Hypertension
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[hsl(142,71%,45%)]" />
              COPD
            </div>
          </div>
        </div>

        {/* Risk Distribution by Age */}
        <div className="bg-muted/30 rounded-xl p-4">
          <p className="text-xs sm:text-sm font-medium mb-4">Risk Distribution by Age Group</p>
          <div className="h-36 sm:h-40 -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistributionData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                <XAxis 
                  dataKey="ageGroup" 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} 
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  width={30}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '11px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
                <Bar dataKey="low" stackId="a" fill="hsl(142, 71%, 45%)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="moderate" stackId="a" fill="hsl(45, 93%, 47%)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="high" stackId="a" fill="hsl(0, 84%, 60%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-sm bg-[hsl(142,71%,45%)]" />
              Low
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-sm bg-[hsl(45,93%,47%)]" />
              Moderate
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-sm bg-[hsl(0,84%,60%)]" />
              High
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
