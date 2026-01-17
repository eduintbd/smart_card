import { useNfcAnalytics } from '@/hooks/useNfcAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  TrendingUp, 
  Users, 
  Smartphone, 
  Target, 
  Clock,
  QrCode,
  Nfc
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function NfcAnalyticsDashboard() {
  const { analytics, employeeStats, recentTaps, isLoading } = useNfcAnalytics();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Taps</p>
                <p className="text-2xl font-bold">{analytics.totalTaps}</p>
              </div>
              <Smartphone className="h-8 w-8 text-primary opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Leads Captured</p>
                <p className="text-2xl font-bold">{analytics.totalLeads}</p>
              </div>
              <Users className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{analytics.weekTaps}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Conversion</p>
                <p className="text-2xl font-bold">{analytics.conversionRate}%</p>
              </div>
              <Target className="h-8 w-8 text-orange-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {employeeStats.length === 0 ? (
              <p className="text-muted-foreground text-sm">No data yet</p>
            ) : (
              <div className="space-y-3">
                {employeeStats.slice(0, 5).map((stat, index) => (
                  <div 
                    key={stat.employeeId} 
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-muted-foreground w-6">
                        #{index + 1}
                      </span>
                      <span className="font-medium">{stat.employeeName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{stat.tapCount} taps</Badge>
                      <Badge variant="outline">{stat.leadCount} leads</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentTaps.length === 0 ? (
              <p className="text-muted-foreground text-sm">No taps recorded yet</p>
            ) : (
              <div className="space-y-3">
                {recentTaps.map((tap) => (
                  <div 
                    key={tap.id} 
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      {tap.source === 'nfc' ? (
                        <Nfc className="h-4 w-4 text-blue-500" />
                      ) : (
                        <QrCode className="h-4 w-4 text-purple-500" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{tap.employeeName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(tap.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    <Badge variant={tap.source === 'nfc' ? 'default' : 'secondary'}>
                      {tap.source.toUpperCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
