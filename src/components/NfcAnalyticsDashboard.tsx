import { useNfcAnalytics } from '@/hooks/useNfcAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  Users, 
  Smartphone, 
  Target, 
  Clock,
  QrCode,
  Nfc,
  MapPin,
  Globe,
  Monitor,
  Zap,
  Activity,
  WifiOff
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useEffect, useState } from 'react';
import { offlineQueue, QueueStats } from '@/utils/offlineQueue';

interface EnhancedTap {
  id: string;
  employeeName: string;
  source: string;
  createdAt: string;
  browserName?: string;
  osName?: string;
  tagTechnology?: string;
  scanDurationMs?: number;
  hasLocation?: boolean;
}

export function NfcAnalyticsDashboard() {
  const { analytics, employeeStats, recentTaps, isLoading } = useNfcAnalytics();
  const [queueStats, setQueueStats] = useState<QueueStats | null>(null);

  useEffect(() => {
    const loadQueueStats = async () => {
      const stats = await offlineQueue.getStats();
      setQueueStats(stats);
    };
    loadQueueStats();
    
    // Refresh every 30 seconds
    const interval = setInterval(loadQueueStats, 30000);
    return () => clearInterval(interval);
  }, []);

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

  // Cast recentTaps to EnhancedTap for type safety
  const enhancedTaps = recentTaps as unknown as EnhancedTap[];

  // Calculate device breakdown from recent taps
  const deviceBreakdown = enhancedTaps.reduce((acc, tap) => {
    const os = tap.osName || 'Unknown';
    acc[os] = (acc[os] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate browser breakdown
  const browserBreakdown = enhancedTaps.reduce((acc, tap) => {
    const browser = tap.browserName || 'Unknown';
    acc[browser] = (acc[browser] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate tag technology breakdown
  const tagBreakdown = enhancedTaps.reduce((acc, tap) => {
    const tech = tap.tagTechnology || 'Unknown';
    acc[tech] = (acc[tech] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate average scan duration
  const scansWithDuration = enhancedTaps.filter(t => t.scanDurationMs);
  const avgScanDuration = scansWithDuration.length > 0
    ? Math.round(scansWithDuration.reduce((sum, t) => sum + (t.scanDurationMs || 0), 0) / scansWithDuration.length)
    : 0;

  // Count taps with location
  const tapsWithLocation = enhancedTaps.filter(t => t.hasLocation).length;

  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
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

      {/* Enhanced Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Scan Time</p>
                <p className="text-2xl font-bold">{avgScanDuration}ms</p>
              </div>
              <Zap className="h-8 w-8 text-yellow-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">With Location</p>
                <p className="text-2xl font-bold">{tapsWithLocation}</p>
              </div>
              <MapPin className="h-8 w-8 text-red-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Offline Queue</p>
                <p className="text-2xl font-bold">{queueStats?.pending || 0}</p>
              </div>
              <WifiOff className="h-8 w-8 text-gray-500 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Queue Processed</p>
                <p className="text-2xl font-bold">{queueStats?.completed || 0}</p>
              </div>
              <Activity className="h-8 w-8 text-green-500 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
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

        {/* Device Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Device OS
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(deviceBreakdown).length === 0 ? (
              <p className="text-muted-foreground text-sm">No device data yet</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(deviceBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([os, count]) => {
                    const percentage = analytics.totalTaps > 0 
                      ? Math.round((count / analytics.totalTaps) * 100) 
                      : 0;
                    return (
                      <div key={os} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{os}</span>
                          <span className="text-muted-foreground">{count} ({percentage}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Browser Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Browsers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(browserBreakdown).length === 0 ? (
              <p className="text-muted-foreground text-sm">No browser data yet</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(browserBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([browser, count]) => {
                    const percentage = analytics.totalTaps > 0 
                      ? Math.round((count / analytics.totalTaps) * 100) 
                      : 0;
                    return (
                      <div key={browser} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{browser}</span>
                          <span className="text-muted-foreground">{count} ({percentage}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Tag Technology Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Nfc className="h-5 w-5" />
              Tag Technologies
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(tagBreakdown).length === 0 ? (
              <p className="text-muted-foreground text-sm">No tag data yet</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(tagBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .map(([tech, count]) => (
                    <div 
                      key={tech} 
                      className="flex items-center justify-between py-2 border-b last:border-0"
                    >
                      <span className="font-medium">{tech}</span>
                      <Badge variant="secondary">{count} scans</Badge>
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
