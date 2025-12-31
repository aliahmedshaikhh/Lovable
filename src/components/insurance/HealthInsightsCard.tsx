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
  Legend,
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
    <Card className="hospi-card h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-display">Health Insights & Risk Analysis</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Risk Score Gauge */}
        <div>
          <p className="text-sm text-muted-foreground mb-3">Claims Risk Score</p>
          <div className="flex justify-center">
            <RiskScoreGauge score={riskScore} />
          </div>
        </div>

        {/* Chronic Conditions Trends */}
        <div>
          <p className="text-sm font-medium mb-3">Chronic Conditions Trends</p>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chronicConditionsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 10 }} 
                  stroke="hsl(var(--muted-foreground))"
                />
                <YAxis 
                  tick={{ fontSize: 10 }} 
                  stroke="hsl(var(--muted-foreground))"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="diabetes" 
                  stroke="hsl(217, 91%, 60%)" 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="hypertension" 
                  stroke="hsl(45, 93%, 47%)" 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="copd" 
                  stroke="hsl(142, 71%, 45%)" 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[hsl(217,91%,60%)]" />
              Diabetes
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[hsl(45,93%,47%)]" />
              Hypertension
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[hsl(142,71%,45%)]" />
              COPD
            </div>
          </div>
        </div>

        {/* Risk Distribution by Age */}
        <div>
          <p className="text-sm font-medium mb-3">Risk Distribution by Age Group</p>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                <XAxis 
                  dataKey="ageGroup" 
                  tick={{ fontSize: 10 }} 
                  stroke="hsl(var(--muted-foreground))"
                />
                <YAxis 
                  tick={{ fontSize: 10 }} 
                  stroke="hsl(var(--muted-foreground))"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="low" stackId="a" fill="hsl(142, 71%, 45%)" />
                <Bar dataKey="moderate" stackId="a" fill="hsl(45, 93%, 47%)" />
                <Bar dataKey="high" stackId="a" fill="hsl(0, 84%, 60%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-sm bg-[hsl(142,71%,45%)]" />
              Low
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-sm bg-[hsl(45,93%,47%)]" />
              Moderate
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2.5 h-2.5 rounded-sm bg-[hsl(0,84%,60%)]" />
              High
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
